import { UserLevel, Roadmap, Task, QuizQuestion, ChatMessage } from '../../types';

export interface GeneratePlanParams {
  goal: string;
  level: UserLevel;
  dailyHours: number;
  deadline: string;
  goalType: string;
}

export interface BreakdownParams {
  topicTitle: string;
  topicDescription?: string;
  userLevel: UserLevel;
  dailyHours: number;
}

export interface AskTutorParams {
  question: string;
  contextTopic?: string;
  userLevel: UserLevel;
  primaryGoal: string;
  history: ChatMessage[];
}

export interface QuizParams {
  topicTitle: string;
  userLevel: UserLevel;
}

export interface AIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  isMockFallback?: boolean;
}

export interface TutorResponseData {
  text: string;
  codeSnippet?: {
    language: string;
    code: string;
  };
  suggestedPrompts: string[];
  quiz?: {
    topic: string;
    questions: QuizQuestion[];
  };
}
