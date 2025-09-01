import { IsString, IsOptional, IsEnum, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../entities/task.entity';

export class CreateTaskDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  @ApiProperty({ 
    description: 'The title of the task',
    minLength: 3,
    maxLength: 100,
    example: 'Complete NestJS project'
  })
  title: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ 
    description: 'The description of the task',
    required: false,
    example: 'Finish the NestJS to-do list API with all required features'
  })
  description?: string;
}
