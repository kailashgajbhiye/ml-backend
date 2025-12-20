import { IsOptional, IsString, IsDateString, IsNumber, IsEnum } from 'class-validator';

export enum DashboardViewType {
  DETAILED = 'detailed',
  SUMMARY = 'summary',
  MAP = 'map',
  CHART = 'chart'
}

export class DashboardViewQueryDto {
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

  // View type
  @IsEnum(DashboardViewType)
  @IsOptional()
  view_type?: DashboardViewType;

  // Pagination
  @IsOptional()
  @IsNumber()
  page?: number;

  @IsOptional()
  @IsNumber()
  limit?: number;
}