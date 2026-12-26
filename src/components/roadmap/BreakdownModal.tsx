import React, { useState, useEffect } from 'react';
import { Sparkles, Clock, CheckCircle2, Plus, Loader2, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { aiService } from '../../services/ai/aiService';
import { Task } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export const BreakdownModal: React.FC = () => {
  const { breakdownTopic, setBreakdownTopic, addTasksToToday, userProfile, setActiveView } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!breakdownTopic) {
      setTasks([]);
      setSelectedTaskIds(new Set());
      setError(null);
      return;
    }

    const fetchBreakdown = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await aiService.breakDownTopic({
          topicTitle: breakdownTopic.title,
          topicDescription: breakdownTopic.description,
          userLevel: userProfile.currentLevel,
          dailyHours: userProfile.dailyStudyHours,
        });

        if (res.success && res.data) {
          setTasks(res.data.tasks);
          // Pre-select all generated tasks
          setSelectedTaskIds(new Set(res.data.tasks.map(t => t.id)));
        } else {
          setError(res.error || 'Failed to break down topic');
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBreakdown();
  }, [breakdownTopic, userProfile]);

  if (!breakdownTopic) return null;

  const toggleSelect = (id: string) => {
    const next = new Set(selectedTaskIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedTaskIds(next);
  };

  const handleAddSelectedToToday = () => {
    const tasksToAdd = tasks.filter(t => selectedTaskIds.has(t.id));
    if (tasksToAdd.length === 0) return;

    addTasksToToday(tasksToAdd);
    setBreakdownTopic(null);
    setActiveView('tasks');
  };

  return (
    <Modal
      isOpen={!!breakdownTopic}
      onClose={() => setBreakdownTopic(null)}
      title="AI Task Breakdown"
      description={`Deconstructing "${breakdownTopic.title}" into bite-sized actionable steps`}
      maxWidth="lg"
    >
      <div className="space-y-5">
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 animate-ping absolute inset-0" />
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white relative shadow-lg shadow-indigo-500/30">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            </div>
            <div className="text-base font-bold text-slate-800 dark:text-slate-200">
              Breaking down topic with AI...
            </div>
            <p className="text-xs text-slate-400 max-w-xs">
              Calculating cognitive load, estimating realistic minutes, and ordering prerequisites.
            </p>
          </div>
        ) : error ? (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center gap-3 text-rose-700 dark:text-rose-300 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{tasks.length} Micro-steps generated</span>
              <button
                type="button"
                onClick={() => {
                  if (selectedTaskIds.size === tasks.length) setSelectedTaskIds(new Set());
                  else setSelectedTaskIds(new Set(tasks.map(t => t.id)));
                }}
                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
              >
                {selectedTaskIds.size === tasks.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {tasks.map((task, index) => {
                const isSelected = selectedTaskIds.has(task.id);
                return (
                  <div
                    key={task.id}
                    onClick={() => toggleSelect(task.id)}
                    className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-3 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/30'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-4 h-4" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold text-slate-400">
                          Step {index + 1}
                        </span>
                        <Badge
                          size="sm"
                          variant={
                            task.category === 'practice'
                              ? 'purple'
                              : task.category === 'learning'
                              ? 'default'
                              : 'slate'
                          }
                        >
                          {task.category}
                        </Badge>
                      </div>
                      <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {task.title}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{task.durationMinutes}m</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">
                {selectedTaskIds.size} of {tasks.length} steps selected
              </span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setBreakdownTopic(null)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleAddSelectedToToday}
                  disabled={selectedTaskIds.size === 0}
                  icon={<Plus className="w-4 h-4" />}
                >
                  Add to Today's Plan
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
