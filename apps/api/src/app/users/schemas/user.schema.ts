import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;
export type UserRole = 'user' | 'moderator' | 'admin';

export interface IUser {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  username?: string;
  avatar?: string;
  isOnline?: boolean;
  lastSeen?: Date;
}

@Schema({ 
  collection: 'users',
  toJSON: { virtuals: true, transform: (doc, ret) => { delete ret._id; delete ret.__v; return ret; } },
  toObject: { virtuals: true }
})
export class User {
  @Prop({ required: true, unique: true, index: true, trim: true, lowercase: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ type: String, enum: ['user', 'moderator', 'admin'], default: 'user' })
  role: UserRole;

  @Prop()
  username?: string;

  @Prop()
  avatar?: string;

  @Prop({ default: false })
  isOnline: boolean;

  @Prop()
  lastSeen?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.virtual('id').get(function() {
  return this._id.toString();
});