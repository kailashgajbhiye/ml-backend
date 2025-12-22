import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateTrainerDto, UpdateTrainerDto, TrainerQueryDto } from './dto/trainer.dto';
import { dbPool } from '../../database/db.pool';
import { Trainer } from './interfaces/trainer.interface';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

@Injectable()
export class TrainerService {
  // Upload trainer photo method
  async uploadTrainerPhoto(trainerId: number, file: Express.Multer.File): Promise<any> {
    try {
      // Validate trainer exists
      const trainerCheck = await dbPool.query(
        'SELECT id FROM trainers WHERE id = $1',
        [trainerId]
      );
      if (trainerCheck.rows.length === 0) {
        throw new NotFoundException('Trainer not found');
      }

      // Validate file
      this.validateFile(file);

      // Generate unique filename
      const uniqueFilename = this.generateUniqueFilename(file.originalname, 'trainer');
      // const uploadPath = './uploads';
      const uploadPath = path.join(process.cwd(), 'uploads');
      
      // Create upload directory if it doesn't exist
      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
      }

      const filePath = path.join(uploadPath, uniqueFilename);

      // Save file to disk
      fs.writeFileSync(filePath, file.buffer);

      // Create file URL
      // const fileUrl = `${process.env.API_BASE_URL || 'http://localhost:3000'}/uploads/${uniqueFilename}`;
      const fileUrl = `/uploads/${uniqueFilename}`;

      // Update trainer record with photo URL
      await dbPool.query(
        'UPDATE trainers SET profile_image_url = $1 WHERE id = $2',
        [fileUrl, trainerId]
      );

      return {
        file_url: fileUrl,
        file_name: uniqueFilename,
        file_size: file.size,
        file_type: file.mimetype,
        reference_id: trainerId,
        type: 'trainer',
        uploaded_at: new Date()
      };
    } catch (error) {
      console.error('Upload trainer photo error:', error);
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to upload trainer photo');
    }
  }

  // Validate file
  private validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Check file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      throw new BadRequestException('File size too large. Maximum size is 5MB');
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(`File type not allowed. Allowed types: ${allowedTypes.join(', ')}`);
    }
  }

  // Generate unique filename
  private generateUniqueFilename(originalName: string, prefix: string): string {
    const extension = path.extname(originalName);
    const baseName = path.basename(originalName, extension);
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    
    return `${prefix}_${baseName}_${timestamp}_${randomString}${extension}`;
  }

  // Create new trainer
  async createTrainer(createDto: CreateTrainerDto): Promise<Trainer> {
    const { name, phone, email, bio, profile_image_url } = createDto;

    try {
      // Check if phone or email already exists
      if (phone) {
        const existingPhone = await dbPool.query(
          'SELECT id FROM trainers WHERE phone = $1',
          [phone]
        );
        if (existingPhone.rows.length > 0) {
          throw new BadRequestException('Phone number already exists');
        }
      }

      if (email) {
        const existingEmail = await dbPool.query(
          'SELECT id FROM trainers WHERE email = $1',
          [email]
        );
        if (existingEmail.rows.length > 0) {
          throw new BadRequestException('Email already exists');
        }
      }

      // Insert new trainer
      const result = await dbPool.query(
        `INSERT INTO trainers (name, phone, email, bio, profile_image_url) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING *`,
        [name, phone, email, bio, profile_image_url]
      );

      return result.rows[0];
    } catch (error) {
      console.error('Create trainer error:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to create trainer');
    }
  }

  // Get all trainers with optional filters
  async getAllTrainers(queryDto: TrainerQueryDto = {}): Promise<Trainer[]> {
    const { search, district, block, page = 1, limit = 10 } = queryDto;

    try {
      let query = `
        SELECT * FROM trainers 
        WHERE 1=1
      `;
      const params: any[] = [];
      let paramCount = 0;

      // Add search filter
      if (search) {
        paramCount++;
        query += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount} OR phone ILIKE $${paramCount})`;
        params.push(`%${search}%`);
      }

      query += ` ORDER BY created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
      params.push(parseInt(limit.toString()), (parseInt(page.toString()) - 1) * parseInt(limit.toString()));

      const result = await dbPool.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('Get all trainers error:', error);
      throw new BadRequestException('Failed to fetch trainers');
    }
  }

  // Get trainer by ID
  async getTrainerById(id: number): Promise<Trainer> {
    try {
      const result = await dbPool.query(
        'SELECT * FROM trainers WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Trainer not found');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Get trainer by ID error:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch trainer');
    }
  }

  // Update trainer - FIXED: Proper field validation
  async updateTrainer(id: number, updateDto: UpdateTrainerDto): Promise<Trainer> {
    const { name, phone, email, bio, profile_image_url } = updateDto;

    try {
      // Build dynamic query
      const updates: string[] = [];
      const params: any[] = [];
      let paramCount = 0;

      // Only update fields that are provided and not empty
      if (name !== undefined && name.trim() !== '') {
        // Check if name already exists (excluding current trainer)
        const existingName = await dbPool.query(
          'SELECT id FROM trainers WHERE name = $1 AND id != $2',
          [name, id]
        );
        if (existingName.rows.length > 0) {
          throw new BadRequestException('Trainer name already exists');
        }
        paramCount++;
        updates.push(`name = $${paramCount}`);
        params.push(name);
      }
      if (phone !== undefined && phone.trim() !== '') {
        // Check if phone already exists (excluding current trainer)
        const existingPhone = await dbPool.query(
          'SELECT id FROM trainers WHERE phone = $1 AND id != $2',
          [phone, id]
        );
        if (existingPhone.rows.length > 0) {
          throw new BadRequestException('Phone number already exists');
        }
        paramCount++;
        updates.push(`phone = $${paramCount}`);
        params.push(phone);
      }
      if (email !== undefined && email.trim() !== '') {
        // Check if email already exists (excluding current trainer)
        const existingEmail = await dbPool.query(
          'SELECT id FROM trainers WHERE email = $1 AND id != $2',
          [email, id]
        );
        if (existingEmail.rows.length > 0) {
          throw new BadRequestException('Email already exists');
        }
        paramCount++;
        updates.push(`email = $${paramCount}`);
        params.push(email);
      }
      if (bio !== undefined) { // Allow empty bio
        paramCount++;
        updates.push(`bio = $${paramCount}`);
        params.push(bio);
      }
      if (profile_image_url !== undefined) { // Allow empty image
        paramCount++;
        updates.push(`profile_image_url = $${paramCount}`);
        params.push(profile_image_url);
      }

      if (updates.length === 0) {
        // throw new BadRequestException('No fields to update');
        return await this.getTrainerById(id);
      }

      // Add ID parameter
      paramCount++;
      params.push(id);

      const query = `UPDATE trainers SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;
      const result = await dbPool.query(query, params);

      if (result.rows.length === 0) {
        throw new NotFoundException('Trainer not found');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Update trainer error:', error);
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to update trainer');
    }
  }

  // Delete trainer
  async deleteTrainer(id: number): Promise<void> {
    try {

      const trainingCheck = await dbPool.query(
  'SELECT id FROM trainings WHERE trainer_id = $1 LIMIT 1',
  [id]
);
if (trainingCheck.rows.length > 0) {
  throw new BadRequestException('Cannot delete trainer: assigned to trainings');
}

      const result = await dbPool.query(
        'DELETE FROM trainers WHERE id = $1 RETURNING id',
        [id]
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Trainer not found');
      }
    } catch (error) {
      console.error('Delete trainer error:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to delete trainer');
    }
  }
}