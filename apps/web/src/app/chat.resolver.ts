import { inject, Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { Store } from '@ngxs/store';
import { filter, map, Observable, take } from 'rxjs';
import { UserActions, UserState } from './store';


@Injectable({ providedIn: 'root' })
export class ChatsResolver implements Resolve<boolean> {
  private store = inject(Store);

  resolve(): Observable<boolean> {
    if (!this.store.selectSnapshot(UserState.currentUser)) {
      this.store.dispatch(new UserActions.InitializeUser());
    }

    return this.store.select(UserState.currentUser).pipe(
      filter(user => !!user),
      take(1),
      map(() => true)
    );
  }
}
