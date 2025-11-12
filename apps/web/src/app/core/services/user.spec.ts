import { TestBed } from '@angular/core/testing';
import { UserService } from './user';
import { SocketService } from './socket';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { User, WSEventType } from '@chat/shared-types';

describe('UserService', () => {
  let service: UserService;
  let mockSocketService: Partial<SocketService>;
  let mockHttpClient: Partial<HttpClient>;

  beforeEach(() => {
    mockSocketService = {
      emit: jest.fn(),
    };

    mockHttpClient = {
      post: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        UserService,
        { provide: SocketService, useValue: mockSocketService },
        { provide: HttpClient, useValue: mockHttpClient },
      ],
    });

    service = TestBed.inject(UserService);
  });

  it('should emit USER_CURRENT with socket', (done) => {
    const mockUser: User = { id: '1', username: 'John', email: 'email@gmail.com', avatar: 'avatar.com' };
    (mockSocketService.emit as jest.Mock).mockReturnValue(of(mockUser));

    service.getCurrentUserFromSocket().subscribe((user) => {
      expect(user).toEqual(mockUser);
      expect(mockSocketService.emit).toHaveBeenCalledWith(WSEventType.USER_CURRENT, null);
      done();
    });
  });

  it('should call HTTP POST to update avatar', (done) => {
    const mockUser: User = { id: '1', username: 'John', email: 'email@gmail.com', avatar: 'url' };
    (mockHttpClient.post as jest.Mock).mockReturnValue(of(mockUser));

    service.updateAvatar('url').subscribe((user) => {
      expect(user).toEqual(mockUser);
      expect(mockHttpClient.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/users/upload-avatar'),
        { avatarUrl: 'url' },
        { withCredentials: true }
      );
      done();
    });
  });

  it('should emit FRIENDS_LIST with socket', (done) => {
    const friends: User[] = [{ id: '2', username: 'Jane', email: 'email@gmail.com', avatar: 'someAvatar.com' } as any];
    (mockSocketService.emit as jest.Mock).mockReturnValue(of(friends));

    service.getFriends().subscribe((res) => {
      expect(res).toEqual(friends);
      expect(mockSocketService.emit).toHaveBeenCalledWith(WSEventType.FRIENDS_LIST, null);
      done();
    });
  });
});
