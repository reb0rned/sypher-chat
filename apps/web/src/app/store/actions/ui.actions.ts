import { InfoSidebarType } from '../models/ui.model';

const ACTION_SCOPE = '[UI]';

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace UIActions {
  export class ToggleSidebar {
    static readonly type = `${ACTION_SCOPE} Toggle Sidebar`;
  }

  export class OpenSidebar {
    static readonly type = `${ACTION_SCOPE} Open Sidebar`;
  }

  export class CloseSidebar {
    static readonly type = `${ACTION_SCOPE} Close Sidebar`;
  }

  export class SetSidebarVisibility {
    static readonly type = `${ACTION_SCOPE} Set Sidebar Visibility`;
    constructor(public isVisible: boolean) {}
  }

  export class OpenInfoSidebar {
    static readonly type = `${ACTION_SCOPE} Open Info Sidebar`;
    constructor(public title: string, public isCurrentUser: boolean, public avatarUrl: string, public type: InfoSidebarType) {}
  }

  export class CloseInfoSidebar {
    static readonly type = `${ACTION_SCOPE} Close Info Sidebar`;
  }

  export class SetChatLoading {
    static readonly type = `${ACTION_SCOPE} Set Chat Loading`;
    constructor(public isLoading: boolean) {}
  }
}
