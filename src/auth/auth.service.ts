import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { compare } from 'bcrypt';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService) {}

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
}
