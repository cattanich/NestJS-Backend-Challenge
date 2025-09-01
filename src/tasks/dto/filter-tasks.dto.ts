import { IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../entities/task.entity';

export class FilterTasksDto {
  @IsEnum(TaskStatus)
  @IsOptional()
  @ApiProperty({ 
    description: 'Filter tasks by status',
    enum: TaskStatus,
    required: false,
    example: TaskStatus.PENDING
  })
  status?: TaskStatus;
}
