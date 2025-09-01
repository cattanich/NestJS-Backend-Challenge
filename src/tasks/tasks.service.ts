import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTasksDto } from './dto/filter-tasks.dto';
import { User } from '../auth/entities/user.entity';
import { LoggerService } from '../logger/logger.service';
import { MetricsService } from '../metrics/metrics.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    private loggerService: LoggerService,
    private metricsService: MetricsService,
  ) {}

  async createTask(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
    const task = this.tasksRepository.create({
      ...createTaskDto,
      user,
    });
    
    const savedTask = await this.tasksRepository.save(task);
    this.loggerService.log(`Task created: ${savedTask.id}`);
    
    // Update metrics
    this.updateTaskMetrics(user.id);
    
    return savedTask;
  }

  async getTasks(
    filterDto: FilterTasksDto,
    user: User,
    pagination: { page: number; limit: number },
  ): Promise<{ tasks: Task[]; total: number; completed: number; pending: number }> {
    const { status } = filterDto;
    const { page, limit } = pagination;
    
    const skip = (page - 1) * limit;
    
    // Create a query builder
    const queryBuilder = this.tasksRepository.createQueryBuilder('task');
    queryBuilder.where('task.userId = :userId', { userId: user.id });
    
    // Apply filter if provided
    if (status) {
      queryBuilder.andWhere('task.status = :status', { status });
    }
    
    // Add pagination
    queryBuilder.skip(skip).take(limit);
    
    // Order by most recent first
    queryBuilder.orderBy('task.updatedAt', 'DESC');
    
    // Execute the query
    const [tasks, total] = await queryBuilder.getManyAndCount();
    
    // Get counts
    const completedQuery = this.tasksRepository.createQueryBuilder('task')
      .where('task.userId = :userId', { userId: user.id })
      .andWhere('task.status = :status', { status: TaskStatus.COMPLETED });
    
    const pendingQuery = this.tasksRepository.createQueryBuilder('task')
      .where('task.userId = :userId', { userId: user.id })
      .andWhere('task.status = :status', { status: TaskStatus.PENDING });
    
    const completed = await completedQuery.getCount();
    const pending = await pendingQuery.getCount();
    
    // Update metrics
    this.metricsService.setTasksTotal(total);
    this.metricsService.setTasksByStatusTotal(TaskStatus.COMPLETED, completed);
    this.metricsService.setTasksByStatusTotal(TaskStatus.PENDING, pending);
    
    return { tasks, total, completed, pending };
  }

  async getTaskById(id: number, user: User): Promise<Task> {
    const task = await this.tasksRepository.findOne({ 
      where: { 
        id,
        user: { id: user.id }
      } 
    });
    
    if (!task) {
      this.loggerService.error(`Task with ID ${id} not found`);
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    
    return task;
  }

  async updateTask(id: number, updateTaskDto: UpdateTaskDto, user: User): Promise<Task> {
    const task = await this.getTaskById(id, user);
    
    // Update the task properties
    Object.assign(task, updateTaskDto);
    
    const updatedTask = await this.tasksRepository.save(task);
    this.loggerService.log(`Task updated: ${updatedTask.id}`);
    
    // Update metrics
    this.updateTaskMetrics(user.id);
    
    return updatedTask;
  }

  async deleteTask(id: number, user: User): Promise<void> {
    const result = await this.tasksRepository.delete({ id, user: { id: user.id } });
    
    if (result.affected === 0) {
      this.loggerService.error(`Task with ID ${id} not found`);
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    
    this.loggerService.log(`Task deleted: ${id}`);
    
    // Update metrics
    this.updateTaskMetrics(user.id);
  }

  private async updateTaskMetrics(userId: number): Promise<void> {
    // Get counts for metrics
    const totalQuery = this.tasksRepository.createQueryBuilder('task')
      .where('task.userId = :userId', { userId });
    
    const completedQuery = this.tasksRepository.createQueryBuilder('task')
      .where('task.userId = :userId', { userId })
      .andWhere('task.status = :status', { status: TaskStatus.COMPLETED });
    
    const pendingQuery = this.tasksRepository.createQueryBuilder('task')
      .where('task.userId = :userId', { userId })
      .andWhere('task.status = :status', { status: TaskStatus.PENDING });
    
    const [total, completed, pending] = await Promise.all([
      totalQuery.getCount(),
      completedQuery.getCount(),
      pendingQuery.getCount(),
    ]);
    
    // Update metrics
    this.metricsService.setTasksTotal(total);
    this.metricsService.setTasksByStatusTotal(TaskStatus.COMPLETED, completed);
    this.metricsService.setTasksByStatusTotal(TaskStatus.PENDING, pending);
  }
}
