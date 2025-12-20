import { IsNumber, IsString, IsNotEmpty, IsOptional, IsDate, IsEnum, Min, Max, IsDateString } from 'class-validator';

export enum TrainingStatus {
  SCHEDULED = 'scheduled',
  ONGOING = 'ongoing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export class CreateTrainingDto {
  @IsNumber()
  @IsNotEmpty()
  trainer_id: number;

  @IsNumber()
  @IsNotEmpty()
  subject_id: number;

  @IsNumber()
  @IsNotEmpty()
  location_id: number;

  @IsDateString()  
  @IsNotEmpty()
  start_date: string;  

  @IsDateString()
  @IsOptional()
  end_date?: string;  

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(1000)
  max_participants?: number;

  @IsEnum(TrainingStatus)
  @IsOptional()
  status?: TrainingStatus;
}

export class UpdateTrainingDto {
  @IsNumber()
  @IsOptional()
  trainer_id?: number;

  @IsNumber()
  @IsOptional()
  subject_id?: number;

  @IsNumber()
  @IsOptional()
  location_id?: number;

  @IsDateString()
  @IsOptional()
  start_date?: string;

  @IsDateString()
  @IsOptional()
  end_date?: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(1000)
  max_participants?: number;

  @IsEnum(TrainingStatus)
  @IsOptional()
  status?: TrainingStatus;
}

export class TrainingQueryDto {
  @IsOptional()
  @IsNumber()
  trainer_id?: number;

  @IsOptional()
  @IsNumber()
  subject_id?: number;

  @IsOptional()
  @IsNumber()
  location_id?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  start_date_from?: string;

  @IsOptional()
  @IsString()
  start_date_to?: string;

  @IsOptional()
  page?: number;

  @IsOptional()
  limit?: number;
}