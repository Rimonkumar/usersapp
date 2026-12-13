import { Injectable, HttpException, HttpStatus, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { GetUsersDto } from './dto/get-users.dto';
import { CursorPaginationDto } from './dto/cursor-pagination.dto';
import { SoftDeleteDto } from './dto/soft-delete.dto';
import { paginate } from '../common/utils/paginate.util';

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
      // Mongo duplicate key error code = 11000 sfdsd
      //sdadafsdag  bghghgy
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

  async bulkUpsert(users: CreateUserDto[]) {
    if (!users || users.length === 0) return { matched: 0, modified: 0, upserted: 0, errors: [] };

    // 🧹 Normalize and De-duplicate input by emailLower
    const uniqueUsersMap = new Map();
    users.forEach(user => {
      const emailLower = user.email.toLowerCase();
      uniqueUsersMap.set(emailLower, { ...user, emailLower });
    });

    const operations = Array.from(uniqueUsersMap.values()).map(user => ({
      updateOne: {
        filter: { emailLower: user.emailLower },
        update: {
          $set: {
            name: user.name,
            email: user.email,
            age: user.age,
            phone: user.phone || null,
          },
          $setOnInsert: {
            isDeleted: false,
            createdAt: new Date(),
          },
        },
        upsert: true,
      },
    }));

    const result = await this.userModel.bulkWrite(operations);

    return {
      matched: result.matchedCount,
      modified: result.modifiedCount,
      upserted: result.upsertedCount,
      errors: [],
    };
  }

  async findAll(filters: GetUsersDto) {
    const {
      search,
      minAge,
      maxAge,
      ageIn,
      ageNin,
      nameRegex,
      hasPhone,
      fields,
      isDeleted,
      includeDeleted,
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

    // 🎂 age filters
    if (minAge || maxAge || ageIn || ageNin) {
      query.age = {};
      if (minAge) query.age.$gte = Number(minAge);
      if (maxAge) query.age.$lte = Number(maxAge);
      if (ageIn) query.age.$in = ageIn;
      if (ageNin) query.age.$nin = ageNin;
    }

    // 📛 nameRegex
    if (nameRegex) {
      query.name = { $regex: nameRegex, $options: 'i' };
    }

    // 📱 hasPhone
    if (hasPhone !== undefined) {
      query.phone = { $exists: hasPhone === 'true' };
    }

    // 🗑️ isDeleted logic
    if (includeDeleted === 'true') {
      // Bypass global filter by explicitly asking for both
      query.isDeleted = { $in: [true, false] };
    } else if (isDeleted !== undefined) {
      query.isDeleted = isDeleted === 'true';
    }
    // Note: If none provided, the schema hook handles isDeleted: false

    // 📊 pagination
    const pageNum = Number(page);
    const pageSizeNum = Number(pageSize);
    const skip = (pageNum - 1) * pageSizeNum;

    // 🔢 sorting
    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // 🎭 Projection (Fields)
    let projection: any = '-__v -isDeleted -deletedAt'; // Default
    const whitelist = ['name', 'email', 'age', 'phone', 'createdAt', 'updatedAt'];

    if (fields) {
      if (fields === 'basic') {
        projection = 'name email age';
      } else if (fields === 'admin') {
        projection = 'name email age phone isDeleted deletedAt createdAt updatedAt';
      } else {
        // Custom fields: comma separated
        const requestedFields = fields.split(',').map((f) => f.trim());
        const invalidFields = requestedFields.filter((f) => !whitelist.includes(f));

        if (invalidFields.length > 0) {
          throw new BadRequestException(`Invalid fields requested: ${invalidFields.join(', ')}. Allowed: ${whitelist.join(', ')}`);
        }
        projection = requestedFields.join(' ');
      }
    }

    // 📥 data (using reusable paginate utility)
    const result = await paginate<User>(this.userModel, query, projection, {
      page: pageNum,
      pageSize: pageSizeNum,
      sort,
    });

    return {
      success: true,
      ...result,
    };
  }

  async findAllCursor(dto: CursorPaginationDto) {
    const { after, limit = 20 } = dto;
    const query: any = { isDeleted: false };

    // ⏩ Forward pagination using _id
    if (after) {
      query._id = { $gt: after };
    }

    // Fetch limit + 1 to check for next page existence
    const items = await this.userModel
      .find(query)
      .sort({ _id: 1 }) // Sort by _id ascending
      .limit(limit + 1)
      .lean();

    const hasNextPage = items.length > limit;
    const paginatedItems = hasNextPage ? items.slice(0, limit) : items;
    const lastItem = paginatedItems[paginatedItems.length - 1];
    const endCursor = lastItem ? (lastItem as any)._id.toString() : null;

    return {
      items: paginatedItems,
      pageInfo: {
        endCursor,
        hasNextPage,
      },
    };
  }

  async searchUsers(q: string) {
    if (!q) {
      throw new BadRequestException('Search query (q) is required');
    }

    // 🔎 Search using $text and project 'textScore'
    const items = await this.userModel
      .find(
        { $text: { $search: q }, isDeleted: false },
        { score: { $meta: 'textScore' } },
      )
      .sort({ score: { $meta: 'textScore' } } as any) // Sort by relevance
      .lean();

    return {
      count: items.length,
      items,
    };
  }

  async getStats() {
    const stats = await this.userModel.aggregate([
      { $match: { isDeleted: false } },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                avgAge: { $avg: '$age' },
                minAge: { $min: '$age' },
                maxAge: { $max: '$age' },
              },
            },
          ],
          byAgeRange: [
            {
              $bucket: {
                groupBy: '$age',
                boundaries: [0, 18, 25, 35, 50, 120],
                default: 'Others',
                output: { count: { $sum: 1 } },
              },
            },
          ],
          byCreatedMonth: [
            {
              $group: {
                _id: {
                  $dateToString: { format: '%Y-%m', date: '$createdAt' },
                },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
        },
      },
    ]);

    const result = stats[0];

    return {
      summary: result.summary[0] || { total: 0, avgAge: 0, minAge: 0, maxAge: 0 },
      byAgeRange: result.byAgeRange,
      byCreatedMonth: result.byCreatedMonth,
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

  async softDelete(id: string, dto: SoftDeleteDto): Promise<User> {
    const user = await this.userModel.findByIdAndUpdate(
      id,
      {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy: dto.deletedBy,
        deleteReason: dto.deleteReason,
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
        deletedBy: null,
        deleteReason: null,
      },
      { new: true },
    );

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return user;
  }
}