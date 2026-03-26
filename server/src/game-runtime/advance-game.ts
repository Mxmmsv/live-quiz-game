import {
  clearQuestionTransitionTimer,
  getGameAudienceSockets,
  startQuestionTimer,
  toQuestionMessageData,
} from '../state/index.js';
import type { AppStore } from '../state/types.js';
import { broadcast } from '../transport/index.js';
import type { Game, GameFinishedMessageData, ScoreboardEntry } from '../types.js';

import { finalizeQuestion } from './finalize-question.js';

const NEXT_QUESTION_DELAY_MS = 3000;

const resetPlayersForNextQuestion = (game: Game): void => {
  game.playerAnswers.clear();
  game.questionStartTime = undefined;
  game.questionAcceptingAnswers = false;
  game.questionDeadlineAt = undefined;

  for (const player of game.players) {
    player.hasAnswered = false;
    player.answerTime = undefined;
    player.answeredCorrectly = undefined;
  }
};

const toScoreboard = (players: Game['players']): ScoreboardEntry[] => {
  const sortedPlayers = [...players].sort(
    (left, right) => right.score - left.score || left.name.localeCompare(right.name),
  );

  let previousScore: number | undefined;
  let previousRank = 0;

  return sortedPlayers.map((player, index) => {
    const position = index + 1;
    const rank = previousScore === player.score ? previousRank : position;

    previousScore = player.score;
    previousRank = rank;

    return {
      name: player.name,
      rank,
      score: player.score,
    };
  });
};

const sendNextQuestion = (store: AppStore, game: Game, questionIndex: number): boolean => {
  const questionMessage = toQuestionMessageData(game, questionIndex);

  if (!questionMessage) {
    return false;
  }

  game.questionTransitionTimer = undefined;
  game.currentQuestion = questionIndex;
  game.questionStartTime = Date.now();
  startQuestionTimer(game, () => {
    completeQuestion(store, game);
  });
  broadcast(getGameAudienceSockets(store, game), 'question', questionMessage);

  return true;
};

const finishGame = (store: AppStore, game: Game): GameFinishedMessageData => {
  clearQuestionTransitionTimer(game);
  game.status = 'finished';
  game.questionStartTime = undefined;
  game.questionAcceptingAnswers = false;
  game.questionDeadlineAt = undefined;
  game.playerAnswers.clear();

  const gameFinished: GameFinishedMessageData = {
    scoreboard: toScoreboard(game.players),
  };

  broadcast(getGameAudienceSockets(store, game), 'game_finished', gameFinished);

  return gameFinished;
};

export const advanceGameAfterQuestion = (store: AppStore, game: Game): void => {
  const questionIndex = game.currentQuestion;

  if (questionIndex < 0) {
    return;
  }

  const nextQuestionIndex = questionIndex + 1;

  if (nextQuestionIndex < game.questions.length) {
    clearQuestionTransitionTimer(game);
    resetPlayersForNextQuestion(game);
    game.questionTransitionTimer = setTimeout(() => {
      sendNextQuestion(store, game, nextQuestionIndex);
    }, NEXT_QUESTION_DELAY_MS);
    return;
  }

  finishGame(store, game);
};

export const completeQuestion = (store: AppStore, game: Game): void => {
  const questionResult = finalizeQuestion(store, game);

  if (!questionResult) {
    return;
  }

  advanceGameAfterQuestion(store, game);
};
