import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  UserProfile,
  Roadmap,
  Task,
  StudySession,
  Achievement,
  ChatMessage,
  Topic,
} from '../types';
import { storageService } from '../services/storage/localStorageService';
import { calculateStreak } from '../utils/dateUtils';
import { sound } from '../utils/sound';

export type AppView =
  | 'landing'
  | 'dashboard'
  | 'roadmap'
  | 'tasks'
  | 'tutor'
  | 'analytics'
  | 'timer'
  | 'achievements'
  | 'settings';

interface AppContextType {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  userProfile: UserProfile;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  roadmap: Roadmap;
  updateRoadmap: (newRoadmap: Roadmap) => void;
  todayTasks: Task[];
  toggleTaskComplete: (taskId: string) => void;
  addTaskToToday: (title: string, durationMinutes: number, category?: Task['category']) => void;
  addTasksToToday: (tasks: Task[]) => void;
  deleteTodayTask: (taskId: string) => void;
  studySessions: StudySession[];
  recordStudySession: (minutes: number, taskTitle?: string, mode?: 'pomodoro' | 'custom') => void;
  achievements: Achievement[];
  latestUnlockedAchievement: Achievement | null;
  dismissAchievementToast: () => void;
  chatMessages: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
  clearChatHistory: () => void;
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  isDemoMode: boolean;
  setDemoMode: (isDemo: boolean) => void;
  loadDemoData: () => void;
  resetAllData: () => void;
  breakdownTopic: Topic | null;
  setBreakdownTopic: (topic: Topic | null) => void;
  // Computed stats
  overallProgress: number;
  studyStreak: number;
  totalHoursStudied: number;
  tasksCompletedCount: number;
  totalTasksCount: number;
}

const calculateTaskStats = (roadmap: Roadmap, todayTasks: Task[]) => {
  const roadmapTasks = roadmap.phases.flatMap(phase => phase.topics.flatMap(topic => topic.tasks));
  const roadmapTaskIds = new Set(roadmapTasks.map(task => task.id));
  const customTasks = todayTasks.filter(task => task.topicId === 'custom' || !roadmapTaskIds.has(task.id));
  const allTasks = [...roadmapTasks, ...customTasks];

  return {
    completed: allTasks.filter(task => task.completed).length,
    total: allTasks.length,
  };
};

const calculateRoadmapProgress = (roadmap: Roadmap) => {
  const topics = roadmap.phases.flatMap(phase => phase.topics);
  if (topics.length === 0) return 0;
  return Math.round(topics.reduce((sum, topic) => sum + topic.progress, 0) / topics.length);
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeView, setActiveView] = useState<AppView>('landing');
  const [userProfile, setUserProfile] = useState<UserProfile>(() => storageService.getUserProfile()!);
  const [roadmap, setRoadmap] = useState<Roadmap>(() => storageService.getRoadmap()!);
  const [todayTasks, setTodayTasks] = useState<Task[]>(() => storageService.getTodayTasks());
  const [studySessions, setStudySessions] = useState<StudySession[]>(() => storageService.getStudySessions());
  const [achievements, setAchievements] = useState<Achievement[]>(() => storageService.getAchievements());
  const [latestUnlockedAchievement, setLatestUnlockedAchievement] = useState<Achievement | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => storageService.getChatHistory());
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => storageService.isDemoMode());
  const [breakdownTopic, setBreakdownTopic] = useState<Topic | null>(null);
  const achievementsRef = useRef<Achievement[]>(achievements);

  // Sync sound setting
  useEffect(() => {
    sound.enabled = userProfile.soundEnabled;
  }, [userProfile.soundEnabled]);

  useEffect(() => {
    achievementsRef.current = achievements;
  }, [achievements]);

  // Check achievements against current stats
  const checkAchievements = (
    currentStreak: number,
    completedTasks: number,
    hours: number,
    completedRoadmaps: number,
    sessionsCount: number
  ) => {
    const list = achievementsRef.current.map(achievement => ({ ...achievement }));
    let newlyUnlocked: Achievement | null = null;

    list.forEach(a => {
      if (a.unlocked) return;

      let shouldUnlock = false;
      let currentProg = a.progress;

      if (a.type === 'streak') {
        currentProg = currentStreak;
        if (currentStreak >= a.maxProgress) shouldUnlock = true;
      } else if (a.type === 'tasks') {
        currentProg = completedTasks;
        if (completedTasks >= a.maxProgress) shouldUnlock = true;
      } else if (a.type === 'hours') {
        currentProg = Math.floor(hours);
        if (hours >= a.maxProgress) shouldUnlock = true;
      } else if (a.type === 'roadmaps') {
        currentProg = completedRoadmaps;
        if (completedRoadmaps >= a.maxProgress) shouldUnlock = true;
      } else if (a.type === 'pomodoros') {
        currentProg = sessionsCount;
        if (sessionsCount >= a.maxProgress) shouldUnlock = true;
      }

      a.progress = Math.min(a.maxProgress, currentProg);

      if (shouldUnlock) {
        a.unlocked = true;
        a.unlockedAt = new Date().toISOString();
        newlyUnlocked = a;
      }
    });

    if (newlyUnlocked) {
      setAchievements(list);
      achievementsRef.current = list;
      storageService.saveAchievements(list);
      setLatestUnlockedAchievement(newlyUnlocked);
      sound.playAchievementFanfare();
      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.7 },
        });
      } catch {
        // ignore
      }
    } else {
      setAchievements(list);
      achievementsRef.current = list;
      storageService.saveAchievements(list);
    }
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setUserProfile(prev => {
      const updated = { ...prev, ...updates };
      storageService.saveUserProfile(updated);
      return updated;
    });
  };

  const updateRoadmap = (newRoadmap: Roadmap) => {
    setRoadmap(newRoadmap);
    storageService.saveRoadmap(newRoadmap);

    // Extract first day tasks into todayTasks
    const freshTodayTasks: Task[] = [];
    newRoadmap.phases.forEach(p => {
      p.topics.forEach(t => {
        t.tasks.forEach(tsk => {
          if (tsk.isToday) {
            freshTodayTasks.push(tsk);
          }
        });
      });
    });

    setTodayTasks(freshTodayTasks);
    storageService.saveTodayTasks(freshTodayTasks);
  };

  const toggleTaskComplete = (taskId: string) => {
    const task =
      todayTasks.find(t => t.id === taskId) ||
      roadmap.phases.flatMap(p => p.topics).flatMap(t => t.tasks).find(t => t.id === taskId);
    if (!task) return;

    const nextCompleted = !task.completed;
    const updated = storageService.updateTask(taskId, {
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date().toISOString() : undefined,
    });

    if (updated) {
      const syncedTodayTasks = storageService.getTodayTasks();
      setTodayTasks(syncedTodayTasks);

      // Also reload roadmap state so progress bars sync
      const syncedRoadmap = storageService.getRoadmap();
      if (syncedRoadmap) {
        setRoadmap(syncedRoadmap);
      }

      if (nextCompleted) {
        sound.playTaskComplete();
        // Check if all today's tasks completed for celebration
        const allDone = syncedTodayTasks.every(t => t.completed);
        if (allDone && syncedTodayTasks.length > 0) {
          try {
            confetti({
              particleCount: 40,
              spread: 60,
              origin: { y: 0.6 },
            });
          } catch {
            // ignore
          }
        }

        // Trigger achievements evaluation
        const streak = calculateStreak(studySessions);
        const totalMinutes = studySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
        const hours = totalMinutes / 60;
        const taskStats = calculateTaskStats(syncedRoadmap || roadmap, syncedTodayTasks);
        checkAchievements(
          streak,
          taskStats.completed,
          hours,
          calculateRoadmapProgress(syncedRoadmap || roadmap),
          studySessions.length
        );
      }
    }
  };

  const addTaskToToday = (title: string, durationMinutes: number, category: Task['category'] = 'learning') => {
    const newTask: Task = {
      id: `custom-task-${Date.now()}`,
      topicId: 'custom',
      title,
      category,
      durationMinutes,
      completed: false,
      isToday: true,
      stepNumber: todayTasks.length + 1,
    };
    const updated = [newTask, ...todayTasks];
    setTodayTasks(updated);
    storageService.saveTodayTasks(updated);
  };

  const addTasksToToday = (newTasks: Task[]) => {
    const updated = [...newTasks, ...todayTasks];
    setTodayTasks(updated);
    storageService.saveTodayTasks(updated);
  };

  const deleteTodayTask = (taskId: string) => {
    const updated = todayTasks.filter(t => t.id !== taskId);
    setTodayTasks(updated);
    storageService.saveTodayTasks(updated);
  };

  const recordStudySession = (minutes: number, taskTitle?: string, mode: 'pomodoro' | 'custom' = 'pomodoro') => {
    const newSession: StudySession = {
      id: `session-${Date.now()}`,
      date: new Date().toISOString(),
      durationMinutes: minutes,
      taskTitle: taskTitle || 'Focused Study Session',
      mode,
    };

    storageService.addStudySession(newSession);
    const updatedSessions = [newSession, ...studySessions];
    setStudySessions(updatedSessions);

    // Recalculate streak & hours
    const currentStreak = calculateStreak(updatedSessions);
    const totalMinutes = updatedSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const hours = totalMinutes / 60;
    const taskStats = calculateTaskStats(roadmap, todayTasks);
    checkAchievements(
      currentStreak,
      taskStats.completed,
      hours,
      calculateRoadmapProgress(roadmap),
      updatedSessions.length
    );
  };

  const dismissAchievementToast = () => {
    setLatestUnlockedAchievement(null);
  };

  const addChatMessage = (msg: ChatMessage) => {
    setChatMessages(prev => {
      const updated = [...prev, msg];
      storageService.saveChatHistory(updated);
      return updated;
    });
  };

  const clearChatHistory = () => {
    setChatMessages([]);
    storageService.saveChatHistory([]);
  };

  const setDemoMode = (isDemo: boolean) => {
    storageService.setDemoMode(isDemo);
    setIsDemoMode(isDemo);
  };

  const loadDemoData = () => {
    storageService.loadDemoData();
    setUserProfile(storageService.getUserProfile()!);
    setRoadmap(storageService.getRoadmap()!);
    setTodayTasks(storageService.getTodayTasks());
    setStudySessions(storageService.getStudySessions());
    setAchievements(storageService.getAchievements());
    setChatMessages(storageService.getChatHistory());
    setIsDemoMode(true);
    setActiveView('dashboard');
  };

  const resetAllData = () => {
    storageService.initializeEmptyData();
    setUserProfile(storageService.getUserProfile()!);
    setRoadmap(storageService.getRoadmap()!);
    setTodayTasks(storageService.getTodayTasks());
    setStudySessions(storageService.getStudySessions());
    setAchievements(storageService.getAchievements());
    setChatMessages(storageService.getChatHistory());
    setIsDemoMode(false);
    setLatestUnlockedAchievement(null);
    setBreakdownTopic(null);
    setActiveView('dashboard');
  };

  // --- Computed Stats ---
  // Roadmap overall progress
  const overallProgress = calculateRoadmapProgress(roadmap);

  // Study streak
  const studyStreak = calculateStreak(studySessions);

  // Total Hours
  const totalMins = studySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const totalHoursStudied = Number((totalMins / 60).toFixed(1));

  // Tasks counts
  const taskStats = calculateTaskStats(roadmap, todayTasks);
  const tasksCompletedCount = taskStats.completed;
  const totalTasksCount = taskStats.total;

  return (
    <AppContext.Provider
      value={{
        activeView,
        setActiveView,
        userProfile,
        updateUserProfile,
        roadmap,
        updateRoadmap,
        todayTasks,
        toggleTaskComplete,
        addTaskToToday,
        addTasksToToday,
        deleteTodayTask,
        studySessions,
        recordStudySession,
        achievements,
        latestUnlockedAchievement,
        dismissAchievementToast,
        chatMessages,
        addChatMessage,
        clearChatHistory,
        isOnboardingOpen,
        setIsOnboardingOpen,
        isDemoMode,
        setDemoMode,
        loadDemoData,
        resetAllData,
        breakdownTopic,
        setBreakdownTopic,
        overallProgress,
        studyStreak,
        totalHoursStudied,
        tasksCompletedCount,
        totalTasksCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
};
