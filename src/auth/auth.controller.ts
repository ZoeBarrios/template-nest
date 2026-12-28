import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import type { CookieOptions, Request, Response } from 'express';
import { type EnvVars, NodeEnv } from '../config/env.validation.js';
import { AuthService } from './auth.service.js';
import { SESSION_COOKIE } from './auth.types.js';
import { GetUser } from './decorators/get-user.decorator.js';
import { Public } from './decorators/public.decorator.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

const DAY_MS = 24 * 60 * 60 * 1000;

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService<EnvVars, true>,
  ) {}

  @Public()
  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { user, token } = await this.auth.register(dto);
    this.setCookie(res, token);
    return { user };
  }

  /** La web usa la cookie; una app mobile guarda el `token` y lo manda como Bearer. */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const session = await this.auth.login(dto);
    this.setCookie(res, session.token);
    return session;
  }

  /** Devuelve la cuenta y renueva la sesión. */
  @Get('check-status')
  async checkStatus(
    @GetUser('id') userId: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const session = await this.auth.refresh(userId);
    // Con Bearer se devuelve el token. Con cookie no, para que quede fuera del alcance del JavaScript.
    if (req.headers.authorization) return session;
    this.setCookie(res, session.token);
    return { user: session.user };
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(SESSION_COOKIE, this.cookieOptions());
  }

  private setCookie(res: Response, token: string) {
    res.cookie(SESSION_COOKIE, token, {
      ...this.cookieOptions(),
      maxAge: this.config.get('SESSION_TTL_DAYS', { infer: true }) * DAY_MS,
    });
  }

  private cookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure:
        this.config.get('NODE_ENV', { infer: true }) === NodeEnv.Production,
      path: '/',
    };
  }
}
