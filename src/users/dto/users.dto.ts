import { Type } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsStrongPassword,
  ValidateNested,
  IsNotEmptyObject,
} from 'class-validator';
import { PartialType, OmitType, ApiProperty } from '@nestjs/swagger';
import { CreateProfileDTO, UpdateProfileDTO } from './profile.dto';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ description: 'Email address of the user' })
  email: string;

  @IsStrongPassword()
  @ApiProperty({ description: 'Password of the user' })
  password: string;

  @ValidateNested()
  @Type(() => CreateProfileDTO)
  @IsNotEmptyObject()
  profile: CreateProfileDTO;
}

export class UpdateUserDto extends PartialType(
  OmitType(CreateUserDto, ['profile'] as const),
) {
  profile: UpdateProfileDTO;
}
