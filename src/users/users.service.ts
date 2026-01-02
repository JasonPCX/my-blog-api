import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from './user.model';
import { CreateUserDTO, UpdateUserDTO } from './users.dto';

@Injectable()
export class UsersService {
  private users: User[] = [
    {
      id: crypto.randomUUID(),
      name: 'John Doe',
      email: 'john.doe@example.com',
    },
    {
      id: crypto.randomUUID(),
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
    },
  ];

  findAll() {
    return this.users;
  }

  findOne(id: string) {
    const userIndex = this.getUserIdx(id);
    return this.users[userIndex];
  }

  create(body: CreateUserDTO) {
    const newUser = {
      ...body,
      id: crypto.randomUUID(),
    };
    this.users.push(newUser);
    return newUser;
  }

  update(id: string, body: UpdateUserDTO) {
    const userIndex = this.getUserIdx(id);

    const userData = this.users[userIndex];

    userData.email = body.email;
    userData.name = body.name;

    this.users[userIndex] = userData;

    return userData;
  }

  remove(id: string) {
    const userIndex = this.getUserIdx(id);
    this.users.splice(userIndex, 1);
  }

  private getUserIdx(id: string) {
    const userIndex = this.users.findIndex((user) => user.id === id);
    if (userIndex === -1) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return userIndex;
  }
}
