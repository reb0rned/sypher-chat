import {
  ChatListItem,
  ID,
  Message,
  NewChat,
  NewMessage,
} from './chat.types';
import { User } from './user.types';

export interface ChatListRequest {
  userId: string;
}

export interface ChatMessagesRequest {
  chatId: string;
  offset?: number;
  limit?: number;
}

export interface ChatJoinAllResponse {
  success: boolean;
}

export interface ChatJoinRequest {
  userId: ID;
  chatId: ID;
}

export interface ChatJoinResponse {
  success: boolean;
}

export interface ChatLeaveRequest {
  userId: string;
  chatId: string;
}

export interface ChatLeaveResponse {
  success: boolean;
}

export interface ChatMessagesResponse {
  messages: Message[];
  hasMore: boolean;
}

export enum WSEventType {
  CHAT_LIST = 'chat:list',
  CHAT_MESSAGES = 'chat:messages',
  CHAT_PARTICIPANTS = 'chat:participants',
  CHAT_NEW = 'chat:new',
  CHAT_JOIN = 'chat:join',
  CHAT_JOIN_All = 'chat:join:all',
  CHAT_LEAVE = 'chat:leave',
  CHAT_UPDATED = 'chat:updated',
  GROUP_NEW = 'group:new',
  GROUP_ADD_MEMBER = 'group:add-member',
  GROUP_REMOVE_MEMBER = 'group:remove-member',
  MESSAGE_SEND = 'message:send',
  MESSAGE_RECEIVED = 'message:received',
  USER_TYPING = 'user:typing',
  USER_STOP_TYPING = 'user:stop-typing',
  USER_ONLINE = 'user:online',
  USER_OFFLINE = 'user:offline',
  USER_CURRENT = 'user:current',
  FRIENDS_LIST = 'user:list',
}

export interface WSEvents {
  [WSEventType.CHAT_LIST]: {
    request: ChatListRequest;
    response: ChatListItem[];
  };
  [WSEventType.CHAT_NEW]: {
    request: NewChat;
    response: ChatListItem;
  };
  [WSEventType.CHAT_JOIN]: {
    request: ChatJoinRequest;
    response: ChatJoinResponse;
  };
  [WSEventType.CHAT_JOIN_All]: {
    request: null;
    response: ChatJoinAllResponse;
  };
  [WSEventType.CHAT_LEAVE]: {
    request: ChatLeaveRequest;
    response: ChatLeaveResponse;
  };
  [WSEventType.CHAT_MESSAGES]: {
    request: ChatMessagesRequest;
    response: ChatMessagesResponse;
  };
  [WSEventType.CHAT_PARTICIPANTS]: {
    request: { chatId: string };
    response: User[];
  }
  [WSEventType.GROUP_NEW]: {
    request: { name: string; participantUsernames: string[] };
    response: ChatListItem;
  };
  [WSEventType.GROUP_ADD_MEMBER]: {
    request: { chatId: string; username: string };
    response: ChatListItem;
  };
  [WSEventType.GROUP_REMOVE_MEMBER]: {
    request: { chatId: string; userId: string };
    response: ChatListItem;
  };
  [WSEventType.MESSAGE_SEND]: {
    request: NewMessage;
    response: Message;
  };
  [WSEventType.USER_CURRENT]: {
    request: null;
    response: User;
  };
  [WSEventType.MESSAGE_RECEIVED]: {
    request: Message;
    response: Message;
  };
  [WSEventType.CHAT_UPDATED]: {
    request: ChatListItem;
    response: ChatListItem;
  };
  [WSEventType.USER_ONLINE]: {
    request: { userId: string };
    response: { userId: string };
  };
  [WSEventType.USER_OFFLINE]: {
    request: { userId: string };
    response: { userId: string };
  };
  [WSEventType.USER_TYPING]: {
    request: { chatId: string; userId: string };
    response: { userId: string; chatId: string };
  };
  [WSEventType.USER_STOP_TYPING]: {
    request: { chatId: string; userId: string };
    response: { userId: string; chatId: string };
  };
  [WSEventType.FRIENDS_LIST]: {
    request: null;
    response: User[];
  };
}