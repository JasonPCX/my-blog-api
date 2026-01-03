import { PartialType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class CreateProfileDTO {
  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  name: string;

  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  lastName: string;

  @IsString()
  @IsOptional()
  avatar: string;
}

export class UpdateProfileDTO extends PartialType(CreateProfileDTO) {}
