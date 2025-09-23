import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

import { MongoError } from 'mongodb';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      message = typeof res === 'string' ? res : (res as any).message;
    } else if (exception instanceof MongoError) {

        switch(exception.code){
            case 11000: 
                status = HttpStatus.BAD_REQUEST;
                const keyValue = (exception as any).keyValue;
                message = `Duplicate key error: ${JSON.stringify(keyValue)}`;
            break;

            default:
                status = HttpStatus.INTERNAL_SERVER_ERROR;
                message = 'Unhandled MongoDB error';
            break;

        }

    }

    this.logger.error(
      `Status: ${status} Error: ${JSON.stringify(exception)}`,
    );

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
