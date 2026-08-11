import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger('AuthGuard');  // String pass karein, not class
  
  constructor(private jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    this.logger.log(`Extracted token: ${token ? 'exists' : 'missing'}`);
    
    if (!token) {
      this.logger.warn('No token found in request');
      return false;
    }

    try {
      // Verify token and attach user to request
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET || '$124@@psureshkumar%$123',
      });
      
      this.logger.log(`Token verified successfully. Payload: ${JSON.stringify(payload)}`);
      request['user'] = payload;
      return true;
    } catch (error) {
      this.logger.error(`Token verification failed: ${error.message}`);
      return false;
    }
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    this.logger.log(`Authorization header: ${request.headers.authorization}`);
    return type === 'Bearer' ? token : undefined;
  }
}