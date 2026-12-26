import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Clock,
  Trash2,
  Play,
  Check,
  Sparkles,
  BookOpen,
  Filter,
  Search
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TaskCategory } from '../types';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';

export const TasksView: React.FC = () => {
  const {
    todayTasks,
    toggleTaskComplete,
    deleteTodayTask,
    addTaskToToday,
    setActiveView,
    roadmap,
    setBreakdownTopic,
  } = useApp();

  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMinutes, setNewMinutes] = useState(30);
  const [newCategory, setNewCategory] = useState<TaskCategory>('learning');

  const filteredTasks = todayTasks.filter(t => {
    if (statusFilter === 'pending' && t.completed) return false;
    if (statusFilter === 'completed' && !t.completed) return false;
    if (filterCategory !== 'all' && t.category !== filterCategory) return false;
    if (searchQuery.trim() && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const completedCount = todayTasks.filter(t => t.completed).length;
  const progressPercent = todayTasks.length ? Math.round((completedCount / todayTasks.length) * 100) : 0;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addTaskToToday(newTitle.trim(), Number(newMinutes) || 30, newCategory);
    setNewTitle('');
    setShowAddForm(false);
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

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Today's Action Tasks
            </h1>
            <p className="text-xs text-slate-400">
              Clear your daily queue to maintain streak and advance your roadmap.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveView('roadmap')}
            icon={<Sparkles className="w-3.5 h-3.5" />}
          >
            Roadmap Breakdown
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowAddForm(true)}
            icon={<Plus className="w-3.5 h-3.5" />}
          >
            New Task
          </Button>
        </div>
      </div>

      {/* Progress Bar Card */}
      <Card className="p-5">
        <div className="flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400 mb-2">
          <span className="flex items-center gap-2">
            <span>Overall Daily Completion</span>
            <Badge variant="default" size="sm">
              {completedCount} of {todayTasks.length} Completed
            </Badge>
          </span>
          <span className="text-indigo-600 dark:text-indigo-400 font-extrabold text-sm">
            {progressPercent}%
          </span>
        </div>
        <ProgressBar progress={progressPercent} color="indigo" size="md" />
      </Card>

      {/* Controls & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search today's tasks..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Category & Status Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold">
            {(['all', 'pending', 'completed'] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 rounded-lg capitalize transition-colors ${
                  statusFilter === s
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <option value="all">All Categories</option>
            <option value="learning">📚 Learning</option>
            <option value="practice">💻 Practice</option>
            <option value="revision">🔄 Revision</option>
            <option value="quiz">📝 Quiz</option>
          </select>
        </div>
      </div>

      {/* Add Task Form (Inline Drawer) */}
      {showAddForm && (
        <Card className="p-5 border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/20 dark:bg-indigo-950/20 animate-in fade-in">
          <form onSubmit={handleAddTask} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Add Task to Today's Queue
              </h3>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-xs text-slate-400 hover:underline"
              >
                Close
              </button>
            </div>
            <div>
              <input
                type="text"
                required
                placeholder="What do you need to study or practice?"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Duration:</span>
                <input
                  type="number"
                  min="5"
                  max="180"
                  step="5"
                  value={newMinutes}
                  onChange={e => setNewMinutes(Number(e.target.value))}
                  className="w-20 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                />
                <span className="text-xs text-slate-400">minutes</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Category:</span>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as TaskCategory)}
                  className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                >
                  <option value="learning">📚 Learning</option>
                  <option value="practice">💻 Practice</option>
                  <option value="revision">🔄 Revision</option>
                  <option value="quiz">📝 Quiz</option>
                </select>
              </div>
              <div className="ml-auto flex gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Add Task
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Task Cards List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="p-10 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
            <p className="text-sm font-semibold text-slate-500">No matching tasks found.</p>
          </div>
        ) : (
          filteredTasks.map(task => {
            const badge = getCategoryBadge(task.category);
            return (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                  task.completed
                    ? 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-75'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    className={`w-6 h-6 rounded-xl border-2 flex items-center justify-center transition-colors shrink-0 ${
                      task.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="min-w-0">
                    <h4
                      className={`text-sm sm:text-base font-semibold truncate ${
                        task.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge size="sm" variant={badge.variant}>
                        {badge.label}
                      </Badge>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {task.durationMinutes} mins
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!task.completed && (
                    <button
                      onClick={() => setActiveView('timer')}
                      className="p-2 rounded-xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition-colors"
                      title="Focus on this task"
                    >
                      <Play className="w-4 h-4 fill-current" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteTodayTask(task.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors"
                    title="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
