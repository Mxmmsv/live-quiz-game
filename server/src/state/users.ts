import type { User } from '../types.js';

import type { AppStore } from './types.js';

export const getUserById = (store: AppStore, userId: string): User | undefined => {
  for (const user of store.usersByName.values()) {
    if (user.index === userId) {
      return user;
    }
  }

  return undefined;
};
