import { UserProfile, Roadmap, Task, StudySession, Achievement, ChatMessage } from '../../types';

export interface IStorageService {
  getUserProfile(): UserProfile | null;
  saveUserProfile(profile: UserProfile): void;

  getRoadmap(): Roadmap | null;
  saveRoadmap(roadmap: Roadmap): void;

  getTodayTasks(): Task[];
  saveTodayTasks(tasks: Task[]): void;
  updateTask(taskId: string, updates: Partial<Task>): Task | null;

  getStudySessions(): StudySession[];
  addStudySession(session: StudySession): void;

  getAchievements(): Achievement[];
  saveAchievements(achievements: Achievement[]): void;
  unlockAchievement(achievementId: string): Achievement | null;

  getChatHistory(): ChatMessage[];
  saveChatHistory(messages: ChatMessage[]): void;
  addChatMessage(message: ChatMessage): void;

  isDemoMode(): boolean;
  setDemoMode(isDemo: boolean): void;

  clearAll(): void;
  initializeEmptyData(): void;
  loadDemoData(): void;
}
