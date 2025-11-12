import { ChatListItem, GlobalSearchResult, Message, User } from '@chat/shared-types';

export interface ChatStateModel {
  chatList: ChatListItem[];
  chatParticipants: { [chatId: string]: { items: User[]; isLoading: boolean; } };
  selectedChatId: string | null;
  messages: { [chatId: string]: { items: Message[]; isLoading: boolean; } };
  unreadCounts: { [chatId: string]: number };
  lastSeenMessages: { [chatId: string]: string };
  isLoadingChatsList: boolean;
  error: string | null;
  typingUsers: { [chatId: string]: string[] };
  searchTerm: string;
  searchResults: GlobalSearchResult | null;
  isSearching: boolean;
}

