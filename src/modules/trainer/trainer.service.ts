import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateTrainerDto, UpdateTrainerDto, TrainerQueryDto } from './dto/trainer.dto';
import { dbPool } from '../../database/db.pool';
import { Trainer } from './interfaces/trainer.interface';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

@Injectable()
export class TrainerService {

  // =====================================================
  // CREATE TRAINER WITH IMAGE (NEW – DOES NOT BREAK OLD)
  // =====================================================
  async createTrainerWithImage(
    createDto: CreateTrainerDto,
    file?: Express.Multer.File,
  ): Promise<Trainer> {
    const { name, phone, email, bio } = createDto;

    try {
      // Duplicate checks (same as old createTrainer)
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

      // Handle image (optional)
      let profileImageUrl: string | null = null;

      if (file) {
        this.validateFile(file);

        const uniqueFilename = this.generateUniqueFilename(
          file.originalname,
          'trainer'
        );

        const uploadPath = './uploads';
        if (!fs.existsSync(uploadPath)) {
          fs.mkdirSync(uploadPath, { recursive: true });
        }

        fs.writeFileSync(
          path.join(uploadPath, uniqueFilename),
          file.buffer
        );

        profileImageUrl = `${
          process.env.API_BASE_URL || 'http://localhost:3000'
        }/uploads/${uniqueFilename}`;
      }

      // Insert trainer
      const result = await dbPool.query(
        `INSERT INTO trainers (name, phone, email, bio, profile_image_url)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [name, phone, email, bio, profileImageUrl]
      );

      return result.rows[0];
    } catch (error) {
      console.error('Create trainer with image error:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to create trainer');
    }
  }

  // =====================================================
  // UPLOAD TRAINER PHOTO (EXISTING – UNCHANGED)
  // =====================================================
  async uploadTrainerPhoto(trainerId: number, file: Express.Multer.File): Promise<any> {
    try {
      const trainerCheck = await dbPool.query(
        'SELECT id FROM trainers WHERE id = $1',
        [trainerId]
      );
      if (trainerCheck.rows.length === 0) {
        throw new NotFoundException('Trainer not found');
      }

      this.validateFile(file);

      const uniqueFilename = this.generateUniqueFilename(file.originalname, 'trainer');
      const uploadPath = './uploads';

      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
      }

      const filePath = path.join(uploadPath, uniqueFilename);
      fs.writeFileSync(filePath, file.buffer);

      const fileUrl = `${process.env.API_BASE_URL || 'http://localhost:3000'}/uploads/${uniqueFilename}`;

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

  // =====================================================
  // VALIDATE FILE (EXISTING – UNCHANGED)
  // =====================================================
  private validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new BadRequestException('File size too large. Maximum size is 5MB');
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`
      );
    }
  }

  // =====================================================
  // GENERATE UNIQUE FILENAME (UNCHANGED)
  // =====================================================
  private generateUniqueFilename(originalName: string, prefix: string): string {
    const extension = path.extname(originalName);
    const baseName = path.basename(originalName, extension);
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    return `${prefix}_${baseName}_${timestamp}_${randomString}${extension}`;
  }

  // =====================================================
  // CREATE TRAINER (OLD – UNCHANGED)
  // =====================================================
  // async createTrainer(createDto: CreateTrainerDto): Promise<Trainer> {
  //   const { name, phone, email, bio, profile_image_url } = createDto;

  //   try {
  //     if (phone) {
  //       const existingPhone = await dbPool.query(
  //         'SELECT id FROM trainers WHERE phone = $1',
  //         [phone]
  //       );
  //       if (existingPhone.rows.length > 0) {
  //         throw new BadRequestException('Phone number already exists');
  //       }
  //     }

  //     if (email) {
  //       const existingEmail = await dbPool.query(
  //         'SELECT id FROM trainers WHERE email = $1',
  //         [email]
  //       );
  //       if (existingEmail.rows.length > 0) {
  //         throw new BadRequestException('Email already exists');
  //       }
  //     }

  //     const result = await dbPool.query(
  //       `INSERT INTO trainers (name, phone, email, bio, profile_image_url)
  //        VALUES ($1, $2, $3, $4, $5)
  //        RETURNING *`,
  //       [name, phone, email, bio, profile_image_url]
  //     );

  //     return result.rows[0];
  //   } catch (error) {
  //     console.error('Create trainer error:', error);
  //     if (error instanceof BadRequestException) {
  //       throw error;
  //     }
  //     throw new BadRequestException('Failed to create trainer');
  //   }
  // }

    async createTrainer(createDto: CreateTrainerDto): Promise<Trainer> {
    const { name, phone, email, bio, profile_image_url } = createDto;

    try {
      // 1. Phone Check (Sirf tab chalega agar phone diya ho)
      if (phone) {
        const existingPhone = await dbPool.query(
          'SELECT id FROM trainers WHERE phone = $1',
          [phone]
        );
        if (existingPhone.rows.length > 0) {
          throw new BadRequestException('Phone number already exists');
        }
      }

      // 2. Email Check (Sirf tab chalega agar email diya ho)
      if (email) {
        const existingEmail = await dbPool.query(
          'SELECT id FROM trainers WHERE email = $1',
          [email]
        );
        if (existingEmail.rows.length > 0) {
          throw new BadRequestException('Email already exists');
        }
      }

      // 3. Insert Data
      // Note: Humne `phone || null` use kiya hai. Agar user phone nahi bhejega to undefined jayega, 
      // jo `null` mein convert ho jayega taake DB accept kar le.
      const result = await dbPool.query(
        `INSERT INTO trainers (name, phone, email, bio, profile_image_url)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [name, phone || null, email || null, bio || null, profile_image_url || null]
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

  // =====================================================
  // GET / UPDATE / DELETE (ALL UNCHANGED)
  // =====================================================
  // async getAllTrainers(queryDto: TrainerQueryDto = {}): Promise<Trainer[]> {
  //   const { search, page = 1, limit = 10 } = queryDto;

  //   let query = `SELECT * FROM trainers WHERE 1=1`;
  //   const params: any[] = [];
  //   let paramCount = 0;

  //   if (search) {
  //     paramCount++;
  //     query += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount} OR phone ILIKE $${paramCount})`;
  //     params.push(`%${search}%`);
  //   }

  //   query += ` ORDER BY created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
  //   params.push(limit, (page - 1) * limit);

  //   const result = await dbPool.query(query, params);
  //   return result.rows;
  // }

  async getAllTrainers(queryDto: TrainerQueryDto = {}): Promise<Trainer[]> {
  const { search, page = 1, limit = 10 } = queryDto;

  // ===== DEBUG START =====
  const dbInfo = await dbPool.query(`
    SELECT
      current_database() AS database,
      current_schema() AS schema
  `);

  console.log("DB INFO:", dbInfo.rows);

  const stats = await dbPool.query(`
    SELECT COUNT(*) AS total,
           MAX(id) AS max_id
    FROM trainers
  `);

  console.log("TRAINERS STATS:", stats.rows);
  // ===== DEBUG END =====

  let query = `SELECT * FROM trainers WHERE 1=1`;
  const params: any[] = [];
  let paramCount = 0;

  if (search) {
    paramCount++;
    query += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount} OR phone ILIKE $${paramCount})`;
    params.push(`%${search}%`);
  }

  query += ` ORDER BY created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
  params.push(limit, (page - 1) * limit);

  const result = await dbPool.query(query, params);

  return result.rows;
}

  async getTrainerById(id: number): Promise<Trainer> {
    const result = await dbPool.query(
      'SELECT * FROM trainers WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      throw new NotFoundException('Trainer not found');
    }

    return result.rows[0];
  }

  async updateTrainer(id: number, updateDto: UpdateTrainerDto): Promise<Trainer> {
    const updates: string[] = [];
    const params: any[] = [];
    let paramCount = 0;

    for (const [key, value] of Object.entries(updateDto)) {
      if (value !== undefined) {
        paramCount++;
        updates.push(`${key} = $${paramCount}`);
        params.push(value);
      }
    }

    if (!updates.length) {
      return this.getTrainerById(id);
    }

    paramCount++;
    params.push(id);

    const result = await dbPool.query(
      `UPDATE trainers SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      params
    );

    if (!result.rows.length) {
      throw new NotFoundException('Trainer not found');
    }

    return result.rows[0];
  }

  async deleteTrainer(id: number): Promise<void> {
    const result = await dbPool.query(
      'DELETE FROM trainers WHERE id = $1 RETURNING id',
      [id]
    );

    if (!result.rows.length) {
      throw new NotFoundException('Trainer not found');
    }
  }
}
