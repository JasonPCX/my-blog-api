import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
} from 'class-validator';

export class CreatePostDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Title of the post' })
  title: string;
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Content of the post' })
  content: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({
    description: 'Indicates if the post is a draft',
    required: false,
  })
  isDraft?: boolean;

  @IsUrl()
  @IsOptional()
  @ApiProperty({ description: 'Cover image URL of the post', required: false })
  coverImage?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ description: 'Summary of the post', required: false })
  summary?: string;

  @IsUUID('4')
  @IsNotEmpty()
  @ApiProperty({ description: 'ID of the user who created the post' })
  userId: string;

  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  @ApiProperty({
    description: 'IDs of the categories associated with the post',
    required: false,
  })
  categoryIds?: string[];
}
