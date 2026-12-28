import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthUser } from '../auth.types.js';

/** Usuario autenticado o una de sus propiedades: `@GetUser('id')`. */
export const GetUser = createParamDecorator(
  (field: keyof AuthUser | undefined, ctx: ExecutionContext) => {
    const { user } = ctx.switchToHttp().getRequest<{ user: AuthUser }>();
    return field ? user[field] : user;
  },
);
