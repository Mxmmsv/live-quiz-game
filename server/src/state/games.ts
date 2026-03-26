import type WebSocket from 'ws';

import type { Game, Player, Question, QuestionMessageData } from '../types.js';

import { getUserById } from './users.js';
import type { AppStore } from './types.js';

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

export const findGameByPlayerId = (store: AppStore, userId: string): Game | undefined => {
  for (const game of store.gamesById.values()) {
    if (getPlayerById(game, userId)) {
      return game;
    }
  }

  return undefined;
};

export const removePlayerFromGame = (game: Game, userId: string): Player | undefined => {
  const playerIndex = game.players.findIndex((player) => player.index === userId);

  if (playerIndex === -1) {
    return undefined;
  }

  const [removedPlayer] = game.players.splice(playerIndex, 1);

  game.playerAnswers.delete(userId);

  return removedPlayer;
};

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

export const clearQuestionTransitionTimer = (game: Game): void => {
  if (!game.questionTransitionTimer) {
    return;
  }

  clearTimeout(game.questionTransitionTimer);
  game.questionTransitionTimer = undefined;
};

export const closeQuestionWindow = (game: Game): void => {
  clearQuestionTimer(game);
  game.questionAcceptingAnswers = false;
  game.questionDeadlineAt = undefined;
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

export const startQuestionTimer = (game: Game, onExpire: () => void): void => {
  const currentQuestion = getQuestionByIndex(game, game.currentQuestion);

  if (!currentQuestion) {
    closeQuestionWindow(game);
    return;
  }

  clearQuestionTimer(game);
  game.questionAcceptingAnswers = true;
  game.questionDeadlineAt = Date.now() + currentQuestion.timeLimitSec * 1000;
  game.questionTimer = setTimeout(() => {
    onExpire();
  }, currentQuestion.timeLimitSec * 1000);
};

export const isQuestionAcceptingAnswers = (game: Game): boolean => {
  if (!game.questionAcceptingAnswers) {
    return false;
  }

  if (game.questionDeadlineAt && Date.now() >= game.questionDeadlineAt) {
    closeQuestionWindow(game);
    return false;
  }

  return true;
};

export const markPlayerAnswer = (
  game: Game,
  player: Player,
  answerIndex: number,
  timestamp: number,
): void => {
  game.playerAnswers.set(player.index, {
    answerIndex,
    timestamp,
  });
  player.hasAnswered = true;
  player.answerTime = game.questionStartTime ? timestamp - game.questionStartTime : undefined;

  const currentQuestion = getQuestionByIndex(game, game.currentQuestion);

  player.answeredCorrectly =
    currentQuestion !== undefined ? currentQuestion.correctIndex === answerIndex : undefined;
};

export const haveAllPlayersAnswered = (game: Game): boolean =>
  game.players.length > 0 && game.players.every((player) => game.playerAnswers.has(player.index));
