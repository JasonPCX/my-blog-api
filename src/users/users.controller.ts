import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateUserDto, UpdateUserDto } from './dto/users.dto';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Retrieve all users' })
  @ApiResponse({
    status: 200,
    description: 'List of all users',
    type: [User],
  })
  getUsers() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a user by ID' })
  @ApiResponse({
    status: 200,
    description: 'The user with the specified ID',
    type: User,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  getUserById(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Post('')
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({
    status: 201,
    description: 'The newly created user',
    type: User,
  })
  @ApiBody({ type: CreateUserDto })
  createUser(@Body() body: CreateUserDto) {
    return this.usersService.create(body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a user by ID' })
  @ApiResponse({
    status: 200,
    description: 'The updated user',
    type: User,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiBody({ type: UpdateUserDto })
  updateUser(@Param('id') id: string, @Body() body: UpdateUserDto) {
    return this.usersService.update(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a user by ID' })
  @ApiResponse({
    status: 200,
    description: 'The deleted user',
    type: User,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async removeUser(@Param('id') id: string) {
    return await this.usersService.remove(id);
  }

  @ApiOperation({ summary: 'Retrieve a user profile by user ID' })
  @ApiResponse({
    status: 200,
    description: 'The user profile with the specified user ID',
  })
  @ApiResponse({ status: 404, description: 'User profile not found' })
  @Get(':id/profile')
  getUserProfileByUserId(@Param('id') id: string) {
    return this.usersService.getUserProfileByUserId(id);
  }

  @ApiOperation({ summary: 'Retrieve posts by user ID' })
  @ApiResponse({
    status: 200,
    description: 'List of posts created by the specified user',
  })
  @Get(':id/posts')
  getUserPostsByUserId(@Param('id') id: string) {
    return this.usersService.getUserPostsByUserId(id);
  }
}
