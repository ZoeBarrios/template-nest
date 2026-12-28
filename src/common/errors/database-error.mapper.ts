import { HttpStatus } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { ErrorCode } from './error-codes.js';

interface MappedError {
  status: HttpStatus;
  code: ErrorCode;
  message: string;
}

/** Traduce errores de MySQL a respuestas HTTP sin exponer el SQL al cliente. */
export function mapDatabaseError(exception: QueryFailedError): MappedError {
  const driverError = exception.driverError as { errno?: number } | undefined;

  switch (driverError?.errno) {
    case 1062: // ER_DUP_ENTRY
      return {
        status: HttpStatus.CONFLICT,
        code: ErrorCode.DUPLICATE_RESOURCE,
        message: 'Ya existe un registro con esos datos.',
      };
    case 1451: // ER_ROW_IS_REFERENCED_2
      return {
        status: HttpStatus.CONFLICT,
        code: ErrorCode.RESOURCE_IN_USE,
        message: 'No se puede eliminar porque está en uso.',
      };
    case 1452: // ER_NO_REFERENCED_ROW_2
      return {
        status: HttpStatus.BAD_REQUEST,
        code: ErrorCode.INVALID_DATA,
        message: 'El recurso referenciado no existe.',
      };
    default:
      return {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        code: ErrorCode.INTERNAL_ERROR,
        message: 'Ocurrió un error inesperado.',
      };
  }
}
