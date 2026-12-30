import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/user.schema.js';
import { RegisterUserDto } from './dto/register-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import * as argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async registerUser(
    data: RegisterUserDto,
  ): Promise<{ user: Omit<User, 'passwordHash'>; token: string }> {
    if (await this.userModel.exists({ email: data.email })) {
      throw new HttpException(
        'this email is already exist',
        HttpStatus.CONFLICT,
      );
    }

    const HashedPassword = await argon2.hash(data.password);

    const user = await this.userModel.create({
      name: data.name,
      email: data.email,
      passwordHash: HashedPassword,
    });

    const { passwordHash, ...cleanUser } = user.toObject();

    const accessToken = await this.jwtService.signAsync({
      sub: user._id.toString(),
      email: user.email,
    });

    return {
      user: cleanUser,
      token: accessToken,
    };
  }

  async loginUser(data: LoginUserDto): Promise<{
    user: Omit<User, 'passwordHash'>;
    token: string;
  }> {
    const user = await this.userModel.findOne({ email: data.email });
    if (!user || !(await argon2.verify(user.passwordHash, data.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const { passwordHash, ...cleanUser } = user.toObject();

    const token = await this.jwtService.signAsync({
      sub: user._id.toString(),
      email: user.email,
    });

    return {
      user: cleanUser,
      token,
    };
  }
}
