import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { EntityNotFoundError, QueryFailedError } from 'typeorm';
import { ErrorCode } from '../errors/error-codes.js';
import { mapDatabaseError } from '../errors/database-error.mapper.js';

const CODE_BY_STATUS: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: ErrorCode.INVALID_DATA,
  [HttpStatus.UNAUTHORIZED]: ErrorCode.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ErrorCode.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ErrorCode.NOT_FOUND,
  [HttpStatus.CONFLICT]: ErrorCode.CONFLICT,
  [HttpStatus.UNPROCESSABLE_ENTITY]: ErrorCode.VALIDATION_ERROR,
};

interface ErrorBody {
  statusCode: number;
  code: ErrorCode;
  message: string;
  details?: unknown;
  timestamp: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const body = this.toBody(exception);

    if (body.statusCode >= 500) {
      this.logger.error(
        body.message,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(`${body.statusCode} ${body.code}: ${body.message}`);
    }

    response.status(body.statusCode).json(body);
  }

  private toBody(exception: unknown): ErrorBody {
    const timestamp = new Date().toISOString();

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const res = exception.getResponse();
      const payload = (typeof res === 'object' ? res : { message: res }) as {
        message?: string | string[];
        code?: ErrorCode;
        details?: unknown;
      };
      const message = Array.isArray(payload.message)
        ? payload.message.join(', ')
        : (payload.message ?? exception.message);

      return {
        statusCode,
        code:
          payload.code ??
          CODE_BY_STATUS[statusCode] ??
          (statusCode >= 500
            ? ErrorCode.INTERNAL_ERROR
            : ErrorCode.INVALID_DATA),
        message,
        details: payload.details,
        timestamp,
      };
    }

    if (exception instanceof EntityNotFoundError) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        code: ErrorCode.NOT_FOUND,
        message: 'No se encontró el recurso.',
        timestamp,
      };
    }

    if (exception instanceof QueryFailedError) {
      const mapped = mapDatabaseError(exception);
      return {
        statusCode: mapped.status,
        code: mapped.code,
        message: mapped.message,
        timestamp,
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Ocurrió un error inesperado.',
      timestamp,
    };
  }
}
