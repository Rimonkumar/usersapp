import { Injectable, HttpException, HttpStatus, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) { }

  async createUser(dto: CreateUserDto): Promise<User> {
    try {
      const user = new this.userModel(dto);
      return await user.save();
    } catch (error: any) {
      // Mongo duplicate key error code = 11000
      if (error.code === 11000) {
        throw new ConflictException('Email already exists');
      }
      throw error;
    }
  }


  async bulkCreate(users: CreateUserDto[]) {
    const inserted: any[] = [];
    const skipped: { email: string; reason: string }[] = [];

    for (const user of users) {
      try {
        const created = await this.userModel.create(user);
        inserted.push(created);
      } catch (error: any) {
        if (error.code === 11000) {
          skipped.push({
            email: user.email,
            reason: 'Duplicate email',
          });
        } else {
          skipped.push({
            email: user.email,
            reason: 'Other error',
          });
        }
      }
    }

    return {
      insertedCount: inserted.length,
      skipped,
    };
  }

  async findAll(filters: any) {
    const {
      search,
      minAge,
      maxAge,
      isDeleted,
      page = 1,
      pageSize = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = filters;

    const query: any = {};

    // 🔍 search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    // 🎂 age filter
    if (minAge || maxAge) {
      query.age = {};
      if (minAge) query.age.$gte = Number(minAge);
      if (maxAge) query.age.$lte = Number(maxAge);
    }

    // 🗑️ isDeleted
    if (isDeleted !== undefined) {
      query.isDeleted = isDeleted === 'true';
    }

    // 📊 pagination
    const pageNum = Number(page);
    const pageSizeNum = Number(pageSize);
    const skip = (pageNum - 1) * pageSizeNum;

    // 🔢 sorting
    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // 📦 total count
    const total = await this.userModel.countDocuments(query);

    // 📥 data (🔥 Lean + Projection added)
    const data = await this.userModel
      .find(query)
      .select('-__v -isDeleted -deletedAt') // hide fields
      .sort(sort)
      .skip(skip)
      .limit(pageSizeNum)
      .lean(); // fast response

    return {
      success: true,
      data,
      meta: {
        total,
        page: pageNum,
        pageSize: pageSizeNum,
        totalPages: Math.ceil(total / pageSizeNum),
      },
    };
  }


  async findById(id: string): Promise<any> {
    const user = await this.userModel
      .findById(id)
      .select('-__v -isDeleted -deletedAt') // hide fields
      .lean(); // fast

    if (!user) {
      throw new HttpException(
        { success: false, message: 'User not found', data: null },
        HttpStatus.NOT_FOUND,
      );
    }

    return user;
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<User> {
    try {
      const user = await this.userModel.findByIdAndUpdate(id, dto, {
        new: true,
      });

      if (!user) throw new NotFoundException('User not found');

      return user;
    } catch (error: any) {
      if (error.code === 11000) {
        throw new ConflictException('Email already exists');
      }
      throw error;
    }
  }

  async softDelete(id: string): Promise<User> {
    const user = await this.userModel.findByIdAndUpdate(
      id,
      {
        isDeleted: true,
        deletedAt: new Date(),
      },
      { new: true },
    );

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return user;
  }

  async restore(id: string): Promise<User> {
    const user = await this.userModel.findByIdAndUpdate(
      id,
      {
        isDeleted: false,
        deletedAt: null,
      },
      { new: true },
    );

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return user;
  }
}