import { getGameAudienceSockets, getPlayerById, toPublicPlayers } from '../state/index.js';
import { broadcast, send, sendError } from '../transport/index.js';
import type {
  Game,
  GameJoinedResponseData,
  JoinGameData,
  Player,
  PlayerJoinedMessageData,
} from '../types.js';

import { requireAuthenticatedUser } from './auth.js';
import type { ClientMessageContext } from './types.js';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const parseJoinGameData = (value: unknown): JoinGameData | null => {
  if (!isRecord(value) || typeof value.code !== 'string') {
    return null;
  }

  const code = value.code.trim().toUpperCase();

  if (code.length !== 6) {
    return null;
  }

  return { code };
};

const sendGameJoinedResponse = (
  ws: ClientMessageContext['ws'],
  data: GameJoinedResponseData,
): void => {
  send(ws, 'game_joined', data);
};

const broadcastPlayerJoined = (context: ClientMessageContext, game: Game, player: Player): void => {
  const message: PlayerJoinedMessageData = {
    playerCount: game.players.length,
    playerName: player.name,
  };

  broadcast(getGameAudienceSockets(context.store, game), 'player_joined', message);
};

const broadcastPlayersUpdate = (context: ClientMessageContext, game: Game): void => {
  broadcast(getGameAudienceSockets(context.store, game), 'update_players', toPublicPlayers(game.players));
};

export const handleJoinGameMessage = (context: ClientMessageContext): void => {
  const user = requireAuthenticatedUser(context);

  if (!user) {
    return;
  }

  const joinGameData = parseJoinGameData(context.message.data);

  if (!joinGameData) {
    sendError(context.ws, 'Invalid room code');
    return;
  }

  const game = context.store.gamesByCode.get(joinGameData.code);

  if (!game) {
    sendError(context.ws, 'Invalid room code');
    return;
  }

  if (game.status !== 'waiting') {
    sendError(context.ws, 'Game has already started');
    return;
  }

  if (game.hostId === user.index) {
    sendError(context.ws, 'Host cannot join as player');
    return;
  }

  const existingPlayer = getPlayerById(game, user.index);

  if (existingPlayer) {
    existingPlayer.ws = context.ws;
    sendGameJoinedResponse(context.ws, { gameId: game.id });
    broadcastPlayersUpdate(context, game);
    return;
  }

  const player: Player = {
    index: user.index,
    name: user.name,
    score: 0,
    ws: context.ws,
  };

  game.players.push(player);
  sendGameJoinedResponse(context.ws, { gameId: game.id });
  broadcastPlayerJoined(context, game, player);
  broadcastPlayersUpdate(context, game);
};
