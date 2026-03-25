import { sendError } from '../transport/index.js';

import type { ClientMessageContext } from './types.js';

export const handleClientMessage = ({ message, store, ws }: ClientMessageContext): void => {
  void store;

  switch (message.type) {
    case 'reg':
    case 'create_game':
    case 'join_game':
    case 'start_game':
    case 'answer':
      sendError(ws, 'Command is not implemented yet');
      return;

    default:
      sendError(ws, 'Unknown command');
  }
};
