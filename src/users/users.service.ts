import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  findById(id: string): Promise<User | null> {
    return this.users.findOneBy({ id });
  }

  /** Única consulta que trae el hash de la contraseña: la usa el login. */
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
  }

  async create(
    data: Pick<User, 'email' | 'username' | 'passwordHash'>,
  ): Promise<User> {
    if (await this.users.existsBy({ email: data.email })) {
      throw new ConflictException('Ya existe una cuenta con ese email.');
    }
    return this.users.save(this.users.create(data));
  }
}
