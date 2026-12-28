import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Marca una ruta que no necesita sesión. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
