import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import type { ApiResponse } from '../interfaces/api-response.interface';
import type { User } from './schemas/user.schema';

/**
 * UsersController handles all HTTP requests for the /users route.
 * All responses follow the { success, message, data } format.
 */
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * POST /users
   * Create a new user and save to MongoDB.
   */
  @Post()
  async createUser(@Body() createUserDto: CreateUserDto): Promise<ApiResponse<User>> {
    const user = await this.usersService.createUser(createUserDto);
    return {
      success: true,
      message: 'User created successfully',
      data: user,
    };
  }

  /**
   * GET /users
   * Retrieve all users from MongoDB.
   * Supports optional ?name= query for case-insensitive filtering.
   *
   * Example: GET /users?name=Rimon
   */
  @Get()
  async findAll(@Query('name') name?: string): Promise<ApiResponse<User[]>> {
    const users = await this.usersService.findAll(name);
    return {
      success: true,
      message: name
        ? `Users filtered by name: "${name}"`
        : 'All users retrieved successfully',
      data: users,
    };
  }

  /**
   * GET /users/:id
   * Retrieve a single user by their MongoDB ObjectId.
   * Returns 400 for invalid ID format, 404 if not found.
   */
  @Get(':id')
  async findById(@Param('id') id: string): Promise<ApiResponse<User>> {
    const user = await this.usersService.findById(id);
    return {
      success: true,
      message: 'User retrieved successfully',
      data: user,
    };
  }
}
