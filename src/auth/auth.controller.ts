import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterUserDto } from './dto/register-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { ReturnMessage } from '../utils/interfaces/ReturnMessage.js';
import { User, UserDocument } from '../users/user.schema.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(
    @Body() data: RegisterUserDto,
  ): Promise<ReturnMessage<Omit<User,'passwordHash'>>> {
    const { user, token } = await this.authService.registerUser(data);
    return {
      success: true,
      message: 'Account created successfully',
      data: user,
      token,
    };
  }

  @Post('login')
  async login(
    @Body() data: LoginUserDto,
  ): Promise<
    ReturnMessage<Omit<User,"passwordHash">>
  > {
    const { user, token } = await this.authService.loginUser(data);
    return {
      success: true,
      message: 'Login successful',
      data: user,
      token,
    };
  }
}
