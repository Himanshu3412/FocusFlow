import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Clock,
  GraduationCap,
  Target,
  BookOpen,
  CheckCircle2,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { aiService } from '../../services/ai/aiService';
import { UserLevel } from '../../types';
import { Button } from '../ui/Button';

export const OnboardingModal: React.FC = () => {
  const {
    isOnboardingOpen,
    setIsOnboardingOpen,
    updateRoadmap,
    updateUserProfile,
    setActiveView,
    setDemoMode,
  } = useApp();

  // Step state: 1 through 5, step 6 is generation
  const [step, setStep] = useState(1);

  // Form values
  const [goal, setGoal] = useState('C++ and Data Structures & Algorithms');
  const [level, setLevel] = useState<UserLevel>('Intermediate');
  const [dailyHours, setDailyHours] = useState<number>(3);
  const [isCustomHours, setIsCustomHours] = useState(false);
  const [customHoursInput, setCustomHoursInput] = useState('3.5');
  const [deadline, setDeadline] = useState('2026-11-30');
  const [goalType, setGoalType] = useState('Placement');

  // Loading state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStage, setGenerationStage] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOnboardingOpen) return null;

  const generationStages = [
    'Analyzing your goal & prior knowledge...',
    'Creating structured multi-phase roadmap...',
    'Breaking complex topics into daily actionable tasks...',
    'Personalizing schedule to your deadline & daily hours...',
  ];

  const popularSubjects = [
    'C++ and Data Structures & Algorithms',
    'Full Stack Web Development (React, Node, TypeScript)',
    'Python & Machine Learning Foundations',
    'System Design & Distributed Backend Architecture',
    'Mobile App Development with React Native',
    'DevOps, Docker & Kubernetes Engineering',
  ];

  const levels: { title: UserLevel; desc: string; icon: string }[] = [
    { title: 'Beginner', desc: 'Starting from scratch or early basics', icon: '🌱' },
    { title: 'Intermediate', desc: 'Familiar with core syntax and ready for real problem-solving', icon: '⚡' },
    { title: 'Advanced', desc: 'Looking for deep optimization, internals, and edge cases', icon: '🚀' },
  ];

  const hourOptions = [1, 2, 3, 4];

  const goalTypes = [
    { id: 'College exams', label: 'College Exams', icon: '🎓' },
    { id: 'Placement', label: 'Campus Placements', icon: '💼' },
    { id: 'Interview', label: 'Tech Job Interview', icon: '🏢' },
    { id: 'Competitive programming', label: 'Competitive Programming', icon: '🏆' },
    { id: 'Personal learning', label: 'Personal Project & Learning', icon: '💡' },
  ];

  const handleNext = () => {
    if (step === 1 && !goal.trim()) return;
    if (step < 5) {
      setStep(step + 1);
    } else {
      handleGenerate();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setStep(6);
    setErrorMsg(null);

    const actualDailyHours = isCustomHours ? parseFloat(customHoursInput) || 3 : dailyHours;

    // Trigger visual stage progression
    setGenerationStage(0);
    const stageTimer1 = setTimeout(() => setGenerationStage(1), 700);
    const stageTimer2 = setTimeout(() => setGenerationStage(2), 1400);
    const stageTimer3 = setTimeout(() => setGenerationStage(3), 2100);

    try {
      const result = await aiService.generateStudyPlan({
        goal,
        level,
        dailyHours: actualDailyHours,
        deadline,
        goalType,
      });

      if (result.success && result.data) {
        // Complete generation
        updateUserProfile({
          primaryGoal: goal,
          currentLevel: level,
          dailyStudyHours: actualDailyHours,
          deadline,
          goalType,
          isDemoUser: false,
        });

        updateRoadmap(result.data);
        setDemoMode(false);

        clearTimeout(stageTimer1);
        clearTimeout(stageTimer2);
        clearTimeout(stageTimer3);

        setTimeout(() => {
          setIsGenerating(false);
          setIsOnboardingOpen(false);
          setActiveView('dashboard');
        }, 800);
      } else {
        throw new Error(result.error || 'Failed to generate plan');
      }
    } catch (err: unknown) {
      clearTimeout(stageTimer1);
      clearTimeout(stageTimer2);
      clearTimeout(stageTimer3);
      setIsGenerating(false);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Something went wrong while generating your study plan. Please try again.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity"
        onClick={() => !isGenerating && setIsOnboardingOpen(false)}
      />

      {/* Modal Dialog Container */}
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl z-10 overflow-hidden">
        {/* Modal Header & Progress */}
        <div className="p-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>AI Study Plan Generator</span>
            </div>
            {!isGenerating && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                Step {step} of 5
              </span>
            )}
          </div>

          {/* Stepper indicator */}
          {!isGenerating && (
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map(i => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                    i <= step ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-slate-100 dark:bg-slate-800'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8">
          {/* ======================================================== */}
          {/* STEP 1: What do you want to learn? */}
          {/* ======================================================== */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-200">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  What do you want to learn?
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Type any skill, framework, subject, or certification.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Target Subject or Curriculum
                </label>
                <input
                  type="text"
                  value={goal}
                  onChange={e => setGoal(e.target.value)}
                  placeholder="e.g. C++ and Data Structures & Algorithms"
                  className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-base"
                  autoFocus
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-400 mb-2">
                  Or pick a popular roadmap:
                </span>
                <div className="flex flex-wrap gap-2">
                  {popularSubjects.map(sub => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setGoal(sub)}
                      className={`text-xs px-3 py-2 rounded-xl border transition-all text-left ${
                        goal === sub
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 2: Current Level */}
          {/* ======================================================== */}
          {step === 2 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-200">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  What is your current level?
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  FocusFlow will calibrate topic depth and starting prerequisites.
                </p>
              </div>

              <div className="space-y-3">
                {levels.map(lvl => (
                  <div
                    key={lvl.title}
                    onClick={() => setLevel(lvl.title)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-4 ${
                      level === lvl.title
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="text-2xl">{lvl.icon}</div>
                    <div className="flex-1">
                      <div className="font-bold text-slate-900 dark:text-slate-100 text-base">
                        {lvl.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {lvl.desc}
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        level === lvl.title
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {level === lvl.title && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 3: Daily Study Time */}
          {/* ======================================================== */}
          {step === 3 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-200">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  How much time can you study?
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  We will design daily bite-sized tasks that comfortably fit your schedule.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {hourOptions.map(h => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => {
                      setDailyHours(h);
                      setIsCustomHours(false);
                    }}
                    className={`p-4 rounded-2xl border-2 font-bold text-center transition-all ${
                      !isCustomHours && dailyHours === h
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xl mb-1">{h} {h === 1 ? 'hour' : 'hours'}/day</div>
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      {h * 7} hours / week
                    </span>
                  </button>
                ))}
              </div>

              {/* Custom input toggle */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Custom daily hours:
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="12"
                      value={customHoursInput}
                      onChange={e => {
                        setCustomHoursInput(e.target.value);
                        setIsCustomHours(true);
                      }}
                      onFocus={() => setIsCustomHours(true)}
                      className="w-20 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-center font-bold text-sm"
                    />
                    <span className="text-xs text-slate-500">hours/day</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 4: Target Deadline */}
          {/* ======================================================== */}
          {step === 4 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-200">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                  <Calendar className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  What is your deadline?
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  FocusFlow will pace each phase so you finish before your target date.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Target Completion Date
                </label>
                <input
                  type="date"
                  value={deadline}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => setDeadline(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 font-semibold text-base focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Quick Presets */}
              <div className="flex gap-2">
                {[
                  { label: '1 Month', days: 30 },
                  { label: '2 Months', days: 60 },
                  { label: '3 Months', days: 90 },
                  { label: '6 Months', days: 180 },
                ].map(p => {
                  const target = new Date();
                  target.setDate(target.getDate() + p.days);
                  const str = target.toISOString().split('T')[0];
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setDeadline(str)}
                      className={`flex-1 py-2 px-3 text-xs rounded-xl border font-semibold transition-all ${
                        deadline === str
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 5: What's your goal? */}
          {/* ======================================================== */}
          {step === 5 && !isGenerating && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-200">
              <div>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  What is your primary goal?
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  We tailor theory vs. hands-on problem solving based on your target outcome.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {goalTypes.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoalType(g.id)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-3 ${
                      goalType === g.id
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-2xl">{g.icon}</span>
                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                      {g.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 6: AI GENERATION SEQUENCE */}
          {/* ======================================================== */}
          {step === 6 && (
            <div className="py-8 px-4 text-center space-y-6 animate-in fade-in duration-300">
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 rounded-3xl bg-indigo-500/20 animate-ping" />
                <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-xl shadow-indigo-500/30">
                  <Sparkles className="w-10 h-10 animate-pulse" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  Synthesizing Personalized Curriculum
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Calibrating {goal} for {level} level
                </p>
              </div>

              {/* Progress items */}
              <div className="max-w-md mx-auto space-y-3 text-left">
                {generationStages.map((stg, idx) => {
                  const isDone = idx < generationStage;
                  const isCurrent = idx === generationStage;
                  return (
                    <div
                      key={stg}
                      className={`flex items-center gap-3 p-3 rounded-2xl border transition-all duration-300 ${
                        isDone
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300'
                          : isCurrent
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300'
                          : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/50 dark:border-slate-800 text-slate-400'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : isCurrent ? (
                        <Loader2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-spin shrink-0" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 shrink-0" />
                      )}
                      <span className="text-xs font-semibold">{stg}</span>
                    </div>
                  );
                })}
              </div>

              {errorMsg && (
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2 text-left">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        {!isGenerating && (
          <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            {step > 1 ? (
              <Button
                variant="outline"
                size="md"
                onClick={handleBack}
                icon={<ArrowLeft className="w-4 h-4" />}
              >
                Back
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="md"
                onClick={() => setIsOnboardingOpen(false)}
              >
                Cancel
              </Button>
            )}

            <Button
              variant="primary"
              size="md"
              onClick={handleNext}
              icon={
                step === 5 ? (
                  <Sparkles className="w-4 h-4" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )
              }
            >
              {step === 5 ? 'Generate Plan ✨' : 'Continue'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
