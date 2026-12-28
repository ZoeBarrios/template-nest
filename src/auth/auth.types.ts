/** Contenido del JWT. */
export interface JwtPayload {
  sub: string;
  email: string;
}

/** Lo que queda en `req.user` después de validar el token. */
export interface AuthUser {
  id: string;
  email: string;
}

export const SESSION_COOKIE = 'session';
