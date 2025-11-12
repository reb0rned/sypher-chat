import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Chat, ChatDocument } from './schemas/chat.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { ChatListItem, ChatType } from '@chat/shared-types';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Chat.name) private chatModel: Model<ChatDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(ChatService.name);
  }

  async getUserChats(userId: string): Promise<ChatListItem[]> {
    this.logger.info({ userId }, 'Fetching user chats');
    const chats = await this.chatModel
      .find({ participantIds: userId })
      .populate('participantIds', 'username email avatar isOnline')
      .sort({ updatedAt: -1 })
      .exec();

    const result = chats.map(chat => this.transformToListItem(chat as any, userId));
    this.logger.info({ userId, chatCount: result.length }, 'Fetched user chats');
    return result;
  }

  async joinChat(userId: string, chatId: string): Promise<void> {
    this.logger.info({ userId, chatId }, 'Joining chat');
    const chat = await this.chatModel
      .findById(chatId)
      .populate('participantIds', 'username email avatar isOnline')
      .exec();

    if (!chat) {
      this.logger.warn({ userId, chatId }, 'Chat not found');
      throw new Error('Chat not found');
    }

    if (!chat.participantIds.some((p: any) => p.id === userId)) {
      chat.participantIds.push(userId);
      this.logger.info({ userId, chatId }, 'User joined chat');
      await chat.save();
    }
  }

  async createChat(userId: string, username: string): Promise<ChatListItem> {
    this.logger.info({ userId, username }, 'Creating new chat');

    if (!username) {
      this.logger.warn({ userId }, 'Username not provided');
      throw new Error('Username is required');
    }

    const userByUsername = await this.userModel.findOne({ username });

    if (!userByUsername) {
      this.logger.warn({ userId, username }, 'Target user not found');
      throw new Error('User not found');
    }

    const existingChat = await this.chatModel
      .findOne({
        type: ChatType.DIRECT,
        participantIds: { $all: [userId, userByUsername], $size: 2 }
      })
      .populate('participantIds', 'username email avatar isOnline')
      .exec();

    if (existingChat) {
      return this.transformToListItem(existingChat as any, userId);
    }


    const allParticipants = [userId, userByUsername];
    const chatType = allParticipants.length === 2 ? ChatType.DIRECT : ChatType.GROUP;

    let title: string;
    if (chatType === ChatType.DIRECT) {
      title = username || 'Unknown User';
    } else {
      title = `Group Chat ${allParticipants.length}`;
    }

    const newChat = new this.chatModel({
      title,
      type: chatType,
      participantIds: allParticipants,
      avatarUrl: chatType === ChatType.DIRECT ? '' : 'https://i.pravatar.cc/150?u=group',
    });

    const savedChat = await newChat.save();
    await savedChat.populate('participantIds', 'username email avatar isOnline');

    this.logger.info({ userId, chatId: newChat._id }, 'Chat created successfully');
    return this.transformToListItem(savedChat as any, userId);
  }

  async leaveChat(chatId: string, userId: string): Promise<void> {
    this.logger.info({ userId, chatId }, 'Leaving chat');
    await this.chatModel.updateOne(
      { _id: chatId },
      { $pull: { participantIds: userId } }
    ).exec();
    this.logger.info({ userId, chatId }, 'User left chat');
  }

  async getChatById(chatId: string, userId: string): Promise<ChatListItem> {
    const chat = await this.chatModel
      .findById(chatId)
      .populate('participantIds', 'username email avatar isOnline')
      .exec();

    if (!chat) {
      throw new Error('Chat not found');
    }

    if (!chat.participantIds.some((p: any) => p.id === userId)) {
      throw new Error('Access denied');
    }

    return this.transformToListItem(chat as any, userId);
  }

  async getChatParticipants(chatId: string, userId: string): Promise<any[]> {
    const chat = await this.chatModel
      .findById(chatId)
      .populate('participantIds', 'username email avatar isOnline')
      .exec();

    if (!chat) {
      throw new Error('Chat not found');
    }

    if (!chat.participantIds.some((p: any) => p.id === userId)) {
      throw new Error('Access denied');
    }

    return chat.participantIds.map((p: any) => ({
      id: p.id,
      username: p.username,
      email: p.email,
      avatar: p.avatar || `https://i.pravatar.cc/150?u=${p.id}`,
      isOnline: p.isOnline || false,
      lastSeen: (p as UserDocument & { lastSeen?: Date }).lastSeen?.toISOString(),
    }));
  }

  async createGroupChat(creatorId: string, name: string, participantUsernames: string[]): Promise<ChatListItem> {
    if (!name) {
      throw new Error('Group name is required');
    }

    const participants = await this.userModel.find({ username: { $in: participantUsernames } }).exec();
    const participantIds = participants.map(p => p._id.toString());

    if (!participantIds.includes(creatorId)) {
      participantIds.push(creatorId);
    }

    const newChat = new this.chatModel({
      title: name,
      type: ChatType.GROUP,
      participantIds,
      avatarUrl: 'https://i.pravatar.cc/150?u=group',
    });

    const savedChat = await newChat.save();
    await savedChat.populate('participantIds', 'username email avatar isOnline');

    return this.transformToListItem(savedChat as any, creatorId);
  }

  async addMemberToGroupChat(requesterId: string, chatId: string, username: string): Promise<ChatListItem> {
    const chat = await this.chatModel
      .findById(chatId)
      .populate('participantIds', 'username email avatar isOnline')
      .exec();
    if (!chat) {
      throw new Error('Chat not found');
    }
    if (chat.type !== ChatType.GROUP) {
      throw new Error('Cannot add members to a direct chat');
    }
    if (!chat.participantIds.some((p: any) => p.id === requesterId)) {
      throw new Error('Access denied');
    }
    const userToAdd = await this.userModel.findOne({ username }).exec();
    if (!userToAdd) {
      throw new Error('User not found');
    }
    if (chat.participantIds.some((p: any) => p.id === userToAdd.id)) {
      throw new Error('User is already a member of the chat');
    }
    chat.participantIds.push(userToAdd.id);
    await chat.save();
    await chat.populate('participantIds', 'username email avatar isOnline');

    this.logger.info({ requesterId, chatId, addedUser: username }, 'Member added to group chat');
    return this.transformToListItem(chat as any, requesterId);
  }

  async removeMemberFromGroupChat(requesterId: string, chatId: string): Promise<ChatListItem> {
    const chat = await this.chatModel
      .findById(chatId)
      .populate('participantIds', 'username email avatar isOnline')
      .exec();
    if (!chat) {
      throw new Error('Chat not found');
    }
    if (chat.type !== ChatType.GROUP) {
      throw new Error('Cannot remove members from a direct chat');
    }
    if (!chat.participantIds.some((p: any) => p.id === requesterId)) {
      throw new Error('Access denied');
    }
    if (!chat.participantIds.some((p: any) => p.id === requesterId)) {
      throw new Error('User is not a member of the chat');
    }
    chat.participantIds = chat.participantIds.filter((p: any) => p.id !== requesterId);
    await chat.save();
    await chat.populate('participantIds', 'username email avatar isOnline');

    this.logger.info({ requesterId, chatId, removedUser: requesterId }, 'Member removed from group chat');
    return this.transformToListItem(chat as any, requesterId);
  }

  async getUserById(userId: string) {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: (user as UserDocument & { avatar?: string }).avatar || `https://i.pravatar.cc/150?u=${user.id}`,
      isOnline: (user as UserDocument & { isOnline?: boolean }).isOnline,
      lastSeen: (user as UserDocument & { lastSeen?: Date }).lastSeen?.toISOString(),
    };
  }

  async updateUserOnlineStatus(userId: string, isOnline: boolean): Promise<void> {
    this.logger.info({ userId, isOnline }, 'Updating user online status');
    await this.userModel.updateOne(
      { _id: userId },
      {
        isOnline,
        lastSeen: new Date()
      }
    ).exec();
  }

  async getAllFriends(userId: string) {
    const chats = await this.chatModel
      .find({ participantIds: userId })
      .populate('participantIds', 'username email avatar isOnline')
      .sort({ updatedAt: -1 })
      .exec();

    const friendsSet = new Set<string>();
    chats.forEach(chat => {
      chat.participantIds.forEach((p: any) => {
        if (p.id !== userId) {
          friendsSet.add(p.id);
        }
      });
    });

    const friends = await this.userModel.find({ _id: { $in: Array.from(friendsSet) } }).exec();
    return friends.map(friend => ({
      id: friend.id,
      username: friend.username,
      email: friend.email,
      avatar: (friend as UserDocument & { avatar?: string }).avatar || `https://i.pravatar.cc/150?u=${friend.id}`,
      isOnline: (friend as UserDocument & { isOnline?: boolean }).isOnline,
      lastSeen: (friend as UserDocument & { lastSeen?: Date }).lastSeen?.toISOString(),
    }));
  }

  private transformToListItem(chat: any, currentUserId: string): ChatListItem {
    let title = chat.title;
    let avatarUrl = chat.avatarUrl;
    let isOnline = false;

    if (chat.type === ChatType.DIRECT) {
      const otherUser = chat.participantIds.find((p: any) => p.id !== currentUserId);
      if (otherUser) {
        title = otherUser.username || 'Unknown User';
        avatarUrl = otherUser.avatar || `https://i.pravatar.cc/150?u=${otherUser.id}`;
        isOnline = otherUser.isOnline || false;
      }
    }

    return {
      id: chat.id,
      title,
      type: chat.type,
      avatarUrl,
      lastMessage: chat.lastMessage,
      lastMessageDate: chat.lastMessageDate?.getTime(),
      unreadCount: 0,
      isOnline,
    };
  }

  async searchGroupsByName(name: string, currentUserId: string): Promise<ChatListItem[]> {
    const chats = (await this.getUserChats(currentUserId))
      .filter(chat => chat.title.toLowerCase().includes(name.toLowerCase()) && chat.type === ChatType.GROUP);
    
      return chats;
  }
}
