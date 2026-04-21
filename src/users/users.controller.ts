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

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.usersService.createUser(dto);
  }

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('minAge') minAge?: string,
    @Query('maxAge') maxAge?: string,
    @Query('isDeleted') isDeleted?: string,
  ) {
    return this.usersService.findAll({
      search,
      minAge,
      maxAge,
      isDeleted,
    });
  }


  @Get(':id')
  findOne(@Param('id', MongoIdPipe) id: string) {
    return this.usersService.findById(id);
  }

  @Put(':id')
  update(
    @Param('id', MongoIdPipe) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.updateUser(id, dto);
  }

  @Delete(':id')
  delete(@Param('id', MongoIdPipe) id: string) {
    return this.usersService.softDelete(id);
  }

  @Put(':id/restore')
  restore(@Param('id', MongoIdPipe) id: string) {
    return this.usersService.restore(id);
  }
}