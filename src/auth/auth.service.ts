import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginUserDto } from './dto/login-user.dto';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from 'src/user/entities/user.entity';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    let { password, ...userData } = createUserDto;

    let {
      _id: id,
      email,
      username,
    } = await this.userModel.create({
      password: bcrypt.hashSync(password, 10),
      ...userData,
    });

    return {
      user: {
        id,
        email,
        username,
      },
    };
  }

  async login(loginUserDto: LoginUserDto) {
    const user = await this.userModel.findOne<User>({
      email: loginUserDto.email,
    });

    if (!user) {
      throw new UnauthorizedException('Credentials are not valid');
    }

    if (!bcrypt.compareSync(loginUserDto.password, user.password)) {
      throw new UnauthorizedException('Credentials are not valid');
    }

    const { password, _id: id, email, username } = user;

    return {
      user: {
        id,
        username,
        email,
      },
      token: await this.getJwtToken({ id: user._id.toString() }),
    };
  }

  async checkAuthStatus(user: User) {
    return {
      user: {
        email: user.email,
        username: user.username,
        id: user._id,
      },
      token: await this.getJwtToken({ id: user._id.toString() }),
    };
  }

  private getJwtToken(payload: JwtPayload) {
    const token = this.jwtService.signAsync(payload);

    return token;
  }
}
