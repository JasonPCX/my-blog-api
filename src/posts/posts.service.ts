import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { Repository } from 'typeorm';
import { OpenAiService } from 'src/ai/services/openai.service';

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name, { timestamp: true });

  constructor(
    @InjectRepository(Post)
    private readonly postsRepository: Repository<Post>,
    private openaiService: OpenAiService,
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

  async publish(id: string, userId: string) {
    const post = await this.findOne(id);
    if (post.user.id !== userId) {
      throw new ForbiddenException('You are not allowed to publish this post');
    }
    if (!post.content || !post.title || post.categories.length === 0) {
      throw new BadRequestException(
        'Post content, title and at least one category are required',
      );
    }
    const summary = await this.openaiService.generateSummary(post.content);
    const image = await this.openaiService.generateImage(summary);
    const changes = this.postsRepository.merge(post, {
      isDraft: false,
      summary,
      coverImage: image,
    });
    const updatedPost = await this.postsRepository.save(changes);
    return this.findOne(updatedPost.id);
  }
}
