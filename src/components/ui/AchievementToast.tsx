import React, { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import { Achievement } from '../../types';

interface AchievementToastProps {
  achievement: Achievement | null;
  onDismiss: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({ achievement, onDismiss }) => {
  useEffect(() => {
    if (achievement) {
      const timer = setTimeout(() => {
        onDismiss();
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [achievement, onDismiss]);

  if (!achievement) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
      <div className="flex items-center gap-4 bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-600/50 shadow-xl shadow-amber-500/10 rounded-2xl p-4 pr-5 max-w-md ring-4 ring-amber-500/10">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-2xl shadow-md shadow-amber-500/20 shrink-0">
          {achievement.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-0.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Achievement Unlocked!</span>
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
            {achievement.title}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
            {achievement.description}
          </p>
        </div>
        <button
          onClick={onDismiss}
          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
