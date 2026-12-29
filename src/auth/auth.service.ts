import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/user.schema.js';
import { RegisterUserDto } from './dto/register-user.dto.js';
import * as argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';
import { IsEmail } from 'class-validator';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async registerUser(
    data: RegisterUserDto,
  ): Promise<{ user: any; token: string }> {
    if (await this.userModel.exists({ email: data.email })) {
      throw new HttpException(
        'this email is already exist',
        HttpStatus.CONFLICT,
      );
    }

    const passwordHash = await argon2.hash(data.password);

    const user = await this.userModel.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    const accessToken = await this.jwtService.signAsync({
      sub: user._id.toString(),
      email: user.email,
    });

    return {
      user,
      token: accessToken,
    };
  }
}
