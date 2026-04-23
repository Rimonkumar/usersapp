import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Put,
  Delete,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { SoftDeleteDto } from './dto/soft-delete.dto';
import { MongoIdPipe } from '../common/pipes/mongo-id.pipe';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { GetUsersDto } from './dto/get-users.dto';
import { CursorPaginationDto } from './dto/cursor-pagination.dto';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  // @Get()
  // getHello() {
  //   return {
  //     message: 'API is running 🚀',
  //   };
  // }

  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({ status: 201, description: 'The user has been successfully created.' })
  @ApiResponse({ status: 409, description: 'Email already exists.' })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.createUser(dto);
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Create multiple users at once' })
  @ApiResponse({ status: 201, description: 'Bulk operation completed.' })
  bulkCreate(@Body() body: CreateUserDto[]) {
    return this.usersService.bulkCreate(body);
  }

  @Post('bulk-upsert')
  @ApiOperation({ summary: 'Bulk Upsert users (Update if exists, Insert if not)' })
  @ApiResponse({ status: 201, description: 'Bulk upsert operation completed.' })
  bulkUpsert(@Body() body: CreateUserDto[]) {
    return this.usersService.bulkUpsert(body);
  }


  @Get()
  @ApiOperation({ summary: 'Retrieve all users with filters' })
  @ApiResponse({ status: 200, description: 'List of users with pagination metadata.' })
  findAll(@Query() query: GetUsersDto) {
    return this.usersService.findAll(query);
  }

  @Get('cursor')
  @ApiOperation({ summary: 'Retrieve users with cursor-based pagination' })
  @ApiResponse({ status: 200, description: 'List of users with cursor metadata.' })
  findAllCursor(@Query() query: CursorPaginationDto) {
    return this.usersService.findAllCursor(query);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search users using MongoDB text search with relevance score' })
  @ApiQuery({ name: 'q', description: 'Search query string', required: true })
  @ApiResponse({ status: 200, description: 'List of users sorted by relevance score.' })
  search(@Query('q') q: string) {
    return this.usersService.searchUsers(q);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get user statistics and analytics' })
  @ApiResponse({ status: 200, description: 'Summary, age ranges, and creation trends.' })
  getStats() {
    return this.usersService.getStats();
  }


  @Get(':id')
  @ApiOperation({ summary: 'Get a single user by ID' })
  @ApiParam({ name: 'id', description: 'The MongoDB ID of the user' })
  @ApiResponse({ status: 200, description: 'The user data.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  findOne(@Param('id', MongoIdPipe) id: string) {
    return this.usersService.findById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a user' })
  @ApiParam({ name: 'id', description: 'The MongoDB ID of the user' })
  @ApiResponse({ status: 200, description: 'User updated successfully.' })
  @ApiResponse({ status: 404, description: 'User not found.' })
  update(
    @Param('id', MongoIdPipe) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.updateUser(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a user with audit info' })
  @ApiParam({ name: 'id', description: 'The MongoDB ID of the user' })
  @ApiResponse({ status: 200, description: 'User deleted successfully.' })
  delete(
    @Param('id', MongoIdPipe) id: string,
    @Body() dto: SoftDeleteDto,
  ) {
    return this.usersService.softDelete(id, dto);
  }

  @Put(':id/restore')
  @ApiOperation({ summary: 'Restore a deleted user' })
  @ApiParam({ name: 'id', description: 'The MongoDB ID of the user' })
  @ApiResponse({ status: 200, description: 'User restored successfully.' })
  restore(@Param('id', MongoIdPipe) id: string) {
    return this.usersService.restore(id);
  }
}