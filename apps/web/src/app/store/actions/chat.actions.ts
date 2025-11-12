import { ChatListItem, GlobalSearchResult, Message, User } from '@chat/shared-types';
const ACTION_SCOPE = '[Chat]';

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace ChatActions {
  export class LoadChatList {
    static readonly type = `${ACTION_SCOPE} Load Chat List`;
  }

  export class LoadChatMessages {
    static readonly type = `${ACTION_SCOPE} Load Chat Messages`;
    constructor(public chatId: string, public offset = 0) {}
  }

  export class LoadMoreMessages {
    static readonly type = `${ACTION_SCOPE} Load More Messages`;
    constructor(public chatId: string) {}
  }

  export class LoadChats {
    static readonly type = `${ACTION_SCOPE} Load Chats`;
  }

  export class LoadChatsSuccess {
    static readonly type = `${ACTION_SCOPE} Load Chats Success`;
    constructor(public chatList: ChatListItem[]) {}
  }

  export class LoadChatsFailure {
    static readonly type = `${ACTION_SCOPE} Load Chats Failure`;
    constructor(public error: string) {}
  }

  export class LoadMessages {
    static readonly type = `${ACTION_SCOPE} Load Messages`;
    constructor(public chatId: string) {}
  }

  export class LoadMessagesSuccess {
    static readonly type = `${ACTION_SCOPE} Load Messages Success`;
    constructor(public chatId: string, public messages: { items: Message[]; }) {}
  }

  export class LoadMessagesFailure {
    static readonly type = `${ACTION_SCOPE} Load Messages Failure`;
    constructor(public error: string) {}
  }

  export class SendMessage {
    static readonly type = `${ACTION_SCOPE} Send Message`;
    constructor(
      public chatId: string,
      public content: string,
    ) {}
  }

  export class SendMessageSuccess {
    static readonly type = `${ACTION_SCOPE} Send Message Success`;
    constructor(public message: Message) {}
  }

  export class SendMessageFailure {
    static readonly type = `${ACTION_SCOPE} Send Message Failure`;
    constructor(public error: string) {}
  }

  export class JoinAllChats {
    static readonly type = `${ACTION_SCOPE} Join All Chats`;
  }

  export class JoinChat {
    static readonly type = `${ACTION_SCOPE} Join Chat`;
    constructor(public chatId: string) {}
  }

  export class CreateGroupChat {
    static readonly type = `${ACTION_SCOPE} Create Group Chat`;
    constructor(
      public name: string,
      public participantsUsernames: string[],
    ) {}
  }

  export class CreateGroupChatSuccess {
    static readonly type = `${ACTION_SCOPE} Create Group Chat Success`;
    constructor(public chatItem: ChatListItem) {}
  }

  export class CreateGroupChatFailure {
    static readonly type = `${ACTION_SCOPE} Create Group Chat Failure`;
    constructor(public error: string) {}
  }

  export class CreateChat {
    static readonly type = `${ACTION_SCOPE} Create Chat`;
    constructor(
      public username: string,
    ) {}
  }

  export class CreateChatSuccess {
    static readonly type = `${ACTION_SCOPE} Create Chat Success`;
    constructor(public chatItem: ChatListItem) {}
  }

  export class CreateChatFailure {
    static readonly type = `${ACTION_SCOPE} Create Chat Failure`;
    constructor(public error: string) {}
  }

  export class SelectChat {
    static readonly type = `${ACTION_SCOPE} Select Chat`;
    constructor(public chatId: string | null) {}
  }

  export class ReceiveMessage {
    static readonly type = `${ACTION_SCOPE} Receive Message`;
    constructor(public message: Message) {}
  }

  export class LoadChatParticipants {
    static readonly type = `${ACTION_SCOPE} Load Chat Participants`;
    constructor(public chatId: string) {}
  }

  export class LoadChatParticipantsSuccess {
    static readonly type = `${ACTION_SCOPE} Load Chat Participants Success`;
    constructor(public chatId: string, public participants: User[]) {}
  }

  export class LoadChatParticipantsFailure {
    static readonly type = `${ACTION_SCOPE} Load Chat Participants Failure`;
    constructor(public error: string) {}
  }

  export class UpdateChat {
    static readonly type = `${ACTION_SCOPE} Update Chat`;
    constructor(public chatData: Partial<ChatListItem>) {}
  }

  export class UpdateUserStatus {
    static readonly type = `${ACTION_SCOPE} Update User Status`;
    constructor(public userId: string, public isOnline: boolean) {}
  }

  export class UpdateUnreadCount {
    static readonly type = `${ACTION_SCOPE} Update Unread Count`;
    constructor(public chatId: string, public count: number) {}
  }

  export class AddTypingUser {
    static readonly type = `${ACTION_SCOPE} Add Typing User`;
    constructor(public chatId: string, public userId: string) {}
  }

  export class RemoveTypingUser {
    static readonly type = `${ACTION_SCOPE} Remove Typing User`;
    constructor(public chatId: string, public userId: string) {}
  }

  export class MarkMessagesAsRead {
    static readonly type = `${ACTION_SCOPE} Mark Messages As Read`;
    constructor(public chatId: string) {}
  }

  export class ClearChatError {
    static readonly type = `${ACTION_SCOPE} Clear Chat Error`;
  }


  export class SetSearchTerm {
    static readonly type = `${ACTION_SCOPE} Set Search Term`;
    constructor(public term: string) {}
  }

  export class Search {
    static readonly type = `${ACTION_SCOPE} Search`;
    constructor(public term: string) {}
  }

    export class SearchSuccess {
    static readonly type = `${ACTION_SCOPE} Search Success`;
    constructor(public results: GlobalSearchResult) {}
    }

  export class SearchFailure {
    static readonly type = `${ACTION_SCOPE} Search Failure`;
    constructor(public error: string) {}
  }

  export class ClearSearch {
    static readonly type = `${ACTION_SCOPE} Clear Search`;
  }
  
  export class TypingStart {
    static readonly type = `${ACTION_SCOPE} Typing Start`;
    constructor(public chatId: string, public userId: string) {}
  }

  export class TypingStop {
    static readonly type = `${ACTION_SCOPE} Typing Stop`;
    constructor(public chatId: string, public userId: string) {}
  }

  export class TypingReceived {
    static readonly type = `${ACTION_SCOPE} Typing Received`;
    constructor(public chatId: string, public userId: string) {}
  }

  export class StopTypingReceived {
    static readonly type = `${ACTION_SCOPE} Stop Typing Received`;
    constructor(public chatId: string, public userId: string) {}
  }

  export class SendFile {
    static readonly type = `${ACTION_SCOPE} Send File`;
    constructor(public chatId: string, public file: File) {}
  }
  export class SendFileSuccess {
    static readonly type = `${ACTION_SCOPE} Send File Success`;
    constructor(public message: Message) {}
  }
  export class SendFileFailure {
    static readonly type = `${ACTION_SCOPE} Send File Failure`;
    constructor(public error: string) {}
  }

  export class UpdateChatAvatar {
  static readonly type = `${ACTION_SCOPE} Update Chat Avatar`;
  constructor(public chatId: string, public avatarUrl: string) {}
  }

  export class ChatCreated {
    static readonly type = `${ACTION_SCOPE} Chat Created`
    constructor(public chat: ChatListItem) {}
  }

  export class LeaveGroupChat {
    static readonly type = `${ACTION_SCOPE} Leave Group Chat`
    constructor(
      public chatGroupId: string,
      public userId: string
    ) {}
  }

  export class UserLeft {
    static readonly type = `${ACTION_SCOPE} User Left`
    constructor(public chatId: string, public userId?: string) {}
  }
}