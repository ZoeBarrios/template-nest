import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { EnvVars } from '../config/env.validation.js';
import {
  type AuthUser,
  type JwtPayload,
  SESSION_COOKIE,
} from './auth.types.js';

const fromCookie = (req: Request): string | null =>
  (req.cookies as Record<string, string> | undefined)?.[SESSION_COOKIE] ?? null;

/** Acepta la cookie de sesión (web) o `Authorization: Bearer` (mobile). */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService<EnvVars, true>) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        fromCookie,
      ]),
      secretOrKey: config.get('JWT_SECRET', { infer: true }),
      algorithms: ['HS256'],
    });
  }

  validate(payload: JwtPayload): AuthUser {
    return { id: payload.sub, email: payload.email };
  }
}
