import { IsOptional, IsString, IsDateString, IsNumberString, IsNumber } from 'class-validator';

export class DashboardQueryDto {
  // Location Filters - IN ORDER OF HIERARCHY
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

  // Date Filters
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @IsOptional()
  @IsDateString()
  end_date?: string;

  // Date Range Presets
  @IsOptional()
  @IsString()
  date_range?: 'last_7_days' | 'last_30_days' | 'last_90_days' | 'this_month' | 'this_year';

  // Training Filters
  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsNumber()
  trainer_id?: number;

  @IsOptional()
  @IsString()
  training_type?: string;

  // Participant Filters
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  caste?: string;

  @IsOptional()
  @IsString()
  education?: string;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsString()
  attendance_status?: string;

  // Age Group Filters
  @IsOptional()
  @IsNumber()
  age_from?: number;

  @IsOptional()
  @IsNumber()
  age_to?: number;

  // Location Filters 
  @IsOptional()
  @IsNumberString()
  pincode?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  // Pagination
  @IsOptional()
  @IsNumber()
  page?: number;

  @IsOptional()
  @IsNumber()
  limit?: number;

  // Sorting
  @IsOptional()
  @IsString()
  sort_by?: string;

  @IsOptional()
  @IsString()
  sort_order?: 'asc' | 'desc';
}