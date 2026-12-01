import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

interface DatabaseError extends Error {
  code?: string;
  detail?: string;
  constraint?: string;
  table?: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'An internal server error occurred';
    let errorType = 'InternalServerError';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res: unknown = exception.getResponse();
      if (typeof res === 'object' && res !== null) {
        const resObj = res as Record<string, unknown>;
        if (
          typeof resObj.message === 'string' ||
          Array.isArray(resObj.message)
        ) {
          message = resObj.message as string | string[];
        } else {
          message = exception.message;
        }
        if (typeof resObj.error === 'string') {
          errorType = resObj.error;
        } else {
          errorType = exception.name;
        }
      } else if (typeof res === 'string') {
        message = res;
        errorType = exception.name;
      }
    } else if (this.isDatabaseError(exception)) {
      const dbErr = exception;
      this.logger.error(
        `Database Error [${dbErr.code ?? 'UNKNOWN'}]: ${dbErr.message}`,
        dbErr.stack,
      );

      switch (dbErr.code) {
        case '23505':
          status = HttpStatus.CONFLICT;
          errorType = 'ConflictError';
          message = 'A record with this unique value already exists.';
          break;
        case '23503':
          status = HttpStatus.BAD_REQUEST;
          errorType = 'ForeignKeyConstraintError';
          message =
            'Operation failed because a referenced entity does not exist or is in use.';
          break;
        case '22P02':
          status = HttpStatus.BAD_REQUEST;
          errorType = 'InvalidInputError';
          message =
            'Invalid input format provided for query parameter or field.';
          break;
        default:
          status = HttpStatus.INTERNAL_SERVER_ERROR;
          errorType = 'DatabaseError';
          message = 'A database error occurred while processing your request.';
          break;
      }
    } else {
      const err =
        exception instanceof Error ? exception : new Error(String(exception));
      this.logger.error(`Unhandled Exception: ${err.message}`, err.stack);
    }

    const isProduction = process.env.NODE_ENV === 'production';

    response.status(status).json({
      statusCode: status,
      error: errorType,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
      ...(isProduction
        ? {}
        : {
            details:
              exception instanceof Error
                ? exception.message
                : String(exception),
          }),
    });
  }

  private isDatabaseError(exception: unknown): exception is DatabaseError {
    return (
      typeof exception === 'object' &&
      exception !== null &&
      'code' in exception &&
      typeof (exception as Record<string, unknown>).code === 'string'
    );
  }
}
