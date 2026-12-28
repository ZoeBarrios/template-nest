import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import type { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  const jwt = new JwtService({ secret: 'secreto-solo-para-tests' });
  const users = {
    findById: vi.fn(),
    findByEmailWithPassword: vi.fn(),
    create: vi.fn(),
  };
  const service = new AuthService(users as unknown as UsersService, jwt);

  beforeEach(() => vi.resetAllMocks());

  it('guarda la contraseña cifrada y no la devuelve', async () => {
    users.create.mockImplementation((data: object) =>
      Promise.resolve({ id: '1', ...data }),
    );

    const { user, token } = await service.register({
      email: 'ana@example.com',
      username: 'Ana',
      password: 'clave-segura',
    });

    const saved = users.create.mock.calls[0][0] as { passwordHash: string };
    expect(await bcrypt.compare('clave-segura', saved.passwordHash)).toBe(true);
    expect(user).toEqual({
      id: '1',
      email: 'ana@example.com',
      username: 'Ana',
    });
    expect(jwt.verify(token)).toMatchObject({ sub: '1' });
  });

  it('da el mismo error si el email no existe o la contraseña está mal', async () => {
    const dto = { email: 'ana@example.com', password: 'incorrecta' };

    users.findByEmailWithPassword.mockResolvedValueOnce(null);
    const noExiste = await service.login(dto).catch((e: Error) => e);
    users.findByEmailWithPassword.mockResolvedValueOnce({
      passwordHash: await bcrypt.hash('otra', 4),
    });
    const malaClave = await service.login(dto).catch((e: Error) => e);

    expect(noExiste).toBeInstanceOf(UnauthorizedException);
    expect(malaClave).toEqual(noExiste);
  });
});
