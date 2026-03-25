import type WebSocket from 'ws';

import type { AppStore } from '../state/index.js';

export const bindSocketToUser = (store: AppStore, ws: WebSocket, userId: string): void => {
  store.userIdBySocket.set(ws, userId);
};

export const getUserIdBySocket = (store: AppStore, ws: WebSocket): string | undefined =>
  store.userIdBySocket.get(ws);

export const clearSocketUser = (store: AppStore, ws: WebSocket): void => {
  store.userIdBySocket.delete(ws);
};
