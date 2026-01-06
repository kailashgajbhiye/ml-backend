import { IsNumber, IsString, MinLength } from 'class-validator';

export class AdminResetPasswordDto {
  @IsNumber()
  userId: number;

  @IsString()
  @MinLength(6)
  newPassword: string;
}
