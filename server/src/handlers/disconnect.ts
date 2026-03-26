import type WebSocket from 'ws';

import { completeQuestion } from '../game-runtime/index.js';
import {
  findGameByPlayerId,
  getGameAudienceSockets,
  getPlayerById,
  getUserById,
  haveAllPlayersAnswered,
  removePlayerFromGame,
  toPublicPlayers,
} from '../state/index.js';
import type { AppStore } from '../state/types.js';
import { broadcast } from '../transport/index.js';
import type { Game } from '../types.js';
import { clearSocketUser, getUserIdBySocket } from '../utils/index.js';

const broadcastPlayersUpdate = (store: AppStore, game: Game): void => {
  broadcast(getGameAudienceSockets(store, game), 'update_players', toPublicPlayers(game.players));
};

export const handleSocketClose = (store: AppStore, ws: WebSocket): void => {
  const userId = getUserIdBySocket(store, ws);

  clearSocketUser(store, ws);

  if (!userId) {
    return;
  }

  const user = getUserById(store, userId);

  if (user?.ws === ws) {
    user.ws = undefined;
  }

  const game = findGameByPlayerId(store, userId);

  if (!game) {
    return;
  }

  const player = getPlayerById(game, userId);

  if (!player || player.ws !== ws) {
    return;
  }

  removePlayerFromGame(game, userId);
  broadcastPlayersUpdate(store, game);

  if (game.status === 'in_progress' && haveAllPlayersAnswered(game)) {
    completeQuestion(store, game);
  }
};
