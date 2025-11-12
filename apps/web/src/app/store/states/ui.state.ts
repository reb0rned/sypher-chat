import { Injectable } from '@angular/core';
import { State, Action, StateContext, Selector } from '@ngxs/store';
import { UIStateModel } from '../models/ui.model';
import { UIActions } from '../actions/ui.actions';

@State<UIStateModel>({
  name: 'ui',
  defaults: {
    chatSidebar: {
      isOpen: false,
      isVisible: true
    },
    infoSidebar: {
      isOpen: false,
      isCurrentUser: false,
      title: null,
      avatarUrl: null,
      type: null
    },
    chatWindow: {
      isLoading: false,
    },
  }
})
@Injectable()
export class UIState {

  @Selector()
  static sidebarIsOpen(state: UIStateModel) {
    return state.chatSidebar.isOpen;
  }

  @Selector()
  static sidebarIsVisible(state: UIStateModel) {
    return state.chatSidebar.isVisible;
  }

  @Selector()
  static sidebarState(state: UIStateModel) {
    return state.chatSidebar;
  }

  @Selector()
  static infoSidebarIsOpen(state: UIStateModel) {
    return state.infoSidebar.isOpen;
  }

  @Selector()
  static infoSidebarState(state: UIStateModel) {
    return state.infoSidebar;
  }

  @Selector()
  static chatWindowIsLoading(state: UIStateModel) {
    return state.chatWindow.isLoading;
  }

  @Action(UIActions.ToggleSidebar)
  toggleSidebar(ctx: StateContext<UIStateModel>) {
    const state = ctx.getState();
    ctx.patchState({
      chatSidebar: {
        ...state.chatSidebar,
        isOpen: !state.chatSidebar.isOpen
      }
    });
  }

  @Action(UIActions.OpenSidebar)
  openSidebar(ctx: StateContext<UIStateModel>) {
    const state = ctx.getState();
    ctx.patchState({
      chatSidebar: {
        ...state.chatSidebar,
        isOpen: true
      }
    });
  }

  @Action(UIActions.CloseSidebar)
  closeSidebar(ctx: StateContext<UIStateModel>) {
    const state = ctx.getState();
    ctx.patchState({
      chatSidebar: {
        ...state.chatSidebar,
        isOpen: false
      }
    });
  }

  @Action(UIActions.SetSidebarVisibility)
  setSidebarVisibility(ctx: StateContext<UIStateModel>, action: UIActions.SetSidebarVisibility) {
    const state = ctx.getState();
    ctx.patchState({
      chatSidebar: {
        ...state.chatSidebar,
        isVisible: action.isVisible
      }
    });
  }

  @Action(UIActions.OpenInfoSidebar)
  openUserProfileSidebar(ctx: StateContext<UIStateModel>, action: UIActions.OpenInfoSidebar) {
    ctx.patchState({
      infoSidebar: {
        isOpen: true,
        isCurrentUser: action.isCurrentUser,
        title: action.title,
        avatarUrl: action.avatarUrl,
        type: action.type
      }
    });
  }

  @Action(UIActions.CloseInfoSidebar)
  closeUserProfileSidebar(ctx: StateContext<UIStateModel>) {
    ctx.patchState({
      infoSidebar: {
        isOpen: false,
        isCurrentUser: false,
        title: null,
        avatarUrl: null,
        type: null
      }
    });
  }

  @Action(UIActions.SetChatLoading)
  setChatLoading(ctx: StateContext<UIStateModel>, action: UIActions.SetChatLoading) {
    const state = ctx.getState();
    ctx.patchState({
      chatWindow: {
        ...state.chatWindow,
        isLoading: action.isLoading
      }
    });
  }
}
