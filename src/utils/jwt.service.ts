import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class CustomJwtService {
  constructor(private jwtService: JwtService) {}

  // Generate JWT token
  generateToken(payload: any): string {
    return this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET || 'your-secret-key',
      expiresIn: parseInt(process.env.JWT_EXPIRES_IN ?? '24h'),
    });
  }

  // Verify JWT token
  verifyToken(token: string): any {
    try {
      return this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET || 'your-secret-key',
      });
    } catch (error) {
      throw new Error('Invalid token');
    }
  }
}