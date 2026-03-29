import type WebSocket from 'ws';

import type { AppStore } from '@/state';
import type { WSMessage } from '@/types';

export interface ClientMessageContext {
  message: WSMessage;
  store: AppStore;
  ws: WebSocket;
}
