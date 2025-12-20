import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateTrainingDto, UpdateTrainingDto, TrainingQueryDto, TrainingStatus } from './dto/training.dto';
import { dbPool } from '../../database/db.pool';
import { Training, TrainingWithDetails, TrainingWithNames } from './interfaces/training.interface';

@Injectable()
export class TrainingService {
  // Create new training
  async createTraining(createDto: CreateTrainingDto): Promise<Training> {
    const { trainer_id, subject_id, location_id, start_date, end_date, max_participants = 50, status = TrainingStatus.SCHEDULED } = createDto;

    try {
      // Validate and convert date strings to Date objects
      let startDateObj: Date;
      let endDateObj: Date | null = null;

      try {
        startDateObj = new Date(start_date);
        if (isNaN(startDateObj.getTime())) {
          throw new BadRequestException('Invalid start_date format');
        }
        
        if (end_date) {
          endDateObj = new Date(end_date);
          if (isNaN(endDateObj.getTime())) {
            throw new BadRequestException('Invalid end_date format');
          }
        }
      } catch (error) {
        throw new BadRequestException('Invalid date format. Use ISO format like "2025-06-27T09:00:00Z"');
      }

      // Validate foreign keys exist
      const [trainerCheck, subjectCheck, locationCheck] = await Promise.all([
        dbPool.query('SELECT id FROM trainers WHERE id = $1', [trainer_id]),
        dbPool.query('SELECT id FROM subjects WHERE id = $1', [subject_id]),
        dbPool.query('SELECT id FROM locations WHERE id = $1', [location_id])
      ]);

      if (trainerCheck.rows.length === 0) {
        throw new BadRequestException('Trainer not found');
      }
      if (subjectCheck.rows.length === 0) {
        throw new BadRequestException('Subject not found');
      }
      if (locationCheck.rows.length === 0) {
        throw new BadRequestException('Location not found');
      }

      // Check for schedule conflicts (same location, overlapping time)
      const conflictCheck = await dbPool.query(`
        SELECT id FROM trainings 
        WHERE location_id = $1 
        AND status != $2
        AND (
          ($3 BETWEEN start_date AND COALESCE(end_date, start_date + INTERVAL '1 hour')) 
          OR ($4 BETWEEN start_date AND COALESCE(end_date, start_date + INTERVAL '1 hour'))
          OR (start_date BETWEEN $3 AND $4)
        )
      `, [location_id, TrainingStatus.CANCELLED, startDateObj, endDateObj || new Date(startDateObj.getTime() + 60 * 60 * 1000)]);

      if (conflictCheck.rows.length > 0) {
        throw new BadRequestException('Schedule conflict: location is already booked for this time period');
      }

      // Insert new training
      const result = await dbPool.query(
        `INSERT INTO trainings (trainer_id, subject_id, location_id, start_date, end_date, max_participants, status) 
         VALUES ($1, $2, $3, $4, $5, $6, $7) 
         RETURNING *`,
        [trainer_id, subject_id, location_id, startDateObj, endDateObj, max_participants, status]
      );

      return result.rows[0];
    } catch (error) {
      console.error('Create training error:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to create training');
    }
  }



async getAllTrainings(queryDto: TrainingQueryDto = {}): Promise<TrainingWithNames[]> {
    const { trainer_id, subject_id, location_id, status, start_date_from, start_date_to, page = 1, limit = 10 } = queryDto;

    try {
      let query = `
        SELECT 
          t.*,
          tr.name as trainer_name,
          s.name as subject_name,
          l.village,
          l.block,
          l.district,
          l.state,
          l.latitude,
          l.longitude,
          l.address_line,
          COALESCE(p.participant_count, 0) as total_participants
        FROM trainings t
        LEFT JOIN trainers tr ON t.trainer_id = tr.id
        LEFT JOIN subjects s ON t.subject_id = s.id
        LEFT JOIN locations l ON t.location_id = l.id
        LEFT JOIN (
          SELECT training_id, COUNT(*) as participant_count 
          FROM participants 
          GROUP BY training_id
        ) p ON t.id = p.training_id
        WHERE 1=1
      `;
      
      const params: any[] = [];
      let paramCount = 0;

      // Add filters
      if (trainer_id) {
        paramCount++;
        query += ` AND t.trainer_id = $${paramCount}`;
        params.push(trainer_id);
      }
      if (subject_id) {
        paramCount++;
        query += ` AND t.subject_id = $${paramCount}`;
        params.push(subject_id);
      }
      if (location_id) {
        paramCount++;
        query += ` AND t.location_id = $${paramCount}`;
        params.push(location_id);
      }
      if (status) {
        paramCount++;
        query += ` AND t.status = $${paramCount}`;
        params.push(status);
      }
      if (start_date_from) {
        paramCount++;
        query += ` AND t.start_date >= $${paramCount}`;
        params.push(new Date(start_date_from));
      }
      if (start_date_to) {
        paramCount++;
        query += ` AND t.start_date <= $${paramCount}`;
        params.push(new Date(start_date_to));
      }

      query += ` ORDER BY t.start_date DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
      params.push(parseInt(limit.toString()), (parseInt(page.toString()) - 1) * parseInt(limit.toString()));

      const result = await dbPool.query(query, params);
      
      // Convert results to Training objects with joined data
      return result.rows.map(row => ({
        id: row.id,
        trainer_id: row.trainer_id,
        subject_id: row.subject_id,
        location_id: row.location_id,
        start_date: row.start_date,
        end_date: row.end_date,
        max_participants: row.max_participants,
        actual_participants: row.actual_participants,
        status: row.status,
        created_at: row.created_at,
        // Joined fields
        trainer_name: row.trainer_name,
        subject_name: row.subject_name,
        location_details: {
          village: row.village,
          block: row.block,
          district: row.district,
          state: row.state,
          latitude: row.latitude,
          longitude: row.longitude,
          address_line: row.address_line
        },
        total_participants: row.total_participants
      }));
    } catch (error) {
      console.error('Get all trainings error:', error);
      throw new BadRequestException('Failed to fetch trainings');
    }
  }


  

  

  
  // Get training by ID (with JOIN for trainer, subject, location)
  async getTrainingById(id: number): Promise<TrainingWithNames> {
    try {
      const result = await dbPool.query(`
        SELECT 
          t.*,
          tr.name as trainer_name,
          s.name as subject_name,
          l.village,
          l.block,
          l.district,
          l.state,
          l.latitude,
          l.longitude,
          l.address_line,
          COALESCE(p.participant_count, 0) as total_participants
        FROM trainings t
        LEFT JOIN trainers tr ON t.trainer_id = tr.id
        LEFT JOIN subjects s ON t.subject_id = s.id
        LEFT JOIN locations l ON t.location_id = l.id
        LEFT JOIN (
          SELECT training_id, COUNT(*) as participant_count 
          FROM participants 
          GROUP BY training_id
        ) p ON t.id = p.training_id
        WHERE t.id = $1
      `, [id]);

      if (result.rows.length === 0) {
        throw new NotFoundException('Training not found');
      }

      const row = result.rows[0];
      return {
        id: row.id,
        trainer_id: row.trainer_id,
        subject_id: row.subject_id,
        location_id: row.location_id,
        start_date: row.start_date,
        end_date: row.end_date,
        max_participants: row.max_participants,
        actual_participants: row.actual_participants,
        status: row.status,
        created_at: row.created_at,
        // Joined fields
        trainer_name: row.trainer_name,
        subject_name: row.subject_name,
        location_details: {
          village: row.village,
          block: row.block,
          district: row.district,
          state: row.state,
          latitude: row.latitude,
          longitude: row.longitude,
          address_line: row.address_line
        },
        total_participants: row.total_participants
      };
    } catch (error) {
      console.error('Get training by ID error:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch training');
    }
  }

  // Get training with detailed information (already includes JOINs)
  async getTrainingWithDetails(id: number): Promise<TrainingWithNames> {
    return await this.getTrainingById(id); // Reuse the same function
  }

  // Update training
  async updateTraining(id: number, updateDto: UpdateTrainingDto): Promise<Training> {
    const { trainer_id, subject_id, location_id, start_date, end_date, max_participants, status } = updateDto;

    try {
      // Build dynamic query
      const updates: string[] = [];
      const params: any[] = [];
      let paramCount = 0;

      if (trainer_id !== undefined) {
        // Validate trainer exists
        const trainerCheck = await dbPool.query('SELECT id FROM trainers WHERE id = $1', [trainer_id]);
        if (trainerCheck.rows.length === 0) {
          throw new BadRequestException('Trainer not found');
        }
        paramCount++;
        updates.push(`trainer_id = $${paramCount}`);
        params.push(trainer_id);
      }
      if (subject_id !== undefined) {
        // Validate subject exists
        const subjectCheck = await dbPool.query('SELECT id FROM subjects WHERE id = $1', [subject_id]);
        if (subjectCheck.rows.length === 0) {
          throw new BadRequestException('Subject not found');
        }
        paramCount++;
        updates.push(`subject_id = $${paramCount}`);
        params.push(subject_id);
      }
      if (location_id !== undefined) {
        // Validate location exists
        const locationCheck = await dbPool.query('SELECT id FROM locations WHERE id = $1', [location_id]);
        if (locationCheck.rows.length === 0) {
          throw new BadRequestException('Location not found');
        }
        paramCount++;
        updates.push(`location_id = $${paramCount}`);
        params.push(location_id);
      }
      if (start_date !== undefined) {
        // Validate and convert date string to Date object
        let startDateObj: Date;
        try {
          startDateObj = new Date(start_date);
          if (isNaN(startDateObj.getTime())) {
            throw new BadRequestException('Invalid start_date format');
          }
        } catch (error) {
          throw new BadRequestException('Invalid date format. Use ISO format like "2025-06-27T09:00:00Z"');
        }
        paramCount++;
        updates.push(`start_date = $${paramCount}`);
        params.push(startDateObj);
      }
      if (end_date !== undefined) {
        // Validate and convert date string to Date object
        let endDateObj: Date;
        try {
          endDateObj = new Date(end_date);
          if (isNaN(endDateObj.getTime())) {
            throw new BadRequestException('Invalid end_date format');
          }
        } catch (error) {
          throw new BadRequestException('Invalid date format. Use ISO format like "2025-06-27T09:00:00Z"');
        }
        paramCount++;
        updates.push(`end_date = $${paramCount}`);
        params.push(endDateObj);
      }
      if (max_participants !== undefined) {
        paramCount++;
        updates.push(`max_participants = $${paramCount}`);
        params.push(max_participants);
      }
      if (status !== undefined) {
        paramCount++;
        updates.push(`status = $${paramCount}`);
        params.push(status);
      }

      if (updates.length === 0) {
        throw new BadRequestException('No fields to update');
      }

      // Add ID parameter
      paramCount++;
      params.push(id);

      const query = `UPDATE trainings SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;
      const result = await dbPool.query(query, params);

      if (result.rows.length === 0) {
        throw new NotFoundException('Training not found');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Update training error:', error);
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to update training');
    }
  }

  // Delete training
  async deleteTraining(id: number): Promise<void> {
    try {
      // Check if training has participants
      const participantCheck = await dbPool.query(
        'SELECT id FROM participants WHERE training_id = $1 LIMIT 1',
        [id]
      );

      if (participantCheck.rows.length > 0) {
        throw new BadRequestException('Cannot delete training: it has registered participants');
      }

      const result = await dbPool.query(
        'DELETE FROM trainings WHERE id = $1 RETURNING id',
        [id]
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Training not found');
      }
    } catch (error) {
      console.error('Delete training error:', error);
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to delete training');
    }
  }
}