import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async register(data: { username: string; email: string; password: string }) {
    const existing = await this.userModel.findOne({ email: data.email });
    if (existing) throw new ConflictException('Email already in use');

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await this.userModel.create({
      username: data.username,
      email: data.email,
      password: hashedPassword,
    });

    const token = this.generateToken(user);
    return { user: this.sanitize(user), token };
  }

  async login(data: { email: string; password: string }) {
    const user = await this.userModel.findOne({ email: data.email });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(data.password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    const token = this.generateToken(user);
    return { user: this.sanitize(user), token };
  }

  private generateToken(user: UserDocument) {
    const payload = { sub: user._id.toString(), email: user.email, role: user.role };
    return this.jwtService.sign(payload);
  }

  private sanitize(user: UserDocument) {
    const { password, ...rest } = user.toObject();
    return rest;
  }
}
