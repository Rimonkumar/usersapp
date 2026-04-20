import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

/**
 * UsersService handles all business logic for user management.
 * Data is persisted in MongoDB via Mongoose.
 */
@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  /**
   * Create a new user and save it to MongoDB.
   * @param createUserDto - validated user data from request body
   * @returns the saved User document
   */
  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const newUser = new this.userModel(createUserDto);
    return newUser.save();
  }

  /**
   * Retrieve all users from MongoDB.
   * Optionally filter by name (case-insensitive partial match).
   * @param name - optional name filter query
   * @returns array of User documents
   */
  async findAll(name?: string): Promise<User[]> {
    if (name) {
      return this.userModel
        .find({ name: { $regex: name, $options: 'i' } })
        .exec();
    }
    return this.userModel.find().exec();
  }

  /**
   * Find a single user by their MongoDB _id.
   * @param id - the user's MongoDB ObjectId string
   * @returns the matching User document
   * @throws HttpException (404) if user not found
   */
  async findById(id: string): Promise<User> {
    let user: User | null;
    try {
      user = await this.userModel.findById(id).exec();
    } catch {
      // Invalid ObjectId format
      throw new HttpException(
        { success: false, message: `Invalid ID format: ${id}`, data: null },
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!user) {
      throw new HttpException(
        { success: false, message: `User with ID ${id} not found`, data: null },
        HttpStatus.NOT_FOUND,
      );
    }
    return user;
  }
}
