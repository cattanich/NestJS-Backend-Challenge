import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { AuthService } from '../src/auth/auth.service';
import { User } from '../src/auth/entities/user.entity';
import { LoggerService } from '../src/logger/logger.service';

jest.mock('bcrypt');

describe('AuthService', () => {
  let authService: AuthService;
  let userRepository: Repository<User>;
  let jwtService: JwtService;
  let loggerService: LoggerService;

  const mockUserRepository = () => ({
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
  });

  const mockJwtService = () => ({
    sign: jest.fn(),
  });

  const mockLoggerService = () => ({
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    verbose: jest.fn(),
  });

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useFactory: mockUserRepository },
        { provide: JwtService, useFactory: mockJwtService },
        { provide: LoggerService, useFactory: mockLoggerService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    jwtService = module.get<JwtService>(JwtService);
    loggerService = module.get<LoggerService>(LoggerService);
  });

  describe('register', () => {
    it('should register a new user and return an access token', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'StrongP@ss123',
      };

      const mockUser = { id: 1, ...createUserDto };
      const mockToken = 'mockAccessToken';

      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
      (userRepository.create as jest.Mock).mockReturnValue(mockUser);
      (userRepository.save as jest.Mock).mockResolvedValue(mockUser);
      (jwtService.sign as jest.Mock).mockReturnValue(mockToken);

      const result = await authService.register(createUserDto);

      expect(bcrypt.genSalt).toHaveBeenCalled();
      expect(bcrypt.hash).toHaveBeenCalledWith(createUserDto.password, 'salt');
      expect(userRepository.create).toHaveBeenCalledWith({
        username: createUserDto.username,
        email: createUserDto.email,
        password: 'hashedPassword',
      });
      expect(userRepository.save).toHaveBeenCalledWith(mockUser);
      expect(jwtService.sign).toHaveBeenCalledWith({ username: createUserDto.username });
      expect(result).toEqual({ accessToken: mockToken });
      expect(loggerService.log).toHaveBeenCalled();
    });

    it('should throw ConflictException when username already exists', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'StrongP@ss123',
      };

      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
      (userRepository.create as jest.Mock).mockReturnValue({});
      (userRepository.save as jest.Mock).mockRejectedValue({ code: 'ER_DUP_ENTRY' });

      await expect(authService.register(createUserDto)).rejects.toThrow(ConflictException);
      expect(loggerService.error).toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should validate user credentials and return an access token', async () => {
      const authCredentialsDto = {
        username: 'testuser',
        password: 'StrongP@ss123',
      };

      const mockUser = {
        id: 1,
        username: 'testuser',
        password: 'hashedPassword',
      };
      
      const mockToken = 'mockAccessToken';

      (userRepository.findOne as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwtService.sign as jest.Mock).mockReturnValue(mockToken);

      const result = await authService.login(authCredentialsDto);

      expect(userRepository.findOne).toHaveBeenCalledWith({ where: { username: authCredentialsDto.username } });
      expect(bcrypt.compare).toHaveBeenCalledWith(authCredentialsDto.password, mockUser.password);
      expect(jwtService.sign).toHaveBeenCalledWith({ username: authCredentialsDto.username });
      expect(result).toEqual({ accessToken: mockToken });
      expect(loggerService.log).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException when user does not exist', async () => {
      const authCredentialsDto = {
        username: 'testuser',
        password: 'StrongP@ss123',
      };

      (userRepository.findOne as jest.Mock).mockResolvedValue(null);

      await expect(authService.login(authCredentialsDto)).rejects.toThrow(UnauthorizedException);
      expect(loggerService.warn).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException when password is incorrect', async () => {
      const authCredentialsDto = {
        username: 'testuser',
        password: 'WrongP@ss123',
      };

      const mockUser = {
        id: 1,
        username: 'testuser',
        password: 'hashedPassword',
      };

      (userRepository.findOne as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(authService.login(authCredentialsDto)).rejects.toThrow(UnauthorizedException);
      expect(loggerService.warn).toHaveBeenCalled();
    });
  });
});
