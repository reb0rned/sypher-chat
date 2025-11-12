import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { User } from './user.schema';

export type RefreshTokenDocument = HydratedDocument<RefreshToken>;

@Schema({ timestamps: { createdAt: true, updatedAt: false }, collection: 'refresh_tokens' })
export class RefreshToken {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, index: true, required: true })
  user: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, index: true })
  tokenHash: string;

  @Prop() deviceId?: string;
  @Prop() userAgent?: string;

  @Prop({ type: Date }) revokedAt?: Date;
  @Prop({ type: Date }) replacedAt?: Date;
}

export const RefreshTokenSchema = SchemaFactory.createForClass(RefreshToken);

RefreshTokenSchema.index({ user: 1, tokenHash: 1 }, { unique: true });
RefreshTokenSchema.index({ user: 1, revokedAt: 1, replacedAt: 1 });