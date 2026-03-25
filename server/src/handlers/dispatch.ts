import { sendError } from '../transport/index.js';

import { handleCreateGameMessage } from './create-game.js';
import { handleRegMessage } from './reg.js';
import type { ClientMessageContext } from './types.js';

export const handleClientMessage = ({ message, store, ws }: ClientMessageContext): void => {
  switch (message.type) {
    case 'reg':
      handleRegMessage({
        message,
        store,
        ws,
      });
      return;

    case 'create_game':
      handleCreateGameMessage({
        message,
        store,
        ws,
      });
      return;

    case 'join_game':
    case 'start_game':
    case 'answer':
      sendError(ws, 'Command is not implemented yet');
      return;

    default:
      sendError(ws, 'Unknown command');
  }
};
