import { IStorageService } from './storageInterface';
import { UserProfile, Roadmap, Task, StudySession, Achievement, ChatMessage } from '../../types';
import { DEMO_USER, DEMO_ROADMAP, DEMO_TASKS, DEMO_SESSIONS, DEMO_ACHIEVEMENTS, DEMO_CHAT_MESSAGES } from '../../data/demoData';

const KEYS = {
  USER_PROFILE: 'focusflow_user_profile',
  ROADMAP: 'focusflow_roadmap',
  TODAY_TASKS: 'focusflow_today_tasks',
  STUDY_SESSIONS: 'focusflow_study_sessions',
  ACHIEVEMENTS: 'focusflow_achievements',
  CHAT_HISTORY: 'focusflow_chat_history',
  IS_DEMO: 'focusflow_is_demo',
};

const EMPTY_PROFILE: UserProfile = {
  name: 'Student',
  currentLevel: 'Beginner',
  dailyStudyHours: 3,
  deadline: '',
  primaryGoal: '',
  goalType: 'Personal learning',
  theme: 'system',
  soundEnabled: true,
  notificationsEnabled: true,
  aiProvider: 'demo',
  isDemoUser: false,
};

const createEmptyRoadmap = (): Roadmap => ({
  id: `roadmap-${Date.now()}`,
  title: 'My Study Roadmap',
  goal: '',
  level: 'Beginner',
  dailyHours: 3,
  deadline: '',
  goalType: 'Personal learning',
  phases: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

class LocalStorageService implements IStorageService {
  private getStored<T>(key: string): T | null {
    try {
      const data = localStorage.getItem(key);
      if (data === null) return null;
      return JSON.parse(data) as T;
    } catch {
      return null;
    }
  }

  private safeGet<T>(key: string, fallback: T): T {
    const value = this.getStored<T>(key);
    return value === null ? fallback : value;
  }

  private safeSet<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Failed to persist key ${key} to localStorage:`, e);
    }
  }

  getUserProfile(): UserProfile | null {
    const profile = this.getStored<UserProfile>(KEYS.USER_PROFILE);
    if (!profile) {
      // Default to demo user if not set yet
      this.saveUserProfile(DEMO_USER);
      return DEMO_USER;
    }

    if (profile.apiKey) {
      const secureProfile = { ...profile };
      delete secureProfile.apiKey;
      this.saveUserProfile(secureProfile);
      return secureProfile;
    }

    return profile;
  }

  saveUserProfile(profile: UserProfile): void {
    this.safeSet(KEYS.USER_PROFILE, profile);
  }

  getRoadmap(): Roadmap | null {
    const roadmap = this.getStored<Roadmap>(KEYS.ROADMAP);
    if (!roadmap) {
      this.saveRoadmap(DEMO_ROADMAP);
      return DEMO_ROADMAP;
    }
    return roadmap;
  }

  saveRoadmap(roadmap: Roadmap): void {
    this.safeSet(KEYS.ROADMAP, roadmap);
  }

  getTodayTasks(): Task[] {
    const tasks = this.getStored<Task[]>(KEYS.TODAY_TASKS);
    if (tasks === null) {
      this.saveTodayTasks(DEMO_TASKS);
      return DEMO_TASKS;
    }
    return tasks;
  }

  saveTodayTasks(tasks: Task[]): void {
    this.safeSet(KEYS.TODAY_TASKS, tasks);
  }

  updateTask(taskId: string, updates: Partial<Task>): Task | null {
    let updatedTask: Task | null = null;
    const todayTasks = this.getStored<Task[]>(KEYS.TODAY_TASKS);

    if (todayTasks !== null) {
      const index = todayTasks.findIndex(t => t.id === taskId);
      if (index !== -1) {
        updatedTask = { ...todayTasks[index], ...updates };
        todayTasks[index] = updatedTask;
        this.saveTodayTasks(todayTasks);
      }
    }

    // Also sync with roadmap topic tasks if applicable
    const roadmap = this.getStored<Roadmap>(KEYS.ROADMAP);
    if (roadmap) {
      let changed = false;
      roadmap.phases.forEach(phase => {
        phase.topics.forEach(topic => {
          const tIdx = topic.tasks.findIndex(t => t.id === taskId);
          if (tIdx !== -1) {
            const updatedRoadmapTask = { ...topic.tasks[tIdx], ...updates };
            topic.tasks[tIdx] = updatedRoadmapTask;
            updatedTask = updatedRoadmapTask;
            // Recompute topic progress
            const completedCount = topic.tasks.filter(t => t.completed).length;
            topic.progress = topic.tasks.length ? Math.round((completedCount / topic.tasks.length) * 100) : 0;
            if (topic.progress === 100) topic.status = 'completed';
            else if (topic.progress > 0) topic.status = 'in_progress';
            else topic.status = 'upcoming';
            changed = true;
          }
        });
      });
      if (changed) {
        roadmap.updatedAt = new Date().toISOString();
        this.saveRoadmap(roadmap);
      }
    }

    return updatedTask;
  }

  getStudySessions(): StudySession[] {
    const sessions = this.getStored<StudySession[]>(KEYS.STUDY_SESSIONS);
    if (sessions === null) {
      this.safeSet(KEYS.STUDY_SESSIONS, DEMO_SESSIONS);
      return DEMO_SESSIONS;
    }
    return sessions;
  }

  addStudySession(session: StudySession): void {
    const sessions = this.getStudySessions();
    sessions.unshift(session);
    this.safeSet(KEYS.STUDY_SESSIONS, sessions);
  }

  getAchievements(): Achievement[] {
    const achievements = this.getStored<Achievement[]>(KEYS.ACHIEVEMENTS);
    if (achievements === null) {
      this.saveAchievements(DEMO_ACHIEVEMENTS);
      return DEMO_ACHIEVEMENTS;
    }
    return achievements;
  }

  saveAchievements(achievements: Achievement[]): void {
    this.safeSet(KEYS.ACHIEVEMENTS, achievements);
  }

  unlockAchievement(achievementId: string): Achievement | null {
    const achievements = this.getAchievements();
    const item = achievements.find(a => a.id === achievementId);
    if (item && !item.unlocked) {
      item.unlocked = true;
      item.unlockedAt = new Date().toISOString();
      item.progress = item.maxProgress;
      this.saveAchievements(achievements);
      return item;
    }
    return null;
  }

  getChatHistory(): ChatMessage[] {
    const history = this.getStored<ChatMessage[]>(KEYS.CHAT_HISTORY);
    if (history === null) {
      this.saveChatHistory(DEMO_CHAT_MESSAGES);
      return DEMO_CHAT_MESSAGES;
    }
    return history;
  }

  saveChatHistory(messages: ChatMessage[]): void {
    this.safeSet(KEYS.CHAT_HISTORY, messages);
  }

  addChatMessage(message: ChatMessage): void {
    const history = this.getChatHistory();
    history.push(message);
    this.saveChatHistory(history);
  }

  isDemoMode(): boolean {
    return this.safeGet<boolean>(KEYS.IS_DEMO, true);
  }

  setDemoMode(isDemo: boolean): void {
    this.safeSet(KEYS.IS_DEMO, isDemo);
  }

  clearAll(): void {
    try {
      localStorage.removeItem(KEYS.USER_PROFILE);
      localStorage.removeItem(KEYS.ROADMAP);
      localStorage.removeItem(KEYS.TODAY_TASKS);
      localStorage.removeItem(KEYS.STUDY_SESSIONS);
      localStorage.removeItem(KEYS.ACHIEVEMENTS);
      localStorage.removeItem(KEYS.CHAT_HISTORY);
      localStorage.removeItem(KEYS.IS_DEMO);
    } catch (e) {
      console.error('Failed to clear storage:', e);
    }
  }

  initializeEmptyData(): void {
    this.clearAll();
    this.saveUserProfile(EMPTY_PROFILE);
    this.saveRoadmap(createEmptyRoadmap());
    this.saveTodayTasks([]);
    this.safeSet(KEYS.STUDY_SESSIONS, []);
    this.saveAchievements([]);
    this.saveChatHistory([]);
    this.setDemoMode(false);
  }

  loadDemoData(): void {
    this.saveUserProfile(DEMO_USER);
    this.saveRoadmap(DEMO_ROADMAP);
    this.saveTodayTasks(DEMO_TASKS);
    this.safeSet(KEYS.STUDY_SESSIONS, DEMO_SESSIONS);
    this.saveAchievements(DEMO_ACHIEVEMENTS);
    this.saveChatHistory(DEMO_CHAT_MESSAGES);
    this.setDemoMode(true);
  }
}

export const storageService = new LocalStorageService();
