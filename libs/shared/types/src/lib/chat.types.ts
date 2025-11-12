import { User } from "./user.types";

export type ID = string;

export enum MessageStatus {
  SENDING = 'sending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed'
}

export enum ChatType {
  DIRECT = 'direct',
  GROUP = 'group'
}

export interface Chat {
  id: ID;
  title: string;
  type: ChatType;
  avatarUrl: string;
  participantIds: ID[];
  createdAt: Date;
  updatedAt: Date;
}

export interface NewChat {
  username: string;
}

export interface ChatListItem {
  id: string;
  title: string;
  type: ChatType;
  avatarUrl: string;
  lastMessage?: string;
  lastMessageDate?: number;
  unreadCount: number;
  isOnline: boolean;
}

export interface NewMessage {
  chatId: ID;
  senderId: ID;
  content: string;
  replyTo?: ID; // will be implemented later
}

export type MessageType = 'text' | 'file' | 'image' | 'video';

export interface Message extends NewMessage {
  id: ID;
  timestamp: number;
  status: MessageStatus;
  edited?: boolean;
  editedAt?: number;

  type?: MessageType;
  fileId?: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
}

export interface UserFromSearch {
  id: string;
  username: string;
  avatar: string;
}

export interface GlobalSearchResult {
  users: UserFromSearch[];
  groups: Chat[];
}