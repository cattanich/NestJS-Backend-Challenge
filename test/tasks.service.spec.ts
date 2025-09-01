import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TasksService } from '../src/tasks/tasks.service';
import { Task, TaskStatus } from '../src/tasks/entities/task.entity';
import { LoggerService } from '../src/logger/logger.service';
import { NotFoundException } from '@nestjs/common';
import { MetricsService } from '../src/metrics/metrics.service';

describe('TasksService', () => {
  let tasksService: TasksService;
  let tasksRepository: Repository<Task>;
  let loggerService: LoggerService;
  let metricsService: MetricsService;

  const mockTasksRepository = () => ({
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    delete: jest.fn(),
    createQueryBuilder: jest.fn(() => ({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn(),
      getCount: jest.fn(),
    })),
  });

  const mockLoggerService = () => ({
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    verbose: jest.fn(),
  });

  const mockMetricsService = () => ({
    setTasksTotal: jest.fn(),
    setTasksByStatusTotal: jest.fn(),
  });

  const mockUser = { 
    id: 1, 
    username: 'testuser', 
    email: 'test@example.com', 
    password: 'password',
    createdAt: new Date(),
    updatedAt: new Date(),
    tasks: []
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: getRepositoryToken(Task), useFactory: mockTasksRepository },
        { provide: LoggerService, useFactory: mockLoggerService },
        { provide: MetricsService, useFactory: mockMetricsService },
      ],
    }).compile();

    tasksService = module.get<TasksService>(TasksService);
    tasksRepository = module.get<Repository<Task>>(getRepositoryToken(Task));
    loggerService = module.get<LoggerService>(LoggerService);
    metricsService = module.get<MetricsService>(MetricsService);
  });

  describe('createTask', () => {
    it('should save a task to the database', async () => {
      const createTaskDto = { title: 'Test task', description: 'Test description' };
      const mockTask = { id: 1, ...createTaskDto, status: TaskStatus.PENDING };
      
      (tasksRepository.create as jest.Mock).mockReturnValue(mockTask);
      (tasksRepository.save as jest.Mock).mockResolvedValue(mockTask);
      
      const result = await tasksService.createTask(createTaskDto, mockUser);
      
      expect(tasksRepository.create).toHaveBeenCalledWith({
        ...createTaskDto,
        user: mockUser,
      });
      expect(tasksRepository.save).toHaveBeenCalledWith(mockTask);
      expect(result).toEqual(mockTask);
      expect(loggerService.log).toHaveBeenCalled();
    });
  });

  describe('getTaskById', () => {
    it('should retrieve a task by id', async () => {
      const mockTask = { id: 1, title: 'Test task', status: TaskStatus.PENDING };
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(mockTask);
      
      const result = await tasksService.getTaskById(1, mockUser);
      
      expect(tasksRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, user: { id: mockUser.id } },
      });
      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException if task is not found', async () => {
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(null);
      
      await expect(tasksService.getTaskById(1, mockUser)).rejects.toThrow(NotFoundException);
      expect(loggerService.error).toHaveBeenCalled();
    });
  });

  describe('deleteTask', () => {
    it('should delete a task successfully', async () => {
      (tasksRepository.delete as jest.Mock).mockResolvedValue({ affected: 1 });
      
      await tasksService.deleteTask(1, mockUser);
      
      expect(tasksRepository.delete).toHaveBeenCalledWith({ id: 1, user: { id: mockUser.id } });
      expect(loggerService.log).toHaveBeenCalled();
    });

    it('should throw NotFoundException if task to delete is not found', async () => {
      (tasksRepository.delete as jest.Mock).mockResolvedValue({ affected: 0 });
      
      await expect(tasksService.deleteTask(1, mockUser)).rejects.toThrow(NotFoundException);
      expect(loggerService.error).toHaveBeenCalled();
    });
  });

  describe('updateTask', () => {
    it('should update and return a task', async () => {
      const mockTask = { 
        id: 1, 
        title: 'Old title', 
        description: 'Old description', 
        status: TaskStatus.PENDING 
      };
      const updateTaskDto = { 
        title: 'New title', 
        description: 'New description', 
        status: TaskStatus.COMPLETED 
      };
      const updatedTask = { 
        ...mockTask, 
        ...updateTaskDto 
      };
      
      (tasksRepository.findOne as jest.Mock).mockResolvedValue(mockTask);
      (tasksRepository.save as jest.Mock).mockResolvedValue(updatedTask);
      
      const result = await tasksService.updateTask(1, updateTaskDto, mockUser);
      
      expect(tasksRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, user: { id: mockUser.id } },
      });
      expect(tasksRepository.save).toHaveBeenCalledWith(updatedTask);
      expect(result).toEqual(updatedTask);
      expect(loggerService.log).toHaveBeenCalled();
    });
  });

  describe('getTasks', () => {
    it('should return tasks with filter and pagination', async () => {
      const mockTasks = [
        { id: 1, title: 'Task 1', status: TaskStatus.PENDING },
        { id: 2, title: 'Task 2', status: TaskStatus.COMPLETED },
      ];
      const mockQueryBuilder = tasksRepository.createQueryBuilder();
      
      (mockQueryBuilder.getManyAndCount as jest.Mock).mockResolvedValue([mockTasks, 2]);
      (mockQueryBuilder.getCount as jest.Mock).mockResolvedValueOnce(1).mockResolvedValueOnce(1);
      
      const result = await tasksService.getTasks(
        { status: TaskStatus.PENDING }, 
        mockUser, 
        { page: 1, limit: 10 }
      );
      
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('task.userId = :userId', { userId: mockUser.id });
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('task.status = :status', { status: TaskStatus.PENDING });
      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(0);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(10);
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('task.updatedAt', 'DESC');
      expect(result).toEqual({
        tasks: mockTasks,
        total: 2,
        completed: 1,
        pending: 1,
      });
    });
  });
});
