import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email: string;

  @Prop({ required: true, min: 18 })
  age: number;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ default: null })
  deletedAt: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.pre('find', function () {
  const filter = this.getFilter();

  if (filter.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

UserSchema.pre('findOne', function () {
  const filter = this.getFilter();

  if (filter.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});