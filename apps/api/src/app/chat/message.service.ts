import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Message, MessageDocument } from './schemas/message.schema';
import { Chat, ChatDocument } from './schemas/chat.schema';
import { NewMessage, MessageStatus, ChatMessagesResponse, MessageType } from '@chat/shared-types';
import { getFileType } from '../../utils/getFileType';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class MessageService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    @InjectModel(Chat.name) private chatModel: Model<ChatDocument>,
    private readonly logger: PinoLogger
  ) {
    this.logger.setContext(MessageService.name);
  }

  async createMessage(messageData: NewMessage): Promise<Message> {
    const newMessage = new this.messageModel({
      ...messageData,
      timestamp: Date.now(),
      status: MessageStatus.SENT,
    });

    const savedMessage = await newMessage.save();
    this.logger.info({ messageId: savedMessage.id }, 'Message saved');

    await this.chatModel.updateOne(
      { _id: messageData.chatId },
      {
        lastMessage: messageData.content,
        lastMessageDate: new Date(),
        updatedAt: new Date(),
      }
    ).exec();
    this.logger.info({ chatId: messageData.chatId }, 'Chat updated with last message');

    return {
      id: savedMessage.id,
      chatId: savedMessage.chatId,
      senderId: savedMessage.senderId,
      content: savedMessage.content,
      timestamp: savedMessage.timestamp,
      status: savedMessage.status,
      replyTo: savedMessage.replyTo,
    } as unknown as Message;
  }

  async getChatMessages(
    chatId: string,
    userId: string,
    offset = 0,
    limit = 50,
  ): Promise<ChatMessagesResponse> {
    const chat = await this.chatModel.findById(chatId).exec();
    if (!chat || !chat.participantIds.includes(userId)) {
      this.logger.warn({ chatId, userId }, 'Access denied');
      throw new Error('Access denied to this chat');
    }

    const totalMessages = await this.messageModel.countDocuments({ chatId }).exec();

    const messages = await this.messageModel
      .find({ chatId })
      .sort({ timestamp: -1 })
      .skip(offset)
      .limit(limit)
      .exec();

    this.logger.info({ chatId, fetched: messages.length }, 'Messages retrieved');

    const transformedMessages = messages.reverse().map(msg => ({
      id: msg.id,
      chatId: msg.chatId,
      senderId: msg.senderId,
      content: msg.content,
      timestamp: msg.timestamp,
      status: msg.status,
      replyTo: msg.replyTo,
      type: (msg.type as MessageType) || 'text',
      fileId: msg.fileId || null,
      fileName: msg.fileName || null
    }));

    return {
      messages: transformedMessages,
      hasMore: offset + limit < totalMessages,
    };
  }

  async createFileMessage(
    chatId: string,
    senderId: string,
    fileMeta: { fileId: string; filename?: string; mimetype?: string; size?: number }
  ): Promise<Message> {
    const filename = fileMeta.filename || 'File';

    let type: MessageType = getFileType(fileMeta)

    const newMessage = new this.messageModel({
      chatId,
      senderId,
      content: filename,
      fileId: fileMeta.fileId,
      fileName: filename,
      mimeType: fileMeta.mimetype || 'application/octet-stream',
      size: fileMeta.size || 0,
      timestamp: Date.now(),
      status: MessageStatus.SENT,
      type,
    });

    const savedMessage = await newMessage.save();
    this.logger.info({ messageId: savedMessage.id }, 'File message saved');

    await this.chatModel.updateOne(
      { _id: chatId },
      {
        lastMessage: `${filename}`,
        lastMessageDate: new Date(),
        updatedAt: new Date(),
      }
    ).exec();

    this.logger.info({ chatId }, 'Chat updated with last file message');

    return {
      id: savedMessage.id,
      chatId: savedMessage.chatId,
      senderId: savedMessage.senderId,
      content: savedMessage.content,
      fileId: savedMessage.fileId,
      filename: savedMessage.fileName,
      mimetype: savedMessage.mimeType,
      size: savedMessage.size,
      timestamp: savedMessage.timestamp,
      status: savedMessage.status,
      replyTo: savedMessage.replyTo,
      edited: savedMessage.edited,
      editedAt: savedMessage.editedAt,
      type: savedMessage.type,
    } as Message;
    }
}
