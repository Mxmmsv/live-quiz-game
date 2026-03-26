import { closeQuestionWindow, getGameAudienceSockets } from '../state/index.js';
import type { AppStore } from '../state/types.js';
import { broadcast } from '../transport/index.js';
import type {
  Game,
  PlayerQuestionResult,
  QuestionResultMessageData,
} from '../types.js';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

const toPlayerQuestionResult = (
  game: Game,
  questionIndex: number,
  playerIndex: number,
): PlayerQuestionResult => {
  const player = game.players[playerIndex];
  const question = game.questions[questionIndex];
  const timeLimitMs = question.timeLimitSec * 1000;
  const answerRecord = game.playerAnswers.get(player.index);
  const answered = answerRecord !== undefined;
  const correct = answered && answerRecord.answerIndex === question.correctIndex;
  const questionStartTime = game.questionStartTime;

  let pointsEarned = 0;

  if (correct && answerRecord && questionStartTime !== undefined) {
    const elapsedMs = clamp(answerRecord.timestamp - questionStartTime, 0, timeLimitMs);
    const timeRemainingMs = Math.max(0, timeLimitMs - elapsedMs);

    pointsEarned = Math.round((1000 * timeRemainingMs) / timeLimitMs);
  }

  player.hasAnswered = answered;
  player.answeredCorrectly = correct;
  player.answerTime =
    answered && answerRecord && questionStartTime !== undefined
      ? clamp(answerRecord.timestamp - questionStartTime, 0, timeLimitMs)
      : undefined;
  player.score += pointsEarned;

  return {
    answered,
    correct,
    name: player.name,
    pointsEarned,
    totalScore: player.score,
  };
};

export const finalizeQuestion = (
  store: AppStore,
  game: Game,
): QuestionResultMessageData | null => {
  if (
    game.status !== 'in_progress' ||
    game.currentQuestion < 0 ||
    game.questionStartTime === undefined
  ) {
    return null;
  }

  const questionIndex = game.currentQuestion;
  const question = game.questions[questionIndex];

  if (!question) {
    closeQuestionWindow(game);
    return null;
  }

  const playerResults = game.players.map((_, playerIndex) =>
    toPlayerQuestionResult(game, questionIndex, playerIndex),
  );

  const questionResult: QuestionResultMessageData = {
    correctIndex: question.correctIndex,
    playerResults,
    questionIndex,
  };

  closeQuestionWindow(game);
  game.questionStartTime = undefined;

  broadcast(getGameAudienceSockets(store, game), 'question_result', questionResult);

  return questionResult;
};
