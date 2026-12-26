export type UserLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type TaskCategory = 'learning' | 'practice' | 'revision' | 'quiz';

export interface Task {
  id: string;
  topicId: string;
  title: string;
  category: TaskCategory;
  durationMinutes: number;
  completed: boolean;
  completedAt?: string;
  dueDate?: string;
  isToday: boolean;
  stepNumber?: number;
}

export type TopicStatus = 'locked' | 'upcoming' | 'in_progress' | 'completed';

export interface Topic {
  id: string;
  phaseId: string;
  title: string;
  description: string;
  order: number;
  status: TopicStatus;
  progress: number; // 0 - 100
  estimatedHours: number;
  tasks: Task[];
  skillsGained?: string[];
}

export interface RoadmapPhase {
  id: string;
  title: string;
  duration: string; // e.g. "2 weeks"
  topics: Topic[];
}

export interface Roadmap {
  id: string;
  title: string;
  goal: string;
  level: UserLevel;
  dailyHours: number;
  deadline: string;
  goalType: string;
  phases: RoadmapPhase[];
  createdAt: string;
  updatedAt: string;
}

export interface StudySession {
  id: string;
  date: string; // ISO date string or YYYY-MM-DD
  durationMinutes: number;
  taskTitle?: string;
  topicId?: string;
  mode: 'pomodoro' | 'custom';
}

export type AchievementType = 'streak' | 'tasks' | 'hours' | 'roadmaps' | 'pomodoros';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
  type: AchievementType;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  codeSnippet?: {
    language: string;
    code: string;
  };
  quiz?: {
    topic: string;
    questions: QuizQuestion[];
  };
  suggestedPrompts?: string[];
}

export interface UserProfile {
  name: string;
  email?: string;
  avatar?: string;
  currentLevel: UserLevel;
  dailyStudyHours: number;
  deadline: string;
  primaryGoal: string;
  goalType: string;
  theme: 'light' | 'dark' | 'system';
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  apiKey?: string;
  aiProvider: 'gemini' | 'openai' | 'demo';
  isDemoUser: boolean;
}

export interface DayStudyHour {
  day: string;
  date: string;
  hours: number;
  target: number;
}

export interface HeatmapDay {
  date: string;
  minutes: number;
  level: 0 | 1 | 2 | 3 | 4; // 0=0m, 1=1-30m, 2=31-60m, 3=61-120m, 4=120m+
}
