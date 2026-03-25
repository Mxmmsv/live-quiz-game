import { randomInt, randomUUID } from 'node:crypto';

import { send, sendError } from '../transport/index.js';
import type { CreateGameData, Game, GameCreatedResponseData, Question } from '../types.js';

import { requireAuthenticatedUser } from './auth.js';
import type { ClientMessageContext } from './types.js';

const ROOM_CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ROOM_CODE_LENGTH = 6;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const createRoomCode = (): string =>
  Array.from({ length: ROOM_CODE_LENGTH }, () =>
    ROOM_CODE_ALPHABET[randomInt(0, ROOM_CODE_ALPHABET.length)],
  ).join('');

const createUniqueRoomCode = (context: ClientMessageContext): string => {
  let roomCode = createRoomCode();

  while (context.store.gamesByCode.has(roomCode)) {
    roomCode = createRoomCode();
  }

  return roomCode;
};

const parseQuestion = (value: unknown): Question | null => {
  if (
    !isRecord(value) ||
    typeof value.text !== 'string' ||
    !Array.isArray(value.options) ||
    value.options.length !== 4 ||
    typeof value.correctIndex !== 'number' ||
    !Number.isInteger(value.correctIndex) ||
    value.correctIndex < 0 ||
    value.correctIndex > 3 ||
    typeof value.timeLimitSec !== 'number' ||
    !Number.isFinite(value.timeLimitSec) ||
    value.timeLimitSec <= 0
  ) {
    return null;
  }

  const text = value.text.trim();
  const options = value.options.map((option) => (typeof option === 'string' ? option.trim() : ''));

  if (!text || options.some((option) => !option)) {
    return null;
  }

  return {
    correctIndex: value.correctIndex,
    options,
    text,
    timeLimitSec: value.timeLimitSec,
  };
};

const parseCreateGameData = (value: unknown): CreateGameData | null => {
  if (!isRecord(value) || !Array.isArray(value.questions) || value.questions.length === 0) {
    return null;
  }

  const questions = value.questions.map(parseQuestion);

  if (questions.some((question) => question === null)) {
    return null;
  }

  return {
    questions: questions as Question[],
  };
};

const sendGameCreatedResponse = (
  ws: ClientMessageContext['ws'],
  data: GameCreatedResponseData,
): void => {
  send(ws, 'game_created', data);
};

export const handleCreateGameMessage = (context: ClientMessageContext): void => {
  const host = requireAuthenticatedUser(context);

  if (!host) {
    return;
  }

  const createGameData = parseCreateGameData(context.message.data);

  if (!createGameData) {
    sendError(context.ws, 'Invalid game questions payload');
    return;
  }

  const gameId = randomUUID();
  const code = createUniqueRoomCode(context);
  const game: Game = {
    code,
    currentQuestion: -1,
    hostId: host.index,
    id: gameId,
    playerAnswers: new Map(),
    players: [],
    questions: createGameData.questions,
    status: 'waiting',
  };

  context.store.gamesByCode.set(game.code, game);
  context.store.gamesById.set(game.id, game);
  sendGameCreatedResponse(context.ws, {
    code: game.code,
    gameId: game.id,
  });
};
