import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  private readonly logger = new Logger(CategoriesService.name, {
    timestamp: true,
  });

  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto) {
    try {
      const newCategory =
        await this.categoriesRepository.save(createCategoryDto);
      return newCategory;
    } catch (error: unknown) {
      if (error instanceof Error) {
        this.logger.error(error.message);
      }
      throw new BadRequestException('Error while trying to create a category');
    }
  }

  async findAll() {
    const categories = await this.categoriesRepository.find();
    return categories;
  }

  async findOne(id: string) {
    const category = await this.categoriesRepository.findOne({
      where: { id },
    });
    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }
    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.categoriesRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }

    try {
      const mergedChanges = this.categoriesRepository.merge(
        category,
        updateCategoryDto,
      );
      const updatedCategory =
        await this.categoriesRepository.save(mergedChanges);
      return updatedCategory;
    } catch (error: unknown) {
      if (error instanceof Error) {
        this.logger.error(error.message);
      }
      throw new BadRequestException('Error while trying to update a category');
    }
  }

  async remove(id: string) {
    const category = await this.categoriesRepository.findOne({
      where: { id },
    });
    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }
    await this.categoriesRepository.delete(id);
  }
}
