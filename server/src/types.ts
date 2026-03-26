import type WebSocket from 'ws';

export interface Player {
  name: string;
  index: string;
  score: number;
  ws?: WebSocket;
  hasAnswered?: boolean;
  answerTime?: number;
  answeredCorrectly?: boolean;
}

export interface Question {
  text: string;
  options: string[];
  correctIndex: number;
  timeLimitSec: number;
}

export interface AnswerRecord {
  answerIndex: number;
  timestamp: number;
}

export interface Game {
  id: string;
  code: string;
  hostId: string;
  questions: Question[];
  players: Player[];
  currentQuestion: number;
  status: 'waiting' | 'in_progress' | 'finished';
  questionAcceptingAnswers?: boolean;
  questionDeadlineAt?: number;
  questionStartTime?: number;
  questionTimer?: NodeJS.Timeout;
  questionTransitionTimer?: NodeJS.Timeout;
  playerAnswers: Map<string, AnswerRecord>;
}

export interface User {
  name: string;
  password: string;
  index: string;
  ws?: WebSocket;
}

export interface WSMessage {
  type: string;
  data: unknown;
  id: number;
}

export interface GameIdData {
  gameId: string;
}

export interface QuestionIndexData {
  questionIndex: number;
}

export interface RegData {
  name: string;
  password: string;
}

export interface RegResponseData {
  name: string;
  index: string;
  error: boolean;
  errorText: string;
}

export interface CreateGameData {
  questions: Question[];
}

export interface GameCreatedResponseData {
  gameId: string;
  code: string;
}

export interface JoinGameData {
  code: string;
}

export type GameJoinedResponseData = GameIdData;

export interface PlayerJoinedMessageData {
  playerName: string;
  playerCount: number;
}

export type StartGameData = GameIdData;

export interface QuestionMessageData {
  questionNumber: number;
  totalQuestions: number;
  text: string;
  options: string[];
  timeLimitSec: number;
}

export type AnswerAcceptedMessageData = QuestionIndexData;

export interface AnswerData extends GameIdData, QuestionIndexData {
  answerIndex: number;
}

export interface PlayerResult {
  name: string;
  answered: boolean;
  correct: boolean;
  pointsEarned: number;
  totalScore: number;
}

export interface QuestionResultMessageData extends QuestionIndexData {
  correctIndex: number;
  playerResults: PlayerResult[];
}

export interface ScoreboardEntry {
  name: string;
  score: number;
  rank: number;
}

export interface GameFinishedMessageData {
  scoreboard: ScoreboardEntry[];
}

export interface ErrorMessageData {
  message: string;
}
