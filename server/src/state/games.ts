import type WebSocket from 'ws';

import type { Game, Player } from '../types.js';

import type { AppStore } from './types.js';
import { getUserById } from './users.js';

export const getGameAudienceSockets = (store: AppStore, game: Game): WebSocket[] => {
  const sockets = new Set<WebSocket>();
  const host = getUserById(store, game.hostId);

  if (host?.ws) {
    sockets.add(host.ws);
  }

  for (const player of game.players) {
    if (player.ws) {
      sockets.add(player.ws);
    }
  }

  return [...sockets];
};

export const getPlayerById = (game: Game, userId: string): Player | undefined =>
  game.players.find((player) => player.index === userId);

export const toPublicPlayers = (players: Player[]): Player[] =>
  players.map(({ index, name, score }) => ({
    index,
    name,
    score,
  }));
