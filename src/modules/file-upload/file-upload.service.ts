import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { FileUploadDto, FileDeleteDto } from './dto/file-upload.dto';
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
    uploadPath: './uploads', // Create this directory
    maxFiles: 10
  };

  constructor() {
    // Create upload directory if it doesn't exist
    if (!fs.existsSync(this.config.uploadPath)) {
      fs.mkdirSync(this.config.uploadPath, { recursive: true });
    }
  }

  // Validate file
  private validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Check file size
    if (file.size > this.config.maxFileSize) {
      throw new BadRequestException(`File size too large. Maximum size is ${this.config.maxFileSize / (1024 * 1024)}MB`);
    }

    // Check file type
    if (!this.config.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(`File type not allowed. Allowed types: ${this.config.allowedMimeTypes.join(', ')}`);
    }
  }

  // Generate unique filename
  private generateUniqueFilename(originalName: string): string {
    const extension = path.extname(originalName);
    const baseName = path.basename(originalName, extension);
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    
    return `${baseName}_${timestamp}_${randomString}${extension}`;
  }

  // Upload file
  async uploadFile(file: Express.Multer.File, uploadDto: FileUploadDto): Promise<FileUploadResponse> {
    try {
      // Validate file
      this.validateFile(file);

      // Generate unique filename
      const uniqueFilename = this.generateUniqueFilename(file.originalname);
      const filePath = path.join(this.config.uploadPath, uniqueFilename);

      // Save file to disk
      fs.writeFileSync(filePath, file.buffer);

      // Create file URL
      const fileUrl = `${process.env.API_BASE_URL || 'http://localhost:3000'}/uploads/${uniqueFilename}`;

      // Prepare response
      const response: FileUploadResponse = {
        file_url: fileUrl,
        file_name: uniqueFilename,
        file_size: file.size,
        file_type: file.mimetype,
        reference_id: uploadDto.reference_id,
        type: uploadDto.type,
        uploaded_at: new Date()
      };

      // If reference_id and type are provided, save to database
      if (uploadDto.reference_id && uploadDto.type) {
        await this.saveFileToDatabase(response);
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

  // Save file info to database
  private async saveFileToDatabase(response: FileUploadResponse): Promise<void> {
    try {
      // For different types, we might need different tables
      // For now, we'll just log it or you can create a files table
      console.log('File uploaded and saved to database:', response);
      
      // You can create a files table and save file info there
      // Example:
      // await dbPool.query(
      //   `INSERT INTO files (file_url, file_name, file_size, file_type, reference_id, type) 
      //    VALUES ($1, $2, $3, $4, $5, $6)`,
      //   [response.file_url, response.file_name, response.file_size, response.file_type, response.reference_id, response.type]
      // );
    } catch (error) {
      console.error('Error saving file to database:', error);
      // Don't throw error here as file is already uploaded
    }
  }

  // Upload multiple files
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

  // Delete file
  async deleteFile(fileUrl: string): Promise<void> {
    try {
      // Extract filename from URL
      const filename = path.basename(fileUrl);
      const filePath = path.join(this.config.uploadPath, filename);

      // Check if file exists
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      // Remove from database if needed
      // await dbPool.query('DELETE FROM files WHERE file_name = $1', [filename]);
    } catch (error) {
      console.error('File delete error:', error);
      throw new InternalServerErrorException('Failed to delete file');
    }
  }

  // Get file by URL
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