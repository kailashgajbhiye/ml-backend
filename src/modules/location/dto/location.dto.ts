import { IsString, IsOptional, IsNumber, IsNumberString, Length, Min, Max } from 'class-validator';

export class CreateLocationDto {
  @IsString()
  @IsOptional()
  @Length(0, 100)
  village?: string;

  @IsString()
  @IsOptional()
  @Length(0, 100)
  block?: string;

  @IsString()
  @IsOptional()
  @Length(0, 100)
  district?: string;

  @IsString()
  @IsOptional()
  @Length(0, 50)
  state?: string;

  @IsString()
  @IsOptional()
  @Length(6, 6)
  pincode?: string;

  @IsNumber()
  @IsOptional()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsNumber()
  @IsOptional()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @IsString()
  @IsOptional()
  @Length(0, 500)
  address_line?: string;

  @IsNumber()
  @IsOptional()
  district_cd?: number;

  @IsNumber()
  @IsOptional()
  block_cd?: number;
}

export class UpdateLocationDto {
  @IsString()
  @IsOptional()
  @Length(0, 100)
  village?: string;

  @IsString()
  @IsOptional()
  @Length(0, 100)
  block?: string;

  @IsString()
  @IsOptional()
  @Length(0, 100)
  district?: string;

  @IsString()
  @IsOptional()
  @Length(0, 50)
  state?: string;

  @IsString()
  @IsOptional()
  @Length(6, 6)
  pincode?: string;

  @IsNumber()
  @IsOptional()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsNumber()
  @IsOptional()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @IsString()
  @IsOptional()
  @Length(0, 500)
  address_line?: string;

  @IsNumber()
  @IsOptional()
  district_cd?: number;

  @IsNumber()
  @IsOptional()
  block_cd?: number;
}

export class LocationQueryDto {
  @IsOptional()
  @IsString()
  village?: string;

  @IsOptional()
  @IsString()
  block?: string;

  @IsOptional()
  @IsString()
  district?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsString()
  pincode?: string;

  @IsOptional()
  @IsNumber()
  district_cd?: number;

  @IsOptional()
  @IsNumber()
  block_cd?: number;

  @IsOptional()
  page?: number;

  @IsOptional()
  limit?: number;
}