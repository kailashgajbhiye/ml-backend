import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import {
  CreateParticipantExperienceDto,
  UpdateParticipantExperienceDto,
} from './dto/participant-experience.dto';
import { dbPool } from '../../database/db.pool';

export interface ParticipantExperienceRecord {
  id: number;
  participant_id: number;
  name: string;
  village: string | null;
  subject_name: string | null;
  category: string | null;
  caste: string | null;
  profile_image_url: string | null;
  experience_text: string;
  rating: number;
  is_featured: boolean;
  created_at: Date;
}

@Injectable()
export class ParticipantExperienceService {
  async create(
    dto: CreateParticipantExperienceDto,
  ): Promise<ParticipantExperienceRecord> {
    const {
      participant_id,
      experience_text,
      rating = 5,
      is_featured = true,
    } = dto;
    try {
      const partCheck = await dbPool.query(
        'SELECT id FROM participants WHERE id = $1',
        [participant_id],
      );
      if (partCheck.rows.length === 0) {
        throw new BadRequestException('Participant not found');
      }

      const result = await dbPool.query<ParticipantExperienceRecord>(
        `INSERT INTO participant_experiences (participant_id, experience_text, rating, is_featured)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [participant_id, experience_text, rating, is_featured],
      );

      return this.findOne(result.rows[0].id);
    } catch (error) {
      console.error('Create participant experience error:', error);
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException('Failed to create participant experience');
    }
  }

  async findAll(): Promise<ParticipantExperienceRecord[]> {
    try {
      const query = `
        SELECT
          pe.id,
          pe.participant_id,
          p.name,
          l.village,
          s.name as subject_name,
          p.category,
          p.caste,
          p.profile_image_url,
          pe.experience_text,
          pe.rating,
          pe.is_featured,
          pe.created_at
        FROM participant_experiences pe
        JOIN participants p ON pe.participant_id = p.id
        LEFT JOIN trainings t ON p.training_id = t.id
        LEFT JOIN subjects s ON t.subject_id = s.id
        LEFT JOIN locations l ON t.location_id = l.id
        ORDER BY pe.created_at DESC
      `;
      const result = await dbPool.query<ParticipantExperienceRecord>(query);
      return result.rows;
    } catch (error) {
      console.error('Find all participant experiences error:', error);
      throw new BadRequestException('Failed to fetch participant experiences');
    }
  }

  async findOne(id: number): Promise<ParticipantExperienceRecord> {
    try {
      const query = `
        SELECT
          pe.id,
          pe.participant_id,
          p.name,
          l.village,
          s.name as subject_name,
          p.category,
          p.caste,
          p.profile_image_url,
          pe.experience_text,
          pe.rating,
          pe.is_featured,
          pe.created_at
        FROM participant_experiences pe
        JOIN participants p ON pe.participant_id = p.id
        LEFT JOIN trainings t ON p.training_id = t.id
        LEFT JOIN subjects s ON t.subject_id = s.id
        LEFT JOIN locations l ON t.location_id = l.id
        WHERE pe.id = $1
      `;
      const result = await dbPool.query<ParticipantExperienceRecord>(query, [
        id,
      ]);
      if (result.rows.length === 0) {
        throw new NotFoundException('Participant experience not found');
      }
      return result.rows[0];
    } catch (error) {
      console.error('Find one participant experience error:', error);
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException('Failed to fetch participant experience');
    }
  }

  async update(
    id: number,
    dto: UpdateParticipantExperienceDto,
  ): Promise<ParticipantExperienceRecord> {
    const { experience_text, rating, is_featured } = dto;
    try {
      const updates: string[] = [];
      const params: (string | number | boolean)[] = [];
      let paramCount = 0;

      if (experience_text !== undefined) {
        paramCount++;
        updates.push(`experience_text = $${paramCount}`);
        params.push(experience_text);
      }
      if (rating !== undefined) {
        paramCount++;
        updates.push(`rating = $${paramCount}`);
        params.push(rating);
      }
      if (is_featured !== undefined) {
        paramCount++;
        updates.push(`is_featured = $${paramCount}`);
        params.push(is_featured);
      }

      if (updates.length === 0) {
        throw new BadRequestException('No fields to update');
      }

      paramCount++;
      params.push(id);

      const query = `UPDATE participant_experiences SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING id`;
      const result = await dbPool.query(query, params);

      if (result.rows.length === 0) {
        throw new NotFoundException('Participant experience not found');
      }

      return this.findOne(id);
    } catch (error) {
      console.error('Update participant experience error:', error);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      )
        throw error;
      throw new BadRequestException('Failed to update participant experience');
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const result = await dbPool.query(
        'DELETE FROM participant_experiences WHERE id = $1 RETURNING id',
        [id],
      );
      if (result.rows.length === 0) {
        throw new NotFoundException('Participant experience not found');
      }
    } catch (error) {
      console.error('Delete participant experience error:', error);
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException('Failed to delete participant experience');
    }
  }
}
