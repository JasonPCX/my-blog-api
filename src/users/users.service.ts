import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';

import { CreateUserDTO, UpdateUserDTO } from './dto/users.dto';
import { User } from './entitites/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UsersService {
  private saltOrRounds = 10;
  private readonly logger = new Logger(UsersService.name, { timestamp: true });
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findAll() {
    const users = await this.usersRepository.find();
    return users;
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return user;
  }

  async create(body: CreateUserDTO) {
    try {
      const hashedPassword = await bcrypt.hash(
        body.password,
        this.saltOrRounds,
      );

      const userToCreate = this.usersRepository.create({
        ...body,
        password: hashedPassword,
      });

      const newUser = await this.usersRepository.save(userToCreate);

      return newUser;
    } catch (error: unknown) {
      if (error instanceof Error) {
        this.logger.error(error.message);
      }
      throw new BadRequestException('Error while trying to create an user');
    }
  }

  async update(id: string, body: UpdateUserDTO) {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['profile'],
    });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    try {
      if (body.password) {
        body.password = await bcrypt.hash(body.password, this.saltOrRounds);
      }

      const userWithChanges = this.usersRepository.merge(user, body);
      const updatedUser = await this.usersRepository.save(userWithChanges);
      return updatedUser;
    } catch (error: unknown) {
      if (error instanceof Error) {
        this.logger.error(error.message);
      }
      throw new BadRequestException('Error while trying to update a user');
    }
  }

  async remove(id: string) {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    await this.usersRepository.delete(id);
  }

  async getUserProfileByUserId(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['profile'],
    });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return user;
  }

  async getUserPostsByUserId(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['posts'],
    });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return user;
  }
}
