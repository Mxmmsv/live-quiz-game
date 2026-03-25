import type WebSocket from 'ws';

import type { Game, User } from '../types.js';

export interface AppStore {
  gamesByCode: Map<string, Game>;
  gamesById: Map<string, Game>;
  userIdBySocket: WeakMap<WebSocket, string>;
  usersByName: Map<string, User>;
}
