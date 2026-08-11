// src/modules/file-upload/file-upload.service.ts
import { Injectable, BadRequestException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { FileUploadDto } from './dto/file-upload.dto';
import { FileUploadResponse, FileUploadConfig } from './interfaces/file-upload.interface';
import { dbPool } from '../../database/db.pool';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

@Injectable()
export class FileUploadService {
  private readonly config: FileUploadConfig = {
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ],
    uploadPath: './uploads',
    maxFiles: 10
  };

  constructor() {
    if (!fs.existsSync(this.config.uploadPath)) {
      fs.mkdirSync(this.config.uploadPath, { recursive: true });
    }
  }

  private validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    if (file.size > this.config.maxFileSize) {
      throw new BadRequestException(`File size too large. Maximum size is ${this.config.maxFileSize / (1024 * 1024)}MB`);
    }

    if (!this.config.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(`File type not allowed. Allowed types: ${this.config.allowedMimeTypes.join(', ')}`);
    }
  }

  private generateUniqueFilename(originalName: string, type?: string): string {
    const extension = path.extname(originalName);
    const baseName = path.basename(originalName, extension);
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    
    return `${type || 'general'}_${baseName}_${timestamp}_${randomString}${extension}`;
  }

  private getUploadPath(type?: string): { directory: string; urlPath: string } {
    const folder = type === 'trainer'
      ? 'trainer'
      : ['training', 'training_center', 'participant'].includes(type || '')
        ? 'training'
        : '';

    return {
      directory: folder ? path.join(this.config.uploadPath, folder) : this.config.uploadPath,
      urlPath: folder ? `${folder}/` : '',
    };
  }

  async uploadFile(file: Express.Multer.File, uploadDto: FileUploadDto): Promise<FileUploadResponse> {
    try {
      this.validateFile(file);

      const uniqueFilename = this.generateUniqueFilename(file.originalname, uploadDto.type);
      const uploadLocation = this.getUploadPath(uploadDto.type);
      if (!fs.existsSync(uploadLocation.directory)) {
        fs.mkdirSync(uploadLocation.directory, { recursive: true });
      }
      const filePath = path.join(uploadLocation.directory, uniqueFilename);

      fs.writeFileSync(filePath, file.buffer);

      const fileUrl = `${process.env.API_BASE_URL || 'http://localhost:5058'}/uploads/${uploadLocation.urlPath}${uniqueFilename}`;

      const response: FileUploadResponse = {
        file_url: fileUrl,
        file_name: uniqueFilename,
        file_size: file.size,
        file_type: file.mimetype,
        reference_id: uploadDto.reference_id,
        type: uploadDto.type,
        uploaded_at: new Date()
      };

      // Automatically save to database table based on type
      if (uploadDto.type && uploadDto.reference_id) {
        await this.saveToDatabase(uploadDto.type, uploadDto.reference_id, fileUrl);
      }

      return response;
    } catch (error) {
      console.error('File upload error:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to upload file');
    }
  }

  async uploadMultipleFiles(files: Express.Multer.File[], uploadDto: FileUploadDto): Promise<FileUploadResponse[]> {
    try {
      if (files.length > this.config.maxFiles) {
        throw new BadRequestException(`Maximum ${this.config.maxFiles} files allowed`);
      }

      const results: FileUploadResponse[] = [];
      for (const file of files) {
        const result = await this.uploadFile(file, uploadDto);
        results.push(result);
      }

      return results;
    } catch (error) {
      console.error('Multiple file upload error:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to upload files');
    }
  }

  private async saveToDatabase(type: string, referenceId: number, photoUrl: string): Promise<void> {
    try {
      if (type === 'training_center') {
        // referenceId is training_id
        await dbPool.query(
          'INSERT INTO training_center_photos (training_id, photo_url, uploaded_at) VALUES ($1, $2, NOW())',
          [referenceId, photoUrl]
        );
      } else if (type === 'participant') {
        // referenceId is participant_id, fetch training_id
        const participantResult = await dbPool.query(
          'SELECT training_id FROM participants WHERE id = $1',
          [referenceId]
        );
        if (participantResult.rows.length === 0) {
          throw new NotFoundException('Participant not found');
        }
        const trainingId = participantResult.rows[0].training_id;

        await dbPool.query(
          'INSERT INTO training_participant_photos (participant_id, training_id, photo_url, uploaded_at) VALUES ($1, $2, $3, NOW())',
          [referenceId, trainingId, photoUrl]
        );
      }
      // Add more types if needed in future
    } catch (error) {
      console.error('Save to database error:', error);
      // Don't throw to avoid failing the upload, but log it
    }
  }

  async deleteFile(fileUrl: string): Promise<void> {
    try {
      const filename = path.basename(fileUrl);
      const filePath = path.join(this.config.uploadPath, filename);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      // Remove from photo tables
      await dbPool.query('DELETE FROM training_center_photos WHERE photo_url = $1', [fileUrl]);
      await dbPool.query('DELETE FROM training_participant_photos WHERE photo_url = $1', [fileUrl]);

    } catch (error) {
      console.error('File delete error:', error);
      throw new InternalServerErrorException('Failed to delete file');
    }
  }

  async getFile(filename: string): Promise<Buffer> {
    try {
      const filePath = path.join(this.config.uploadPath, filename);
      
      if (!fs.existsSync(filePath)) {
        throw new BadRequestException('File not found');
      }

      return fs.readFileSync(filePath);
    } catch (error) {
      console.error('Get file error:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to retrieve file');
    }
  }
}
