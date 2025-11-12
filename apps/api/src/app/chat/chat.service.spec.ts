import { Chat, ChatType, User } from '@chat/shared-types';
import { ChatService } from './chat.service';

describe('Chat service', () => {
  let chatService;
  let mockChatModel;
  let mockUserModel;
  let logger;

  beforeEach(() => {
    mockChatModel = {
      findOne: jest.fn(),
      create: jest.fn(),
      find: jest.fn()
    };
    mockUserModel = {
      findOne: jest.fn(),
    };
    
    logger = {
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      setContext: jest.fn(),
    };

    chatService = new ChatService(mockChatModel, mockUserModel, logger);
  })

  it('should throw if username is missing', async () => {
    await expect(chatService.createChat('123', '')).rejects.toThrow('Username is required')
  })

  it('should create chat', async () => {
    const user: User = {
      id: 'u2',
      username: 'testUser',
      email: 'test@gmail.com',
      avatar: 'link'
    };

    const existingChat: Chat = {
      id: 'chat1',
      avatarUrl: 'link',
      type: ChatType.DIRECT,
      participantIds: [
        { id: 'u1', username: 'currentUser', email: 'current@gmail.com', avatar: 'link1' },
        user
      ] as any,
      title: 'testUser',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    mockUserModel.findOne = jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(user),
    });

    mockChatModel.findOne = jest.fn().mockReturnValue({
      populate: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(existingChat),
    });

    const result = await chatService.createChat('u1', 'testUser');

    expect(result.title).toBe('testUser');
    expect(mockUserModel.findOne).toHaveBeenCalledWith({ username: 'testUser' });
    expect(mockChatModel.findOne).toHaveBeenCalled();
  });
})    