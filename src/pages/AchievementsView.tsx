import React, { useState } from 'react';
import { Trophy, Award, Sparkles, CheckCircle2, Lock, Star, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';

export const AchievementsView: React.FC = () => {
  const { achievements } = useApp();
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const completionPercentage =
    achievements.length > 0 ? Math.round((unlockedCount / achievements.length) * 100) : 0;

  const filteredAchievements = achievements.filter(a => {
    if (filter === 'unlocked') return a.unlocked;
    if (filter === 'locked') return !a.unlocked;
    return true;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center shadow-sm">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Achievements & Badges
            </h1>
            <p className="text-xs text-slate-400">
              Celebrate study milestones, consistency streaks, and curriculum mastery.
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold self-start sm:self-center">
          {(['all', 'unlocked', 'locked'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${
                filter === f
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Progress Overview Card */}
      <Card className="p-6 bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-indigo-500/10 border-amber-300/40 dark:border-amber-700/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-white flex items-center justify-center text-2xl shadow-lg shadow-amber-500/20">
              🏆
            </div>
            <div>
              <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                Collector Progress: {unlockedCount} of {achievements.length} Unlocked
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Every study session and completed task brings you closer to 100% completion.
              </p>
            </div>
          </div>
          <div className="text-right sm:min-w-[140px]">
            <span className="text-2xl font-black text-amber-500">{completionPercentage}%</span>
            <ProgressBar progress={completionPercentage} color="amber" size="sm" className="mt-1" />
          </div>
        </div>
      </Card>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAchievements.map(item => {
          const percent = Math.min(100, Math.round((item.progress / item.maxProgress) * 100));

          return (
            <Card
              key={item.id}
              className={`p-5 transition-all duration-200 ${
                item.unlocked
                  ? 'border-amber-300/80 dark:border-amber-600/40 bg-white dark:bg-slate-900 shadow-md shadow-amber-500/5'
                  : 'border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 opacity-70'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Icon Circle */}
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-sm transition-transform ${
                    item.unlocked
                      ? 'bg-gradient-to-tr from-amber-400 to-yellow-300 text-white shadow-amber-400/20 scale-105'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  {item.unlocked ? item.icon : <Lock className="w-5 h-5 text-slate-400" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                      {item.title}
                    </h3>
                    {item.unlocked ? (
                      <Badge variant="warning" size="sm">
                        Unlocked ✓
                      </Badge>
                    ) : (
                      <span className="text-[11px] font-bold text-slate-400">
                        {item.progress} / {item.maxProgress}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Progress Bar for Locked */}
                  {!item.unlocked ? (
                    <div className="mt-3">
                      <ProgressBar progress={percent} color="indigo" size="sm" />
                    </div>
                  ) : item.unlockedAt ? (
                    <div className="mt-2 text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                      Unlocked on {new Date(item.unlockedAt).toLocaleDateString()}
                    </div>
                  ) : null}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
