import {
  IsNumber,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  Min,
  Max,
  Length,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateParticipantExperienceDto {
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  participant_id: number;

  @IsString()
  @IsNotEmpty()
  @Length(3, 1000)
  experience_text: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;
}

export class UpdateParticipantExperienceDto {
  @IsOptional()
  @IsString()
  @Length(3, 1000)
  experience_text?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;
}
