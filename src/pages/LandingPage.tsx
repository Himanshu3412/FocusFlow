import React from 'react';
import {
  Sparkles,
  ArrowRight,
  Compass,
  CheckSquare,
  Bot,
  BarChart3,
  Timer,
  Flame,
  Star,
  Zap,
  Layers,
  Award,
  Play,
  Sun,
  Moon,
  ShieldCheck,
  Brain
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export const LandingPage: React.FC = () => {
  const { setActiveView, setIsOnboardingOpen, loadDemoData } = useApp();
  const { theme, toggleTheme } = useTheme();

  const handleStartOnboarding = () => {
    setIsOnboardingOpen(true);
  };

  const handleTryDemo = () => {
    loadDemoData();
  };

  const features = [
    {
      icon: Compass,
      title: 'AI Study Plans',
      description: 'Dynamic multi-phase curricula generated to match your skill level, deadline, and daily hours.',
      color: 'from-blue-500 to-indigo-600',
      badge: 'Adaptive',
    },
    {
      icon: CheckSquare,
      title: 'Daily Tasks',
      description: 'Transform giant intimidating subjects into structured 20-45 minute micro-actions.',
      color: 'from-emerald-500 to-teal-600',
      badge: 'Actionable',
    },
    {
      icon: Bot,
      title: 'AI Tutor',
      description: 'Your 24/7 personal study buddy that simplifies complex algorithms, runs quizzes, and explains code.',
      color: 'from-violet-500 to-purple-600',
      badge: 'Instant Help',
    },
    {
      icon: BarChart3,
      title: 'Progress Tracking',
      description: 'Comprehensive Recharts analytics, weekly hours graphs, and topic completion visualizers.',
      color: 'from-sky-500 to-blue-600',
      badge: 'Analytics',
    },
    {
      icon: Timer,
      title: 'Focus Timer',
      description: 'Built-in Pomodoro deep work timer with auto-logging to your study metrics and streaks.',
      color: 'from-rose-500 to-pink-600',
      badge: 'Flow State',
    },
    {
      icon: Flame,
      title: 'Study Streaks',
      description: 'GitHub-style activity heatmaps, streak multipliers, and celebratory achievement unlocks.',
      color: 'from-amber-500 to-orange-600',
      badge: 'Gamified',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Tell us your goal',
      description: 'Pick any topic: DSA, Web Dev, Python ML, or college exams. State your current level and daily available hours.',
      icon: TargetIcon,
    },
    {
      step: '02',
      title: 'AI creates your roadmap',
      description: 'Our pedagogical engine synthesizes prerequisites, milestones, and time-bounded phases.',
      icon: Brain,
    },
    {
      step: '03',
      title: 'Complete daily tasks',
      description: 'Focus solely on today’s bite-sized practice and learning tasks without decision fatigue.',
      icon: CheckSquare,
    },
    {
      step: '04',
      title: 'Track your progress',
      description: 'Watch your streak soar, unlock achievements, and ask your AI tutor for help anytime.',
      icon: Award,
    },
  ];

  function TargetIcon(props: { className?: string }) {
    return <Zap {...props} />;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col antialiased selection:bg-indigo-500 selection:text-white">
      {/* ========================================================= */}
      {/* NAVBAR */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/25">
              <Sparkles className="w-5 h-5 fill-white/20" />
            </div>
            <span className="text-xl font-extrabold tracking-tight">
              FocusFlow <span className="text-indigo-600 dark:text-indigo-400">AI</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              How It Works
            </a>
            <a href="#preview" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Dashboard
            </a>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              title="Toggle theme"
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleTryDemo}
              className="hidden sm:inline-flex"
            >
              Try Demo
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleStartOnboarding}
              icon={<Sparkles className="w-3.5 h-3.5" />}
            >
              Create Study Plan
            </Button>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* HERO SECTION */}
      {/* ========================================================= */}
      <section className="relative pt-16 sm:pt-24 pb-20 overflow-hidden">
        {/* Subtle Background Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-500/10 dark:bg-indigo-600/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[250px] bg-violet-500/10 dark:bg-violet-600/15 blur-[90px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Top Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200/80 dark:border-indigo-800/80 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-8 animate-in fade-in slide-in-from-bottom-3 duration-500">
            <span className="flex h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-pulse" />
            <span>Next-Gen Study Planner Powered by AI</span>
            <span className="text-slate-400 dark:text-slate-600">|</span>
            <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">Notion + ChatGPT + Duolingo</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.1] max-w-4xl mx-auto mb-6">
            Study Smarter. <br />
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 dark:from-indigo-400 dark:via-violet-400 dark:to-purple-400 bg-clip-text text-transparent">
              Let AI Plan the Rest.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
            Create personalized learning roadmaps, organize your daily tasks, and learn faster with your AI study companion.
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-14">
            <Button
              variant="primary"
              size="lg"
              onClick={handleStartOnboarding}
              icon={<Sparkles className="w-5 h-5" />}
              className="w-full sm:w-auto shadow-xl shadow-indigo-600/25"
            >
              Create Study Plan
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={handleTryDemo}
              icon={<Play className="w-4 h-4 fill-current" />}
              className="w-full sm:w-auto"
            >
              Try Live Demo
            </Button>
          </div>

          {/* Social Proof Stats */}
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span>Loved by 10,000+ ambitious students</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Zero-Config & 100% Private Local Storage</span>
            </div>
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>94% daily streak retention</span>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* ATTRACTIVE DASHBOARD PREVIEW */}
        {/* ========================================================= */}
        <div id="preview" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 relative">
          <div className="relative rounded-3xl p-2 sm:p-4 bg-gradient-to-b from-slate-200/70 via-slate-100/50 to-slate-200/70 dark:from-slate-800/60 dark:via-slate-900/40 dark:to-slate-800/60 border border-slate-200 dark:border-slate-800 shadow-2xl">
            {/* Mock Header Controls */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-8 shadow-inner overflow-hidden text-left">
              {/* Dashboard Banner in Mock */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 mb-6 border-b border-slate-100 dark:border-slate-800 gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl sm:text-2xl font-bold">Good morning, Alex 👋</span>
                    <Badge variant="purple" size="sm">C++ & DSA</Badge>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Let's make progress today. You have 3 tasks scheduled.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 text-xs font-bold">
                    <Flame className="w-3.5 h-3.5 fill-amber-500" /> 12 Day Streak
                  </span>
                  <button
                    onClick={handleTryDemo}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 transition-colors"
                  >
                    Open Full App
                  </button>
                </div>
              </div>

              {/* 4 Stat Cards in Mock */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-400 font-medium">Overall Progress</div>
                  <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">72%</div>
                  <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">↑ 8% this week</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-400 font-medium">Study Streak</div>
                  <div className="text-2xl font-extrabold text-amber-500 mt-1">12 days</div>
                  <div className="text-[10px] text-amber-600 font-semibold mt-0.5">🔥 Personal best</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-400 font-medium">Hours Studied</div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">38.5h</div>
                  <div className="text-[10px] text-slate-400 font-semibold mt-0.5">Goal: 3.0h / day</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <div className="text-xs text-slate-400 font-medium">Tasks Completed</div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">86/120</div>
                  <div className="text-[10px] text-indigo-500 font-semibold mt-0.5">34 remaining</div>
                </div>
              </div>

              {/* Sample Interactive Task Preview */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-950/40">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Today's Actionable Schedule
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-lg border-2 border-indigo-600 bg-indigo-600 text-white flex items-center justify-center text-xs">✓</div>
                      <div>
                        <span className="text-sm font-semibold line-through text-slate-400">Understand Base Cases & Call Stack in Recursion</span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">📚 Learning</span>
                          <span className="text-[10px] text-slate-400">25 minutes</span>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-500">Done</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-lg border-2 border-slate-300 dark:border-slate-600" />
                      <div>
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Solve Array Two Pointers Problems</span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">💻 Practice</span>
                          <span className="text-[10px] text-slate-400">45 minutes</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={handleTryDemo}
                      className="text-xs px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-semibold"
                    >
                      Start
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* HOW IT WORKS SECTION */}
      {/* ========================================================= */}
      <section id="how-it-works" className="py-20 bg-slate-50/70 dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
              Simple 4-Step Process
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              How FocusFlow AI Works
            </h3>
            <p className="text-base text-slate-600 dark:text-slate-400 mt-3">
              We remove the guesswork and decision paralysis from studying complex technical disciplines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="relative p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-shadow group"
                >
                  <div className="text-4xl font-black text-slate-200 dark:text-slate-800 absolute top-5 right-5 group-hover:text-indigo-500/20 transition-colors">
                    {s.step}
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
                    {s.title}
                  </h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    {s.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* FEATURES SECTION */}
      {/* ========================================================= */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
              Built for High Performance
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Everything You Need to Master Any Subject
            </h3>
            <p className="text-base text-slate-600 dark:text-slate-400 mt-3">
              Crafted with precision using modern learning science and powerful generative intelligence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(f => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:shadow-xl hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 group hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${f.color} flex items-center justify-center text-white shadow-md`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <Badge variant="default" size="sm">{f.badge}</Badge>
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2.5">
                    {f.title}
                  </h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    {f.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* BOTTOM CALL TO ACTION */}
      {/* ========================================================= */}
      <section className="py-20 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-950 dark:to-indigo-950/20 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="w-16 h-16 rounded-3xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-600/30">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mb-4">
            Ready to Accelerate Your Learning?
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-xl mx-auto">
            Stop wandering through tutorials. Let FocusFlow AI create your personalized, milestone-driven curriculum today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              variant="primary"
              size="lg"
              onClick={handleStartOnboarding}
              icon={<Sparkles className="w-5 h-5" />}
              className="w-full sm:w-auto shadow-xl shadow-indigo-600/30"
            >
              Get Started for Free
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleTryDemo}
              className="w-full sm:w-auto"
            >
              Explore Sample Demo
            </Button>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* FOOTER */}
      {/* ========================================================= */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800/80 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="font-bold text-slate-800 dark:text-slate-200">FocusFlow AI</span>
            <span>— Autonomous AI Study Planner</span>
          </div>
          <div>Built for demonstration of AI agentic engineering capabilities.</div>
        </div>
      </footer>
    </div>
  );
};
