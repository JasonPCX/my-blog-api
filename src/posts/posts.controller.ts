import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  Put,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import type { Request } from 'express';

import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { AuthInfo } from 'src/auth/models/auth-info.model';
import { Post as PostEntity } from './entities/post.entity';
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiOperation({ summary: 'Create a new post' })
  @ApiBody({ type: CreatePostDto })
  @ApiResponse({
    status: 200,
    description: 'Newly created post',
    type: PostEntity,
  })
  @ApiBearerAuth()
  create(@Body() createPostDto: CreatePostDto, @Req() req: Request) {
    const authInfo = req.user as AuthInfo;
    return this.postsService.create(createPostDto, authInfo.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all posts' })
  @ApiResponse({
    status: 200,
    description: 'List of all posts',
    type: [PostEntity],
  })
  findAll() {
    return this.postsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a post by ID' })
  @ApiResponse({
    status: 200,
    description: 'The post with the specified ID',
    type: PostEntity,
  })
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a post by ID' })
  @ApiBody({ type: UpdatePostDto })
  @ApiResponse({
    status: 200,
    description: 'The updated post',
    type: PostEntity,
  })
  update(@Param('id') id: string, @Body() updatePostDto: UpdatePostDto) {
    return this.postsService.update(id, updatePostDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a post by ID' })
  @ApiResponse({
    status: 200,
    description: 'The deleted post',
    type: PostEntity,
  })
  remove(@Param('id') id: string) {
    return this.postsService.remove(id);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id/publish')
  publish(@Param('id') id: string, @Req() req: Request) {
    const payload = req.user as AuthInfo;
    const userId = payload.userId;
    return this.postsService.publish(id, userId);
  }
}
