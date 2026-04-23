import {
    IsString,
    IsEmail,
    IsInt,
    Min,
    Max,
    Length,
    IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
    @ApiPropertyOptional({ example: 'John Doe', description: 'The updated name' })
    @IsOptional()
    @IsString()
    @Length(2, 50, { message: 'Name must be between 2 and 50 characters' })
    name?: string;

    @ApiPropertyOptional({ example: 'john@example.com', description: 'The updated email' })
    @IsOptional()
    @IsEmail({}, { message: 'Please provide a valid email address' })
    email?: string;

    @ApiPropertyOptional({ example: 25, description: 'The updated age' })
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'Age must be an integer' })
    @Min(18, { message: 'Age must be at least 18' })
    @Max(100, { message: 'Age must be at most 100' })
    age?: number;

    @ApiPropertyOptional({ example: '+1234567890', description: 'The updated phone number' })
    @IsOptional()
    @IsString()
    phone?: string;
}