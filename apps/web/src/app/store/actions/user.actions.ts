import { User } from '@chat/shared-types';

const ACTION_SCOPE = '[User]';

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace UserActions {
  export class InitializeUser {
    static readonly type = `${ACTION_SCOPE} Initialize User`;
  }

  export class Logout {
    static readonly type = `${ACTION_SCOPE} Logout`;
  }

  export class LoadUser {
    static readonly type = `${ACTION_SCOPE} Load User`;
  }

  export class LoadUserSuccess {
    static readonly type = `${ACTION_SCOPE} Load User Success`;
    constructor(public user: User | null) {}
  }

  export class LoadUserFailure {
    static readonly type = `${ACTION_SCOPE} Load User Failure`;
    constructor(public error: string) {}
  }

  export class LoadFriends {
    static readonly type = `${ACTION_SCOPE} Load Users`;
  }

  export class LoadFriendsSuccess {
    static readonly type = `${ACTION_SCOPE} Load Users Success`;
    constructor(public users: User[]) {}
  }

  export class LoadFriendsFailure {
    static readonly type = `${ACTION_SCOPE} Load Users Failure`;
    constructor(public error: string) {}
  }

  export class SetCurrentUser {
    static readonly type = `${ACTION_SCOPE} Set Current User`;
    constructor(public user: User) {}
  }

  export class SelectUser {
    static readonly type = `${ACTION_SCOPE} Select User`;
    constructor(public user: User | null) {}
  }

  export class UpdateUserOnlineStatus {
    static readonly type = `${ACTION_SCOPE} Update User Online Status`;
    constructor(public userId: string, public isOnline: boolean, public lastSeen?: Date) {}
  }

  export class ClearUserError {
    static readonly type = `${ACTION_SCOPE} Clear User Error`;
  }

  export class UpdateAvatar {
    static readonly type = `${ACTION_SCOPE} Update Avatar`;
    constructor(public avatarUrl: string) {}
  }
}
