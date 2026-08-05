import { Body, Controller, Post, UsePipes } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JoiValidationPipe } from '../common/pipes/joi-validation.pipe';
import { registerSchema, loginSchema } from './dto/auth.validation';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @UsePipes(new JoiValidationPipe(registerSchema))
  register(@Body() body: { username: string; email: string; password: string }) {
    return this.authService.register(body);
  }

  @Post('login')
  @UsePipes(new JoiValidationPipe(loginSchema))
  login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body);
  }
}
