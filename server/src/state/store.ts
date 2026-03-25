import type { Game, User } from '../types.js';

import type { AppStore } from './types.js';

export const store: AppStore = {
  gamesByCode: new Map<string, Game>(),
  gamesById: new Map<string, Game>(),
  userIdBySocket: new WeakMap(),
  usersByName: new Map<string, User>(),
};
