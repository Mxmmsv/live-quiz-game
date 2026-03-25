import 'dotenv/config';
import { WebSocketServer } from 'ws';

import { handleClientMessage } from './handlers/index.js';
import { store } from './state/index.js';
import { parseIncomingMessage, sendError } from './transport/index.js';
import { clearSocketUser } from './utils/index.js';

const portValue = process.env.PORT;

if (!portValue) {
  throw new Error('PORT is required');
}

const PORT = Number.parseInt(portValue, 10);

if (Number.isNaN(PORT) || PORT <= 0) {
  throw new Error('PORT must be a positive integer');
}

export const wss = new WebSocketServer({ port: PORT });

wss.on('connection', (ws) => {
  ws.on('message', (rawData) => {
    const message = parseIncomingMessage(rawData);

    if (!message) {
      sendError(ws, 'Invalid message format');
      return;
    }

    handleClientMessage({
      message,
      store,
      ws,
    });
  });

  ws.on('close', () => {
    clearSocketUser(store, ws);
  });
});

console.log(`WebSocket server running at ws://localhost:${PORT}`);
