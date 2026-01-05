import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class CreateProfileDTO {
  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  @ApiProperty({ description: 'First name of the user' })
  name: string;

  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  @ApiProperty({ description: 'Last name of the user' })
  lastName: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ description: 'Avatar URL of the user', required: false })
  avatar: string;
}

export class UpdateProfileDTO extends PartialType(CreateProfileDTO) {}
