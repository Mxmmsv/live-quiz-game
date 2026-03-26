import type WebSocket from 'ws';

import type { Game, Player, Question, QuestionMessageData } from '../types.js';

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

export const clearQuestionTimer = (game: Game): void => {
  if (!game.questionTimer) {
    return;
  }

  clearTimeout(game.questionTimer);
  game.questionTimer = undefined;
};

export const getQuestionByIndex = (game: Game, questionIndex: number): Question | undefined =>
  game.questions[questionIndex];

export const toQuestionMessageData = (
  game: Game,
  questionIndex = game.currentQuestion,
): QuestionMessageData | null => {
  const question = getQuestionByIndex(game, questionIndex);

  if (!question) {
    return null;
  }

  return {
    options: question.options,
    questionNumber: questionIndex + 1,
    text: question.text,
    timeLimitSec: question.timeLimitSec,
    totalQuestions: game.questions.length,
  };
};

export const startQuestionTimer = (game: Game): void => {
  const currentQuestion = getQuestionByIndex(game, game.currentQuestion);

  if (!currentQuestion) {
    clearQuestionTimer(game);
    return;
  }

  clearQuestionTimer(game);
  game.questionTimer = setTimeout(() => {
    game.questionTimer = undefined;
  }, currentQuestion.timeLimitSec * 1000);
};
