import { IsString, MinLength, MaxLength, IsEmail, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @IsString()
  @MinLength(4)
  @MaxLength(20)
  @ApiProperty({
    description: 'Username',
    minLength: 4,
    maxLength: 20,
    example: 'johndoe',
  })
  username: string;

  @IsEmail()
  @ApiProperty({
    description: 'Email',
    example: 'john.doe@example.com',
  })
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(32)
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message: 'Password is too weak',
  })
  @ApiProperty({
    description: 'Password',
    minLength: 8,
    maxLength: 32,
    example: 'StrongP@ss123',
  })
  password: string;
}
