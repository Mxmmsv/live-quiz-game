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
  playerAnswers: Map<string, { answerIndex: number; timestamp: number }>;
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

export interface GameJoinedResponseData {
  gameId: string;
}

export interface PlayerJoinedMessageData {
  playerName: string;
  playerCount: number;
}

export interface StartGameData {
  gameId: string;
}

export interface QuestionMessageData {
  questionNumber: number;
  totalQuestions: number;
  text: string;
  options: string[];
  timeLimitSec: number;
}

export interface AnswerAcceptedMessageData {
  questionIndex: number;
}

export interface AnswerData {
  gameId: string;
  questionIndex: number;
  answerIndex: number;
}

export interface PlayerQuestionResult {
  name: string;
  answered: boolean;
  correct: boolean;
  pointsEarned: number;
  totalScore: number;
}

export interface QuestionResultMessageData {
  questionIndex: number;
  correctIndex: number;
  playerResults: PlayerQuestionResult[];
}

export interface ScoreboardEntry {
  name: string;
  score: number;
  rank: number;
}

export interface GameFinishedMessageData {
  scoreboard: ScoreboardEntry[];
}
