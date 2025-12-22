import { IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class ReportQueryDto {
  @IsOptional()
  @Transform(({ value }) => (value ? parseInt(value, 10) : undefined))
  district_cd?: number;

  @IsOptional()
  @Transform(({ value }) => (value ? parseInt(value, 10) : undefined))
  block_cd?: number;

  @IsOptional()
  from_date?: string; // YYYY-MM-DD format

  @IsOptional()
  to_date?: string; // YYYY-MM-DD format
}