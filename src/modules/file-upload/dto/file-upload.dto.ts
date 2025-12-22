// src/modules/file-upload/dto/file-upload.dto.ts
import { IsString, IsOptional, IsNumber } from 'class-validator';

export class FileUploadDto {
  @IsString()
  @IsOptional()
  type?: string; 

  @IsNumber()
  @IsOptional()
  reference_id?: number; 
}

export class FileDeleteDto {
  @IsString()
  @IsOptional()
  file_url?: string; 
}