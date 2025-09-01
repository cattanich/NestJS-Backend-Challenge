import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../auth/entities/user.entity';

export enum TaskStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
}

@Entity()
export class Task {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: 'The unique identifier of the task' })
  id: number;

  @Column()
  @ApiProperty({ description: 'The title of the task' })
  title: string;

  @Column({ type: 'text', nullable: true })
  @ApiProperty({ description: 'The description of the task', required: false })
  description?: string;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.PENDING,
  })
  @ApiProperty({ 
    description: 'The status of the task', 
    enum: TaskStatus,
    default: TaskStatus.PENDING
  })
  status: TaskStatus;

  @CreateDateColumn()
  @ApiProperty({ description: 'The date when the task was created' })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ description: 'The date when the task was last updated' })
  updatedAt: Date;

  @ManyToOne(() => User, user => user.tasks)
  user: User;
}
