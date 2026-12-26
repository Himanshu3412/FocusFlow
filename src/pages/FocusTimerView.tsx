import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  CheckCircle2,
  ListTodo,
  Award,
  Clock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { sound } from '../utils/sound';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';

export const FocusTimerView: React.FC = () => {
  const { todayTasks, recordStudySession, userProfile, updateUserProfile } = useApp();

  const [selectedDuration, setSelectedDuration] = useState<number>(25); // in minutes
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60); // in seconds
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customMinutesInput, setCustomMinutesInput] = useState('40');
  const [linkedTaskId, setLinkedTaskId] = useState<string>('');
  const [showCelebration, setShowCelebration] = useState(false);

  const timerRef = useRef<number | null>(null);
  const completionHandledRef = useRef(false);

  // When selectedDuration changes and timer is not running, reset timeLeft
  const changeDuration = (mins: number) => {
    setIsRunning(false);
    completionHandledRef.current = false;
    setSelectedDuration(mins);
    setTimeLeft(mins * 60);
  };

  const handleTimerComplete = useCallback(() => {
    if (completionHandledRef.current) return;
    completionHandledRef.current = true;

    setIsRunning(false);
    sound.playTimerDone();
    try {
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch {
      // Confetti is decorative and may be unavailable.
    }

    const linkedTask = todayTasks.find(t => t.id === linkedTaskId);
    const sessionTitle = linkedTask ? linkedTask.title : 'Deep Focus Session';

    recordStudySession(selectedDuration, sessionTitle, 'pomodoro');
    setShowCelebration(true);
  }, [linkedTaskId, recordStudySession, selectedDuration, todayTasks]);

  // Timer tick effect
  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [handleTimerComplete, isRunning]);

  const handleReset = () => {
    setIsRunning(false);
    completionHandledRef.current = false;
    setTimeLeft(selectedDuration * 60);
  };

  const handleTogglePlay = () => {
    if (!isRunning && timeLeft === 0) {
      completionHandledRef.current = false;
      setTimeLeft(selectedDuration * 60);
    }
    setIsRunning(!isRunning);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Calculate SVG circle progress
  const totalSeconds = selectedDuration * 60;
  const progressPercent = ((totalSeconds - timeLeft) / totalSeconds) * 100;
  const radius = 130;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  const handleApplyCustomMinutes = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customMinutesInput, 10);
    if (val > 0 && val <= 180) {
      changeDuration(val);
      setIsCustomModalOpen(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto w-full space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Focus Timer
            </h1>
            <p className="text-xs text-slate-400">
              Pomodoro intervals designed to maintain peak attention and flow.
            </p>
          </div>
        </div>

        <button
          onClick={() => updateUserProfile({ soundEnabled: !userProfile.soundEnabled })}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {userProfile.soundEnabled ? (
            <>
              <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Sound On</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              <span>Muted</span>
            </>
          )}
        </button>
      </div>

      {/* Main Timer Display */}
      <div className="flex flex-col items-center justify-center space-y-8 py-6">
        {/* Presets Row */}
        <div className="flex flex-wrap items-center justify-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800">
          <button
            onClick={() => changeDuration(25)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedDuration === 25
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            25 min (Standard)
          </button>
          <button
            onClick={() => changeDuration(50)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedDuration === 50
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            50 min (Deep Work)
          </button>
          <button
            onClick={() => setIsCustomModalOpen(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedDuration !== 25 && selectedDuration !== 50
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            {selectedDuration !== 25 && selectedDuration !== 50 ? `${selectedDuration} min (Custom)` : 'Custom...'}
          </button>
        </div>

        {/* Circular Progress Ring with Digital Time */}
        <div className="relative flex items-center justify-center">
          <svg className="w-72 h-72 sm:w-80 sm:h-80 -rotate-90 transform">
            {/* Background Track Circle */}
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="12"
              fill="transparent"
            />
            {/* Animated Progress Circle */}
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              className="stroke-indigo-600 dark:stroke-indigo-500 transition-all duration-1000 ease-linear"
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Time text centered inside circle */}
          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-slate-100 tracking-tight font-mono">
              {formattedTime}
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mt-2">
              {isRunning ? 'Flowing...' : timeLeft === 0 ? 'Completed' : 'Paused'}
            </span>
          </div>
        </div>

        {/* Timer Control Buttons */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="lg"
            onClick={handleReset}
            icon={<RotateCcw className="w-5 h-5" />}
          >
            Reset
          </Button>

          <Button
            variant="primary"
            size="lg"
            onClick={handleTogglePlay}
            icon={isRunning ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
            className="px-8 shadow-xl shadow-indigo-600/30 text-lg"
          >
            {isRunning ? 'Pause' : 'Start Focus'}
          </Button>
        </div>

        {/* Link Session to a specific Today's Task */}
        <div className="w-full max-w-md p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-left space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <ListTodo className="w-3.5 h-3.5 text-indigo-500" />
              Link to Today's Task (Optional)
            </span>
            {linkedTaskId && (
              <button
                onClick={() => setLinkedTaskId('')}
                className="text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          <select
            value={linkedTaskId}
            onChange={e => setLinkedTaskId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-medium outline-none"
          >
            <option value="">-- Focus without linking to a specific task --</option>
            {todayTasks.map(t => (
              <option key={t.id} value={t.id}>
                {t.completed ? '✓ ' : '☐ '} {t.title} ({t.durationMinutes}m)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ========================================================= */}
      {/* CELEBRATION MODAL WHEN TIMER FINISHES */}
      {/* ========================================================= */}
      <Modal
        isOpen={showCelebration}
        onClose={() => setShowCelebration(false)}
        maxWidth="md"
      >
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center text-3xl mx-auto shadow-xl shadow-emerald-500/30 animate-bounce">
            🎉
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100">
            Great work! 🎉
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
            You just completed a {selectedDuration}-minute focused study session.
          </p>
          <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            ✓ Added +{selectedDuration} minutes to your study analytics and streak!
          </div>
          <div className="pt-2 flex justify-center">
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setShowCelebration(false);
                handleReset();
              }}
            >
              Continue Progress
            </Button>
          </div>
        </div>
      </Modal>

      {/* Custom Duration Modal */}
      <Modal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        title="Custom Session Duration"
        description="Set a target time between 1 and 180 minutes."
        maxWidth="sm"
      >
        <form onSubmit={handleApplyCustomMinutes} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Minutes
            </label>
            <input
              type="number"
              min="1"
              max="180"
              required
              value={customMinutesInput}
              onChange={e => setCustomMinutesInput(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-lg text-center"
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsCustomModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Set Duration
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
