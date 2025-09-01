import { Injectable, ConflictException, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { LoggerService } from '../logger/logger.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
    private loggerService: LoggerService,
  ) {}

  async register(createUserDto: CreateUserDto): Promise<{ accessToken: string }> {
    const { username, email, password } = createUserDto;

    // Hash the password
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create a new user
    const user = this.usersRepository.create({
      username,
      email,
      password: hashedPassword,
    });

    try {
      // Save the user to the database
      await this.usersRepository.save(user);
      
      // Log successful registration
      this.loggerService.log(`User registered: ${username}`);
      
      // Sign and return a JWT
      const payload: JwtPayload = { username };
      const accessToken = await this.jwtService.sign(payload);
      
      return { accessToken };
    } catch (error) {
      // Handle duplicate username or email
      if (error.code === '23505' || error.code === 'ER_DUP_ENTRY') {
        this.loggerService.error(`Registration failed: Duplicate username or email for ${username}`);
        throw new ConflictException('Username or email already exists');
      } else {
        this.loggerService.error(`Registration failed: ${error.message}`);
        throw new InternalServerErrorException();
      }
    }
  }

  async login(authCredentialsDto: AuthCredentialsDto): Promise<{ accessToken: string }> {
    const { username, password } = authCredentialsDto;
    
    // Find the user by username
    const user = await this.usersRepository.findOne({ where: { username } });
    
    // Validate user and password
    if (user && await bcrypt.compare(password, user.password)) {
      // Sign and return a JWT
      const payload: JwtPayload = { username };
      const accessToken = await this.jwtService.sign(payload);
      
      this.loggerService.log(`User logged in: ${username}`);
      
      return { accessToken };
    } else {
      this.loggerService.warn(`Failed login attempt for username: ${username}`);
      throw new UnauthorizedException('Please check your login credentials');
    }
  }
}
