import { Injectable, UnauthorizedException } from '@nestjs/common';
import { compare } from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

import { UsersService } from '../../users/users.service';
import { User } from '../../users/entities/user.entity';
import { Payload } from '../models/payload.model';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string): Promise<User> {
    const user = await this.usersService.getUserByEmail(email);
    if (!user) {
      throw new UnauthorizedException('User or password is incorrect');
    }
    const passwordMatch = await compare(pass, user.password);
    if (!passwordMatch) {
      throw new UnauthorizedException('User or password is incorrect');
    }
    return user;
  }

  generateAccessToken(user: User) {
    const payload: Payload = { email: user.email, sub: user.id };
    const accessToken = this.jwtService.sign(payload);
    return accessToken;
  }
}
