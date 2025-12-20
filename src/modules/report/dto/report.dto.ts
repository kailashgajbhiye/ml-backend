import { IsOptional, IsString, IsDateString, IsNumber, IsEnum } from 'class-validator';

export enum ReportType {
  TRAINING = 'training',
  PARTICIPANT = 'participant',
  ATTENDANCE = 'attendance',
  SUMMARY = 'summary',
  LOCATION = 'location'
}

export enum ExportFormat {
  EXCEL = 'excel',
  PDF = 'pdf',
  CSV = 'csv'
}

export class ReportQueryDto {
  // Report type
  @IsEnum(ReportType)
  @IsOptional()
  type?: ReportType;

  // Location filters
  @IsOptional()
  @IsString()
  district?: string;

  @IsOptional()
  @IsString()
  block?: string;

  @IsOptional()
  @IsString()
  village?: string;

  @IsOptional()
  @IsString()
  state?: string;

  // Date filters
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @IsOptional()
  @IsDateString()
  end_date?: string;

  // Training filters
  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsNumber()
  trainer_id?: number;

  // Participant filters
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  caste?: string;

  @IsOptional()
  @IsString()
  education?: string;

  // Export format
  @IsEnum(ExportFormat)
  @IsOptional()
  format?: ExportFormat;

  // Pagination
  @IsOptional()
  @IsNumber()
  page?: number;

  @IsOptional()
  @IsNumber()
  limit?: number;
}