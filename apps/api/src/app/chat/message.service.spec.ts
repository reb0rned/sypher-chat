import { Message, MessageStatus, NewMessage } from '@chat/shared-types';
import { MessageService } from './message.service';

describe('Message service', () => {
  let messageService;
  let mockMessageModel;
  let mockChatModel;
  let logger;

  beforeEach(() => {
    mockMessageModel = jest.fn().mockImplementation(() => ({
      save: jest.fn().mockResolvedValue({
        id: 'm1',
        chatId: '2',
        senderId: '1',
        content: 'hello',
        timestamp: 123456,
        status: MessageStatus.SENT
      }),
    }));

    mockChatModel = {
      updateOne: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue({}) }),
    };

    logger = {
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      setContext: jest.fn(),
    };

    messageService = new MessageService(mockMessageModel, mockChatModel, logger);
  });

  it('should update chatModel', async () => {
    const newMessage: NewMessage = {chatId: '2', senderId: '1', content: 'hello' };
    const result = await messageService.createMessage(newMessage)

    expect(mockChatModel.updateOne).toHaveBeenCalledWith(
      {_id: newMessage.chatId},
      expect.objectContaining({
        lastMessage: newMessage.content,
        lastMessageDate: expect.any(Date),
        updatedAt: expect.any(Date),
      })
    )

    expect(result).toEqual(
      expect.objectContaining({
        chatId: newMessage.chatId,
        senderId: newMessage.senderId,
        content: newMessage.content,
        status: MessageStatus.SENT
      })
    )
  })
})