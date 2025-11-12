export enum InfoSidebarType {
  USER = 'user',
  GROUP = 'group',
}

export interface UIStateModel {
  chatSidebar: {
    isOpen: boolean;
    isVisible: boolean;
  };
  infoSidebar: {
    isOpen: boolean;
    isCurrentUser: boolean;
    title: string | null;
    avatarUrl: string | null;
    type: InfoSidebarType | null;
  };
  chatWindow: {
    isLoading: boolean;
  };
}

