import React, { useState } from 'react';
import {
  LayoutDashboard,
  Compass,
  CheckSquare,
  Bot,
  BarChart3,
  Timer,
  Trophy,
  Settings,
  Sparkles,
  Sun,
  Moon,
  Menu,
  X,
  Flame,
  ArrowUpRight,
  GraduationCap
} from 'lucide-react';
import { useApp, AppView } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { AchievementToast } from '../components/ui/AchievementToast';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const {
    activeView,
    setActiveView,
    userProfile,
    studyStreak,
    isDemoMode,
    setIsOnboardingOpen,
    latestUnlockedAchievement,
    dismissAchievementToast,
  } = useApp();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'roadmap', label: 'My Roadmap', icon: Compass },
    { id: 'tasks', label: "Today's Tasks", icon: CheckSquare },
    { id: 'tutor', label: 'AI Tutor', icon: Bot, badge: 'AI' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'timer', label: 'Focus Timer', icon: Timer },
    { id: 'achievements', label: 'Achievements', icon: Trophy },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (view: AppView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row text-slate-900 dark:text-slate-100 antialiased font-sans">
      {/* ========================================================= */}
      {/* DESKTOP SIDEBAR */}
      {/* ========================================================= */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800/80 p-5 shrink-0 select-none justify-between h-screen sticky top-0 z-30">
        <div>
          {/* Brand Logo */}
          <div className="flex items-center justify-between pb-6 mb-4 border-b border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setActiveView('landing')}
              className="flex items-center gap-2.5 group text-left focus:outline-none"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5 fill-white/20" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight leading-none">
                    FocusFlow
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                    AI
                  </span>
                </div>
                <span className="text-xs text-slate-400 font-medium">Smart Study Engine</span>
              </div>
            </button>
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>

          {/* Demo Mode Notice Pill */}
          {isDemoMode && (
            <div className="mb-4 p-2.5 rounded-xl bg-gradient-to-r from-indigo-500/10 to-violet-500/10 border border-indigo-200/50 dark:border-indigo-800/40 flex items-center justify-between text-xs">
              <span className="font-semibold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                Demo Mode Active
              </span>
              <button
                onClick={() => setIsOnboardingOpen(true)}
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
              >
                New Plan <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Quick Streak Card */}
          <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-500">
                <Flame className="w-4 h-4 fill-amber-500" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {studyStreak} Day Streak
                </div>
                <div className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                  {studyStreak > 0 ? "You're on fire! Keep it up" : 'Start a session today'}
                </div>
              </div>
            </div>
            <button
              onClick={() => setActiveView('timer')}
              className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 underline"
            >
              Study
            </button>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Quick Profile Card */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <div
            onClick={() => setActiveView('settings')}
            className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors group"
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm overflow-hidden">
                {userProfile.avatar ? (
                  <img src={userProfile.avatar} alt={userProfile.name} className="w-full h-full object-cover" />
                ) : (
                  userProfile.name.charAt(0)
                )}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {userProfile.name}
              </div>
              <div className="text-xs text-slate-400 truncate flex items-center gap-1">
                <GraduationCap className="w-3 h-3 text-indigo-500" />
                <span>{userProfile.currentLevel}</span>
              </div>
            </div>
            <Settings className="w-4 h-4 text-slate-400 group-hover:rotate-45 transition-transform" />
          </div>
        </div>
      </aside>

      {/* ========================================================= */}
      {/* MOBILE TOPBAR */}
      {/* ========================================================= */}
      <header className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4 sticky top-0 z-40 flex items-center justify-between">
        <button
          onClick={() => setActiveView('landing')}
          className="flex items-center gap-2 font-bold text-base"
        >
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <span>FocusFlow AI</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-[65px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md z-30 p-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-2">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-base font-semibold ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 mt-6">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setIsOnboardingOpen(true);
              }}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm shadow-md"
            >
              + Create New Study Plan
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MAIN VIEW CONTENT CONTAINER */}
      {/* ========================================================= */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-20 md:pb-0">
        {children}
      </main>

      {/* ========================================================= */}
      {/* MOBILE BOTTOM NAVIGATION BAR */}
      {/* ========================================================= */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 py-2 px-3 z-30 flex items-center justify-around">
        <button
          onClick={() => setActiveView('dashboard')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl ${
            activeView === 'dashboard' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-500'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px]">Dashboard</span>
        </button>
        <button
          onClick={() => setActiveView('roadmap')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl ${
            activeView === 'roadmap' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-500'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-[10px]">Roadmap</span>
        </button>
        <button
          onClick={() => setActiveView('tasks')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl ${
            activeView === 'tasks' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-500'
          }`}
        >
          <CheckSquare className="w-5 h-5" />
          <span className="text-[10px]">Tasks</span>
        </button>
        <button
          onClick={() => setActiveView('tutor')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl ${
            activeView === 'tutor' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-500'
          }`}
        >
          <Bot className="w-5 h-5" />
          <span className="text-[10px]">AI Tutor</span>
        </button>
        <button
          onClick={() => setActiveView('timer')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl ${
            activeView === 'timer' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-slate-500'
          }`}
        >
          <Timer className="w-5 h-5" />
          <span className="text-[10px]">Timer</span>
        </button>
      </nav>

      {/* Floating Achievement Toast */}
      <AchievementToast
        achievement={latestUnlockedAchievement}
        onDismiss={dismissAchievementToast}
      />
    </div>
  );
};
