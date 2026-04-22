import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({
    required: true,
    trim: true,
  })
  email: string;

  // 🔥 NEW: case-insensitive unique field
  @Prop({ required: true, unique: true })
  emailLower: string;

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


// 🔥 Soft delete filter (unchanged)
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


// 🔥 PRE-SAVE (single insert/update)
UserSchema.pre('save', function (next) {
  if (this.email) {
    this.emailLower = this.email.toLowerCase();
  }
  next();
});


// 🔥 PRE-INSERT MANY (bulk insert support)
UserSchema.pre('insertMany', function (next, docs) {
  if (Array.isArray(docs)) {
    docs.forEach((doc: any) => {
      if (doc.email) {
        doc.emailLower = doc.email.toLowerCase();
      }
    });
  }
  next();
});


// 🔥 UNIQUE INDEX (case-insensitive)
UserSchema.index({ emailLower: 1 }, { unique: true });