import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import type { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import type { JwtPayload } from './auth.types.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

const SALT_ROUNDS = 12;

export interface PublicUser {
  id: string;
  email: string;
  username: string;
}

export interface Session {
  user: PublicUser;
  token: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register({ email, username, password }: RegisterDto): Promise<Session> {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    return this.startSession(
      await this.users.create({ email, username, passwordHash }),
    );
  }

  async login({ email, password }: LoginDto): Promise<Session> {
    const user = await this.users.findByEmailWithPassword(email);
    // El mismo mensaje en los dos casos, para no revelar qué emails existen.
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Email o contraseña incorrectos.');
    }
    return this.startSession(user);
  }

  async refresh(userId: string): Promise<Session> {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthorizedException('La cuenta ya no existe.');
    return this.startSession(user);
  }

  private async startSession(user: User): Promise<Session> {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    return {
      user: { id: user.id, email: user.email, username: user.username },
      token: await this.jwt.signAsync(payload),
    };
  }
}
