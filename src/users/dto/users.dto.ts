import { Type } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsStrongPassword,
  ValidateNested,
  IsNotEmptyObject,
} from 'class-validator';
import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateProfileDTO, UpdateProfileDTO } from './profile.dto';

export class CreateUserDTO {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsStrongPassword()
  password: string;

  @ValidateNested()
  @Type(() => CreateProfileDTO)
  @IsNotEmptyObject()
  profile: CreateProfileDTO;
}

export class UpdateUserDTO extends PartialType(
  OmitType(CreateUserDTO, ['profile'] as const),
) {
  profile: UpdateProfileDTO;
}
