import { IsString, IsOptional, IsEnum, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../entities/task.entity';

export class UpdateTaskDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  @IsOptional()
  @ApiProperty({ 
    description: 'The title of the task',
    minLength: 3,
    maxLength: 100,
    required: false,
    example: 'Updated task title'
  })
  title?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ 
    description: 'The description of the task',
    required: false,
    example: 'Updated task description'
  })
  description?: string;

  @IsEnum(TaskStatus)
  @IsOptional()
  @ApiProperty({ 
    description: 'The status of the task',
    enum: TaskStatus,
    required: false,
    example: TaskStatus.COMPLETED
  })
  status?: TaskStatus;
}
