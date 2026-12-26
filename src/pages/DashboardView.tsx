import React, { useState } from 'react';
import {
  Flame,
  CheckCircle2,
  Clock,
  BookOpen,
  Plus,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Play,
  RotateCcw,
  Code2,
  ListTodo,
  Check,
  Calendar,
  Compass,
  Filter
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getGreeting, formatDate } from '../utils/dateUtils';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { TaskCategory } from '../types';

export const DashboardView: React.FC = () => {
  const {
    userProfile,
    roadmap,
    todayTasks,
    toggleTaskComplete,
    addTaskToToday,
    deleteTodayTask,
    overallProgress,
    studyStreak,
    totalHoursStudied,
    tasksCompletedCount,
    totalTasksCount,
    setActiveView,
    setIsOnboardingOpen,
    setBreakdownTopic,
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskMinutes, setNewTaskMinutes] = useState(30);
  const [newTaskCategory, setNewTaskCategory] = useState<TaskCategory>('learning');

  const greeting = getGreeting();

  // Filter tasks
  const filteredTasks = todayTasks.filter(task => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const todayCompletedCount = todayTasks.filter(t => t.completed).length;
  const todayProgressPercent = todayTasks.length > 0 ? Math.round((todayCompletedCount / todayTasks.length) * 100) : 0;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTaskToToday(newTaskTitle.trim(), Number(newTaskMinutes) || 30, newTaskCategory);
    setNewTaskTitle('');
    setShowAddModal(false);
  };

  const getCategoryBadge = (cat: TaskCategory) => {
    switch (cat) {
      case 'learning':
        return { label: '📚 Learning', variant: 'default' as const };
      case 'practice':
        return { label: '💻 Practice', variant: 'purple' as const };
      case 'revision':
        return { label: '🔄 Revision', variant: 'warning' as const };
      case 'quiz':
        return { label: '📝 Quiz', variant: 'success' as const };
    }
  };

  // Find active topic from roadmap for quick assistance
  const activeTopic = roadmap?.phases
    ?.flatMap(p => p.topics)
    ?.find(t => t.status === 'in_progress');

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-8 animate-in fade-in duration-300">
      {/* ========================================================= */}
      {/* HEADER GREETING */}
      {/* ========================================================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 dark:border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              {greeting}
            </h1>
            <span className="text-2xl">⚡</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Let's make progress today. You're working on{' '}
            <span className="font-semibold text-slate-800 dark:text-slate-200">{roadmap.title}</span>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveView('timer')}
            icon={<Play className="w-3.5 h-3.5 fill-current" />}
          >
            Start Focus Timer
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsOnboardingOpen(true)}
            icon={<Sparkles className="w-3.5 h-3.5" />}
          >
            New Plan
          </Button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4 KEY STAT CARDS */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* 1. Overall Progress */}
        <Card hoverEffect className="relative overflow-hidden">
          <div className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Overall Progress
              </span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 dark:text-slate-100">
                {overallProgress}%
              </span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Roadmap pacing
              </span>
            </div>
            <div className="mt-3">
              <ProgressBar progress={overallProgress} color="indigo" size="sm" />
            </div>
          </div>
        </Card>

        {/* 2. Study Streak */}
        <Card hoverEffect className="relative overflow-hidden">
          <div className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Study Streak
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center">
                <Flame className="w-4 h-4 fill-amber-500" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black text-amber-500">
                {studyStreak}
              </span>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                days
              </span>
            </div>
            <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
              🔥 Best: 12 days • Keep momentum going!
            </p>
          </div>
        </Card>

        {/* 3. Hours Studied */}
        <Card hoverEffect className="relative overflow-hidden">
          <div className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Hours Studied
              </span>
              <div className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 dark:text-slate-100">
                {totalHoursStudied}
              </span>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                hours
              </span>
            </div>
            <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
              Target: {userProfile.dailyStudyHours}h daily deep work
            </p>
          </div>
        </Card>

        {/* 4. Tasks Completed */}
        <Card hoverEffect className="relative overflow-hidden">
          <div className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Tasks Completed
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 dark:text-slate-100">
                {tasksCompletedCount}
              </span>
              <span className="text-sm font-bold text-slate-400">
                /{totalTasksCount}
              </span>
            </div>
            <div className="mt-3">
              <ProgressBar
                progress={
                  totalTasksCount > 0
                    ? Math.round((tasksCompletedCount / totalTasksCount) * 100)
                    : 0
                }
                color="emerald"
                size="sm"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* ========================================================= */}
      {/* TODAY'S PLAN SECTION */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  Today's Plan
                </h2>
                <Badge variant="default" size="sm">
                  {todayCompletedCount}/{todayTasks.length} Completed
                </Badge>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Check off tasks as you finish them to log progress and maintain your streak.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Filter Tabs */}
              <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold">
                {(['all', 'pending', 'completed'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-2.5 py-1 rounded-lg capitalize transition-colors ${
                      filter === f
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowAddModal(true)}
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Task
              </Button>
            </div>
          </div>

          {/* Animated Today Progress Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <div className="flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400 mb-2">
              <span className="flex items-center gap-1.5">
                <ListTodo className="w-3.5 h-3.5 text-indigo-500" />
                Today's Daily Target
              </span>
              <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">
                {todayProgressPercent}% Complete
              </span>
            </div>
            <ProgressBar progress={todayProgressPercent} color="indigo" size="md" />
          </div>

          {/* Task Interactive Cards List */}
          <div className="space-y-3">
            {filteredTasks.length === 0 ? (
              <div className="p-8 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {filter === 'completed'
                    ? 'No tasks completed yet today'
                    : filter === 'pending'
                    ? "All tasks completed! You're in flow 🎉"
                    : 'No tasks scheduled for today'}
                </h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  {filter === 'pending'
                    ? 'Great work! Take a break or add a new challenge from your roadmap.'
                    : 'Click Add Task or break down a topic from your roadmap.'}
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveView('roadmap')}
                    icon={<Compass className="w-3.5 h-3.5" />}
                  >
                    Explore Roadmap
                  </Button>
                </div>
              </div>
            ) : (
              filteredTasks.map(task => {
                const badge = getCategoryBadge(task.category);
                return (
                  <div
                    key={task.id}
                    className={`group p-4 sm:p-5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between gap-4 ${
                      task.completed
                        ? 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-80'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Interactive Checkbox */}
                      <button
                        onClick={() => toggleTaskComplete(task.id)}
                        className={`w-6 h-6 rounded-xl border-2 flex items-center justify-center transition-all duration-200 shrink-0 ${
                          task.completed
                            ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                            : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500 hover:scale-105'
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>

                      <div className="min-w-0">
                        <h4
                          className={`text-sm sm:text-base font-semibold truncate transition-colors ${
                            task.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </h4>

                        <div className="flex flex-wrap items-center gap-2.5 mt-1.5 text-xs text-slate-500">
                          <Badge size="sm" variant={badge.variant}>
                            {badge.label}
                          </Badge>
                          <span className="flex items-center gap-1 font-medium text-slate-400">
                            <Clock className="w-3 h-3" />
                            {task.durationMinutes} minutes
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!task.completed && (
                        <button
                          onClick={() => setActiveView('timer')}
                          title="Start focus timer on this task"
                          className="px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/80 text-xs font-semibold hover:bg-indigo-100 transition-colors flex items-center gap-1"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span className="hidden sm:inline">Focus</span>
                        </button>
                      )}
                      <button
                        onClick={() => toggleTaskComplete(task.id)}
                        className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition-colors ${
                          task.completed
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        {task.completed ? 'Completed' : 'Mark Complete'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* SIDEBAR WIDGETS */}
        {/* ========================================================= */}
        <div className="space-y-6">
          {/* Active Learning Topic Card */}
          {activeTopic && (
            <Card className="border-indigo-200 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50/50 to-white dark:from-indigo-950/30 dark:to-slate-900">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="default" size="sm">
                    In Progress
                  </Badge>
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {activeTopic.progress}%
                  </span>
                </div>
                <CardTitle className="text-base mt-2">
                  {activeTopic.title}
                </CardTitle>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                  {activeTopic.description}
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <ProgressBar progress={activeTopic.progress} color="indigo" size="sm" />
                <div className="pt-2 flex flex-col gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setBreakdownTopic(activeTopic)}
                    icon={<Sparkles className="w-3.5 h-3.5" />}
                  >
                    Break down with AI
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveView('roadmap')}
                    icon={<Compass className="w-3.5 h-3.5" />}
                  >
                    View in Roadmap
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* AI Tutor Quick Card */}
          <Card className="bg-gradient-to-br from-violet-50/40 via-white to-indigo-50/30 dark:from-violet-950/30 dark:via-slate-900 dark:to-indigo-950/30">
            <div className="p-5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center mb-3 shadow-md shadow-violet-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Stuck on a concept?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4 leading-relaxed">
                Ask your AI Tutor to explain recursion, breakdown pointers, or quiz your memory with practical questions.
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setActiveView('tutor')}
                icon={<ArrowRight className="w-3.5 h-3.5" />}
                className="w-full justify-between"
              >
                Chat with AI Tutor
              </Button>
            </div>
          </Card>

          {/* Focus Timer Card */}
          <Card>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-rose-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Focus Mode
                  </span>
                </div>
                <Badge variant="warning" size="sm">Pomodoro</Badge>
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100">
                25:00
              </div>
              <p className="text-xs text-slate-400 mt-1 mb-4">
                Boost retention by working in dedicated 25-minute intervals.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setActiveView('timer')}
                icon={<Play className="w-3.5 h-3.5 fill-current" />}
                className="w-full"
              >
                Start Session
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* ========================================================= */}
      {/* QUICK ADD TASK MODAL */}
      {/* ========================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
              Add Custom Daily Task
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Schedule an actionable task into today's plan.
            </p>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Solve 3 LeetCode Stack problems"
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-indigo-500"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="180"
                    step="5"
                    value={newTaskMinutes}
                    onChange={e => setNewTaskMinutes(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    value={newTaskCategory}
                    onChange={e => setNewTaskCategory(e.target.value as TaskCategory)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="learning">📚 Learning</option>
                    <option value="practice">💻 Practice</option>
                    <option value="revision">🔄 Revision</option>
                    <option value="quiz">📝 Quiz</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Add to Today
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
