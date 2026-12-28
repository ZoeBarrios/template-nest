import {
  UnprocessableEntityException,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import { ErrorCode } from '../errors/error-codes.js';

export interface FieldError {
  field: string;
  errors: string[];
}

/** Aplana errores anidados (por ejemplo, items.0.name) para que el frontend los mapee a campos. */
function flatten(errors: ValidationError[], parent = ''): FieldError[] {
  return errors.flatMap((error) => {
    const field = parent ? `${parent}.${error.property}` : error.property;
    const own: FieldError[] = error.constraints
      ? [{ field, errors: Object.values(error.constraints) }]
      : [];
    return [...own, ...flatten(error.children ?? [], field)];
  });
}

export const appValidationPipe = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  exceptionFactory: (errors) =>
    new UnprocessableEntityException({
      code: ErrorCode.VALIDATION_ERROR,
      message: 'Los datos enviados no son válidos.',
      details: flatten(errors),
    }),
});
