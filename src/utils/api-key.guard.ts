import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const apiKey = request.headers['x-api-key'];

    // You can store API keys in environment variables or database
    const validApiKey = process.env.GLOBAL_API_KEY || 'your-global-api-key';

    if (!apiKey) {
      throw new ForbiddenException('API Key is required');
    }

    if (apiKey !== validApiKey) {
      throw new ForbiddenException('Invalid API Key');
    }

    return true;
  }
}
