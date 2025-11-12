import { User } from '@chat/shared-types';


export interface UserStateModel {
  currentUser: User | null;
  users: User[];
  selectedUser: User | null;
  isLoading: boolean;
  error: string | null;
}
