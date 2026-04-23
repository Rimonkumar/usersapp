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

  @Prop({ default: null })
  phone: string;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ default: null })
  deletedAt: Date;

  @Prop({ default: null })
  deletedBy: string;

  @Prop({ default: null })
  deleteReason: string;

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
UserSchema.pre('save', function () {
  if (this.email) {
    (this as any).emailLower = this.email.toLowerCase();
  }
});


// 🔥 PRE-INSERT MANY (bulk insert support)
UserSchema.pre('insertMany', function (docs) {
  if (Array.isArray(docs)) {
    docs.forEach((doc: any) => {
      if (doc.email) {
        doc.emailLower = doc.email.toLowerCase();
      }
    });
  }
});


// 🔥 PRE-UPDATE (findOneAndUpdate)
UserSchema.pre('findOneAndUpdate', function () {
  const update = this.getUpdate() as any;
  if (update.email) {
    update.emailLower = update.email.toLowerCase();
  } else if (update.$set && update.$set.email) {
    update.$set.emailLower = update.$set.email.toLowerCase();
  }
});


// 🔥 UNIQUE INDEX (case-insensitive)
UserSchema.index({ emailLower: 1 }, { unique: true });

// 🔎 TEXT INDEX (for search with score)
UserSchema.index(
  { name: 'text', email: 'text' },
  { 
    weights: { name: 3, email: 1 },
    name: 'name_email_text' 
  },
);