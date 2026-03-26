import { sendError } from '../transport/index.js';

import { handleCreateGameMessage } from './create-game.js';
import { handleJoinGameMessage } from './join-game.js';
import { handleRegMessage } from './reg.js';
import { handleStartGameMessage } from './start-game.js';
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
      handleJoinGameMessage({
        message,
        store,
        ws,
      });
      return;

    case 'start_game':
      handleStartGameMessage({
        message,
        store,
        ws,
      });
      return;

    case 'answer':
      sendError(ws, 'Command is not implemented yet');
      return;

    default:
      sendError(ws, 'Unknown command');
  }
};
