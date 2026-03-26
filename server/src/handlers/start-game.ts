import { finalizeQuestion } from '../game-runtime/index.js';
import { getGameAudienceSockets, startQuestionTimer, toQuestionMessageData } from '../state/index.js';
import { broadcast, sendError } from '../transport/index.js';
import type { StartGameData } from '../types.js';

import { requireAuthenticatedUser } from './auth.js';
import type { ClientMessageContext } from './types.js';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const parseStartGameData = (value: unknown): StartGameData | null => {
  if (!isRecord(value) || typeof value.gameId !== 'string') {
    return null;
  }

  const gameId = value.gameId.trim();

  if (!gameId) {
    return null;
  }

  return { gameId };
};

export const handleStartGameMessage = (context: ClientMessageContext): void => {
  const user = requireAuthenticatedUser(context);

  if (!user) {
    return;
  }

  const startGameData = parseStartGameData(context.message.data);

  if (!startGameData) {
    sendError(context.ws, 'Invalid game id');
    return;
  }

  const game = context.store.gamesById.get(startGameData.gameId);

  if (!game) {
    sendError(context.ws, 'Invalid game id');
    return;
  }

  if (game.hostId !== user.index) {
    sendError(context.ws, 'Only host can start the game');
    return;
  }

  if (game.status !== 'waiting') {
    sendError(context.ws, 'Game has already started');
    return;
  }

  if (game.players.length < 1) {
    sendError(context.ws, 'Cannot start game without players');
    return;
  }

  const questionMessage = toQuestionMessageData(game, 0);

  if (!questionMessage) {
    sendError(context.ws, 'Game has no questions');
    return;
  }

  game.status = 'in_progress';
  game.currentQuestion = 0;
  game.playerAnswers.clear();
  game.questionStartTime = Date.now();
  game.questionAcceptingAnswers = false;
  game.questionDeadlineAt = undefined;

  for (const player of game.players) {
    player.hasAnswered = false;
    player.answerTime = undefined;
    player.answeredCorrectly = undefined;
  }

  startQuestionTimer(game, () => {
    finalizeQuestion(context.store, game);
  });
  broadcast(getGameAudienceSockets(context.store, game), 'question', questionMessage);
};
