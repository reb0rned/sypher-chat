import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { MessageStatus } from '@chat/shared-types';

export type MessageDocument = Message & Document;

@Schema({ timestamps: true })
export class Message {
  @Prop({ type: Types.ObjectId, ref: 'Chat', required: true })
  chatId: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  senderId: string;

  @Prop({ required: true })
  content: string;

  @Prop({ required: true })
  timestamp: number;

  @Prop({ type: String, enum: MessageStatus, default: MessageStatus.SENT })
  status: MessageStatus;

  @Prop({ type: Types.ObjectId, ref: 'Message' })
  replyTo?: string;

  @Prop({ default: false })
  edited: boolean;

  @Prop()
  editedAt?: Date;

  @Prop({ enum: ['text','file','image','video'], default: 'text' }) 
  type: string;

  @Prop()
  fileId?: string;

  @Prop() 
  fileName?: string;

  @Prop() 
  mimeType?: string;

  @Prop() 
  size?: number;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
