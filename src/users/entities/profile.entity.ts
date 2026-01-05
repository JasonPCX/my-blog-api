import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({
  name: 'profiles',
})
export class Profile {
  @ApiProperty({
    description: 'The identifier of the profile',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'The first name of the profile',
  })
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({
    description: 'The last name of the profile',
  })
  @Column({ type: 'varchar', length: 255, name: 'last_name' })
  lastName: string;

  @ApiProperty({
    description: 'The avatar of the profile',
  })
  @Column({ type: 'varchar', length: 255, nullable: true })
  avatar: string;

  @ApiProperty({
    description: 'The creation date of the profile',
  })
  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'The last update date of the profile',
  })
  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}
