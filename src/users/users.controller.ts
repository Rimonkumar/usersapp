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
import { MongoIdPipe } from '../common/pipes/mongo-id.pipe';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';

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


  @Get()
  @ApiOperation({ summary: 'Retrieve all users with filters' })
  @ApiResponse({ status: 200, description: 'List of users with pagination metadata.' })

  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'minAge', required: false })
  @ApiQuery({ name: 'maxAge', required: false })
  @ApiQuery({ name: 'isDeleted', required: false })

  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'pageSize', required: false })
  @ApiQuery({ name: 'sortBy', required: false })
  @ApiQuery({ name: 'sortOrder', required: false })

  findAll(
    @Query('search') search?: string,
    @Query('minAge') minAge?: string,
    @Query('maxAge') maxAge?: string,
    @Query('isDeleted') isDeleted?: string,

    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.usersService.findAll({
      search,
      minAge,
      maxAge,
      isDeleted,
      page,
      pageSize,
      sortBy,
      sortOrder,
    });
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
  @ApiOperation({ summary: 'Soft delete a user' })
  @ApiParam({ name: 'id', description: 'The MongoDB ID of the user' })
  @ApiResponse({ status: 200, description: 'User deleted successfully.' })
  delete(@Param('id', MongoIdPipe) id: string) {
    return this.usersService.softDelete(id);
  }

  @Put(':id/restore')
  @ApiOperation({ summary: 'Restore a deleted user' })
  @ApiParam({ name: 'id', description: 'The MongoDB ID of the user' })
  @ApiResponse({ status: 200, description: 'User restored successfully.' })
  restore(@Param('id', MongoIdPipe) id: string) {
    return this.usersService.restore(id);
  }
}