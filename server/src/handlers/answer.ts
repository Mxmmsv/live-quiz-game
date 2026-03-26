import { completeQuestion } from '../game-runtime/index.js';
import { getPlayerById, haveAllPlayersAnswered, isQuestionAcceptingAnswers, markPlayerAnswer } from '../state/index.js';
import { send, sendError } from '../transport/index.js';
import type { AnswerAcceptedMessageData, AnswerData } from '../types.js';

import { requireAuthenticatedUser } from './auth.js';
import type { ClientMessageContext } from './types.js';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const parseAnswerData = (value: unknown): AnswerData | null => {
  if (
    !isRecord(value) ||
    typeof value.gameId !== 'string' ||
    typeof value.questionIndex !== 'number' ||
    typeof value.answerIndex !== 'number' ||
    !Number.isInteger(value.questionIndex) ||
    !Number.isInteger(value.answerIndex)
  ) {
    return null;
  }

  const gameId = value.gameId.trim();

  if (!gameId || value.questionIndex < 0 || value.answerIndex < 0) {
    return null;
  }

  return {
    answerIndex: value.answerIndex,
    gameId,
    questionIndex: value.questionIndex,
  };
};

const sendAnswerAccepted = (
  ws: ClientMessageContext['ws'],
  data: AnswerAcceptedMessageData,
): void => {
  send(ws, 'answer_accepted', data);
};

export const handleAnswerMessage = (context: ClientMessageContext): void => {
  const user = requireAuthenticatedUser(context);

  if (!user) {
    return;
  }

  const answerData = parseAnswerData(context.message.data);

  if (!answerData) {
    sendError(context.ws, 'Invalid answer payload');
    return;
  }

  const game = context.store.gamesById.get(answerData.gameId);

  if (!game) {
    sendError(context.ws, 'Invalid game id');
    return;
  }

  if (game.status !== 'in_progress') {
    sendError(context.ws, 'Game is not in progress');
    return;
  }

  if (game.hostId === user.index) {
    sendError(context.ws, 'Host cannot submit answers');
    return;
  }

  const player = getPlayerById(game, user.index);

  if (!player) {
    sendError(context.ws, 'Only joined players can answer');
    return;
  }

  if (answerData.questionIndex !== game.currentQuestion) {
    sendError(context.ws, 'Invalid question index');
    return;
  }

  const currentQuestion = game.questions[game.currentQuestion];

  if (!currentQuestion || answerData.answerIndex >= currentQuestion.options.length) {
    sendError(context.ws, 'Invalid answer payload');
    return;
  }

  if (game.playerAnswers.has(player.index)) {
    sendError(context.ws, 'Answer has already been submitted');
    return;
  }

  if (!isQuestionAcceptingAnswers(game)) {
    sendError(context.ws, 'Question is no longer accepting answers');
    return;
  }

  const timestamp = Date.now();

  markPlayerAnswer(game, player, answerData.answerIndex, timestamp);
  sendAnswerAccepted(context.ws, {
    questionIndex: answerData.questionIndex,
  });

  if (haveAllPlayersAnswered(game)) {
    completeQuestion(context.store, game);
  }
};
