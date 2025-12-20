import { Injectable, BadRequestException } from '@nestjs/common';
import { ReportQueryDto, ReportType, ExportFormat } from './dto/report.dto';
import { ReportResponse, TrainingReport, ParticipantReport } from './interfaces/report.interface';
import { dbPool } from '../../database/db.pool';

@Injectable()
export class ReportService {
  // Get training report
  async getTrainingReport(queryDto: ReportQueryDto): Promise<ReportResponse> {
    try {
      const { start_date, end_date, district, block, subject, status } = queryDto;
      
      let query = `
        SELECT 
          t.id,
          tr.name as trainer_name,
          s.name as subject_name,
          l.village,
          l.block,
          l.district,
          l.state,
          t.start_date,
          t.end_date,
          t.status,
          t.max_participants,
          t.actual_participants,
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

      if (start_date) {
        paramCount++;
        query += ` AND t.start_date >= $${paramCount}`;
        params.push(new Date(start_date));
      }
      if (end_date) {
        paramCount++;
        query += ` AND t.start_date <= $${paramCount}`;
        params.push(new Date(end_date));
      }
      if (district) {
        paramCount++;
        query += ` AND l.district = $${paramCount}`;
        params.push(district);
      }
      if (block) {
        paramCount++;
        query += ` AND l.block = $${paramCount}`;
        params.push(block);
      }
      if (subject) {
        paramCount++;
        query += ` AND s.name = $${paramCount}`;
        params.push(subject);
      }
      if (status) {
        paramCount++;
        query += ` AND t.status = $${paramCount}`;
        params.push(status);
      }

      query += ` ORDER BY t.start_date DESC`;

      const result = await dbPool.query(query, params);
      
      const trainingReports: TrainingReport[] = result.rows.map(row => ({
        id: row.id,
        trainer_name: row.trainer_name,
        subject_name: row.subject_name,
        location_details: {
          village: row.village,
          block: row.block,
          district: row.district,
          state: row.state
        },
        start_date: row.start_date,
        end_date: row.end_date,
        status: row.status,
        max_participants: row.max_participants,
        actual_participants: row.actual_participants,
        total_participants: row.total_participants
      }));

      return {
        type: ReportType.TRAINING,
        data: trainingReports,
        total: trainingReports.length,
        filters: queryDto,
        generated_at: new Date()
      };
    } catch (error) {
      console.error('Get training report error:', error);
      throw new BadRequestException('Failed to generate training report');
    }
  }

  // Get participant report
  async getParticipantReport(queryDto: ReportQueryDto): Promise<ReportResponse> {
    try {
      const { start_date, end_date, district, block, category, caste, education } = queryDto;
      
      let query = `
        SELECT 
          p.id,
          p.training_id,
          tr.name as trainer_name,
          s.name as subject_name,
          l.village,
          l.block,
          l.district,
          l.state,
          t.start_date,
          p.name,
          p.phone,
          p.age,
          p.caste,
          p.education,
          p.category,
          p.attendance_status,
          p.created_at
        FROM participants p
        LEFT JOIN trainings t ON p.training_id = t.id
        LEFT JOIN trainers tr ON t.trainer_id = tr.id
        LEFT JOIN subjects s ON t.subject_id = s.id
        LEFT JOIN locations l ON t.location_id = l.id
        WHERE 1=1
      `;
      
      const params: any[] = [];
      let paramCount = 0;

      if (start_date) {
        paramCount++;
        query += ` AND t.start_date >= $${paramCount}`;
        params.push(new Date(start_date));
      }
      if (end_date) {
        paramCount++;
        query += ` AND t.start_date <= $${paramCount}`;
        params.push(new Date(end_date));
      }
      if (district) {
        paramCount++;
        query += ` AND l.district = $${paramCount}`;
        params.push(district);
      }
      if (block) {
        paramCount++;
        query += ` AND l.block = $${paramCount}`;
        params.push(block);
      }
      if (category) {
        paramCount++;
        query += ` AND p.category = $${paramCount}`;
        params.push(category);
      }
      if (caste) {
        paramCount++;
        query += ` AND p.caste = $${paramCount}`;
        params.push(caste);
      }
      if (education) {
        paramCount++;
        query += ` AND p.education = $${paramCount}`;
        params.push(education);
      }

      query += ` ORDER BY p.created_at DESC`;

      const result = await dbPool.query(query, params);
      
      const participantReports: ParticipantReport[] = result.rows.map(row => ({
        id: row.id,
        training_id: row.training_id,
        training_details: {
          trainer_name: row.trainer_name,
          subject_name: row.subject_name,
          location_details: {
            village: row.village,
            block: row.block,
            district: row.district,
            state: row.state
          },
          start_date: row.start_date
        },
        name: row.name,
        phone: row.phone,
        age: row.age,
        caste: row.caste,
        education: row.education,
        category: row.category,
        attendance_status: row.attendance_status,
        created_at: row.created_at
      }));

      return {
        type: ReportType.PARTICIPANT,
        data: participantReports,
        total: participantReports.length,
        filters: queryDto,
        generated_at: new Date()
      };
    } catch (error) {
      console.error('Get participant report error:', error);
      throw new BadRequestException('Failed to generate participant report');
    }
  }

  // Get summary report
  async getSummaryReport(queryDto: ReportQueryDto): Promise<ReportResponse> {
    try {
      const { start_date, end_date, district, block } = queryDto;
      
      let baseConditions = '';
      const params: any[] = [];
      let paramCount = 0;

      if (start_date) {
        paramCount++;
        baseConditions += ` AND t.start_date >= $${paramCount}`;
        params.push(new Date(start_date));
      }
      if (end_date) {
        paramCount++;
        baseConditions += ` AND t.start_date <= $${paramCount}`;
        params.push(new Date(end_date));
      }
      if (district) {
        paramCount++;
        baseConditions += ` AND l.district = $${paramCount}`;
        params.push(district);
      }
      if (block) {
        paramCount++;
        baseConditions += ` AND l.block = $${paramCount}`;
        params.push(block);
      }

      // Get summary statistics
      const [
        trainerCount,
        subjectCount,
        locationCount,
        trainingCount,
        participantCount,
        activeTrainingCount,
        completedTrainingCount
      ] = await Promise.all([
        dbPool.query(`
          SELECT COUNT(DISTINCT tr.id) as count FROM trainers tr
          LEFT JOIN trainings t ON tr.id = t.trainer_id
          LEFT JOIN locations l ON t.location_id = l.id
          WHERE 1=1 ${baseConditions}
        `, params),
        dbPool.query(`
          SELECT COUNT(DISTINCT s.id) as count FROM subjects s
          LEFT JOIN trainings t ON s.id = t.subject_id
          LEFT JOIN locations l ON t.location_id = l.id
          WHERE 1=1 ${baseConditions}
        `, params),
        dbPool.query(`
          SELECT COUNT(DISTINCT l.id) as count FROM locations l
          LEFT JOIN trainings t ON l.id = t.location_id
          LEFT JOIN subjects s ON t.subject_id = s.id
          WHERE 1=1 ${baseConditions}
        `, params),
        dbPool.query(`
          SELECT COUNT(*) as count FROM trainings t
          LEFT JOIN locations l ON t.location_id = l.id
          LEFT JOIN subjects s ON t.subject_id = s.id
          WHERE 1=1 ${baseConditions}
        `, params),
        dbPool.query(`
          SELECT COUNT(*) as count FROM participants p
          LEFT JOIN trainings t ON p.training_id = t.id
          LEFT JOIN locations l ON t.location_id = l.id
          LEFT JOIN subjects s ON t.subject_id = s.id
          WHERE 1=1 ${baseConditions}
        `, params),
        dbPool.query(`
          SELECT COUNT(*) as count FROM trainings t
          LEFT JOIN locations l ON t.location_id = l.id
          LEFT JOIN subjects s ON t.subject_id = s.id
          WHERE t.status = 'ongoing' ${baseConditions}
        `, params),
        dbPool.query(`
          SELECT COUNT(*) as count FROM trainings t
          LEFT JOIN locations l ON t.location_id = l.id
          LEFT JOIN subjects s ON t.subject_id = s.id
          WHERE t.status = 'completed' ${baseConditions}
        `, params)
      ]);

      const summaryData = {
        total_trainers: parseInt(trainerCount.rows[0].count),
        total_subjects: parseInt(subjectCount.rows[0].count),
        total_locations: parseInt(locationCount.rows[0].count),
        total_trainings: parseInt(trainingCount.rows[0].count),
        total_participants: parseInt(participantCount.rows[0].count),
        active_trainings: parseInt(activeTrainingCount.rows[0].count),
        completed_trainings: parseInt(completedTrainingCount.rows[0].count),
        generated_at: new Date()
      };

      return {
        type: ReportType.SUMMARY,
        data: [summaryData],
        total: 1,
        filters: queryDto,
        generated_at: new Date()
      };
    } catch (error) {
      console.error('Get summary report error:', error);
      throw new BadRequestException('Failed to generate summary report');
    }
  }

  // Get location report
  async getLocationReport(queryDto: ReportQueryDto): Promise<ReportResponse> {
    try {
      const { start_date, end_date, district, block } = queryDto;
      
      let query = `
        SELECT 
          l.id,
          l.village,
          l.block,
          l.district,
          l.state,
          l.pincode,
          l.latitude,
          l.longitude,
          l.address_line,
          COUNT(t.id) as total_trainings,
          COUNT(p.id) as total_participants
        FROM locations l
        LEFT JOIN trainings t ON l.id = t.location_id
        LEFT JOIN participants p ON t.id = p.training_id
        WHERE 1=1
      `;
      
      const params: any[] = [];
      let paramCount = 0;

      if (start_date) {
        paramCount++;
        query += ` AND t.start_date >= $${paramCount}`;
        params.push(new Date(start_date));
      }
      if (end_date) {
        paramCount++;
        query += ` AND t.start_date <= $${paramCount}`;
        params.push(new Date(end_date));
      }
      if (district) {
        paramCount++;
        query += ` AND l.district = $${paramCount}`;
        params.push(district);
      }
      if (block) {
        paramCount++;
        query += ` AND l.block = $${paramCount}`;
        params.push(block);
      }

      query += ` GROUP BY l.id, l.village, l.block, l.district, l.state, l.pincode, l.latitude, l.longitude, l.address_line ORDER BY l.district, l.block`;

      const result = await dbPool.query(query, params);
      
      return {
        type: ReportType.LOCATION,
        data: result.rows,
        total: result.rows.length,
        filters: queryDto,
        generated_at: new Date()
      };
    } catch (error) {
      console.error('Get location report error:', error);
      throw new BadRequestException('Failed to generate location report');
    }
  }

  // Generate report based on type
  async generateReport(queryDto: ReportQueryDto): Promise<ReportResponse> {
    switch (queryDto.type) {
      case ReportType.TRAINING:
        return await this.getTrainingReport(queryDto);
      case ReportType.PARTICIPANT:
        return await this.getParticipantReport(queryDto);
      case ReportType.SUMMARY:
        return await this.getSummaryReport(queryDto);
      case ReportType.LOCATION:
        return await this.getLocationReport(queryDto);
      default:
        return await this.getTrainingReport(queryDto);
    }
  }
  
}