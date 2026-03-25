import type WebSocket from 'ws';

import type { AppStore } from '../state/index.js';
import type { WSMessage } from '../types.js';

export interface ClientMessageContext {
  message: WSMessage;
  store: AppStore;
  ws: WebSocket;
}
