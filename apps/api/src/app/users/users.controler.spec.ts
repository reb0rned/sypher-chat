import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: {
            findById: jest.fn(),
            update: jest.fn(),
            create: jest.fn(),
            uploadAvatar: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  it('should call users.findById with correct id', async () => {
    (service.findById as jest.Mock).mockResolvedValue({ id: '123', username: 'Alex' });
    const result = await controller.getById('123');
    expect(service.findById).toHaveBeenCalledWith('123');
    expect(result).toEqual({ id: '123', username: 'Alex' });
  });

  it('should call users.update with correct arguments', async () => {
    (service.update as jest.Mock).mockResolvedValue({ id: '1', username: 'Updated' });
    const dto = { username: 'Updated' };
    const result = await controller.update('1', dto);
    expect(service.update).toHaveBeenCalledWith('1', dto);
    expect(result).toEqual({ id: '1', username: 'Updated' });
  });

  it('should call users.create', async () => {
    const dto = { email: 'test@gmail.com', username: 'Alex', password: '123' };
    (service.create as jest.Mock).mockResolvedValue({ id: '1', ...dto });
    const result = await controller.create(dto);
    expect(service.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual({ id: '1', ...dto });
  });

  it('should call users.uploadAvatar with user id from req', async () => {
    const req = { user: { id: '42' } };
    const body = { avatarUrl: 'https://cdn/avatar.png' };
    (service.uploadAvatar as jest.Mock).mockResolvedValue({ id: '42', avatarUrl: body.avatarUrl });
    const result = await controller.uploadAvatar(req, body);
    expect(service.uploadAvatar).toHaveBeenCalledWith('42', body.avatarUrl);
    expect(result).toEqual({ id: '42', avatarUrl: body.avatarUrl });
  });
});
