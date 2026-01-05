import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name, { timestamp: true });

  constructor(
    @InjectRepository(Post)
    private readonly postsRepository: Repository<Post>,
  ) {}
  async create(createPostDto: CreatePostDto, userId: string) {
    try {
      const newPost = await this.postsRepository.save({
        ...createPostDto,
        user: {
          id: userId,
        },
        categories: createPostDto.categoryIds?.map((categoryId) => ({
          id: categoryId,
        })),
      });
      return newPost;
    } catch (error: unknown) {
      if (error instanceof Error) {
        this.logger.error(error.message);
      }
      throw new BadRequestException('Error while trying to create a post');
    }
  }

  async findAll() {
    const posts = await this.postsRepository.find({
      relations: ['user', 'user.profile', 'categories'],
    });
    return posts;
  }

  async findOne(id: string) {
    const post = await this.postsRepository.findOne({
      where: { id },
      relations: ['user', 'user.profile', 'categories'],
    });
    if (!post) {
      throw new NotFoundException(`Post with id ${id} not found`);
    }
    return post;
  }

  async update(id: string, updatePostDto: UpdatePostDto) {
    const post = await this.postsRepository.findOne({ where: { id } });
    if (!post) {
      throw new NotFoundException(`Post with id ${id} not found`);
    }

    try {
      const mergedChanges = this.postsRepository.merge(post, updatePostDto);
      const updatedPost = await this.postsRepository.save(mergedChanges);
      return updatedPost;
    } catch (error: unknown) {
      if (error instanceof Error) {
        this.logger.error(error.message);
      }
      throw new BadRequestException('Error while trying to update a post');
    }
  }

  async remove(id: string) {
    const post = await this.postsRepository.findOne({ where: { id } });
    if (!post) {
      throw new NotFoundException(`Post with id ${id} not found`);
    }

    await this.postsRepository.delete(id);
  }
}
