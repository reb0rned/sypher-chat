import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ChatType } from '@chat/shared-types';

export type ChatDocument = Chat & Document;

@Schema({ timestamps: true })
export class Chat {
  @Prop({ required: true })
  title: string;

  @Prop({ type: String, enum: ChatType, required: true })
  type: ChatType;

  @Prop({ default: '' })
  avatarUrl: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], required: true })
  participantIds: string[];

  @Prop()
  lastMessage?: string;

  @Prop()
  lastMessageDate?: Date;

  @Prop({ default: Date.now })
  createdAt: Date;

  @Prop({ default: Date.now })
  updatedAt: Date;
}

export const ChatSchema = SchemaFactory.createForClass(Chat);
