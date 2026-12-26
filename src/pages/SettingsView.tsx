import React, { useState } from 'react';
import {
  Settings,
  User,
  Trash2,
  RefreshCw,
  Sun,
  Moon,
  Check,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { UserLevel } from '../types';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';

type AIProvider = 'gemini' | 'openai' | 'demo';

const isAIProvider = (value: string): value is AIProvider =>
  value === 'gemini' || value === 'openai' || value === 'demo';

export const SettingsView: React.FC = () => {
  const { userProfile } = useApp();
  return <SettingsViewContent key={JSON.stringify(userProfile)} />;
};

const SettingsViewContent: React.FC = () => {
  const { userProfile, updateUserProfile, resetAllData, loadDemoData } = useApp();
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState(userProfile.name);
  const [dailyHours, setDailyHours] = useState(userProfile.dailyStudyHours);
  const [level, setLevel] = useState<UserLevel>(userProfile.currentLevel);
  const [soundEnabled, setSoundEnabled] = useState(userProfile.soundEnabled);
  const [notificationsEnabled] = useState(userProfile.notificationsEnabled);
  const [aiProvider, setAiProvider] = useState<AIProvider>(userProfile.aiProvider || 'demo');

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name,
      dailyStudyHours: Number(dailyHours),
      currentLevel: level,
      soundEnabled,
      notificationsEnabled,
      aiProvider,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleConfirmReset = () => {
    resetAllData();
    setIsResetModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto w-full space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Settings & Preferences
            </h1>
            <p className="text-xs text-slate-400">
              Manage your learning profile, AI connection, and storage.
            </p>
          </div>
        </div>

        {saveSuccess && (
          <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 animate-in fade-in">
            <Check className="w-4 h-4" /> Saved Changes
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Settings Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-500" />
              <span>Personal Learning Profile</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Target Daily Study Time (Hours)
                </label>
                <input
                  type="number"
                  min="0.5"
                  max="12"
                  step="0.5"
                  value={dailyHours}
                  onChange={e => setDailyHours(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Current Level
                </label>
                <select
                  value={level}
                  onChange={e => setLevel(e.target.value as UserLevel)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appearance & Preferences Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Sun className="w-4 h-4 text-indigo-500" />
              <span>Appearance & Sound</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700">
              <div>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 block">
                  Interface Theme
                </span>
                <span className="text-xs text-slate-400">
                  Switch between clean light mode and sleek dark mode.
                </span>
              </div>
              <div className="flex p-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    theme === 'light' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> Light
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    theme === 'dark' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" /> Dark
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700">
              <div>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 block">
                  Web Audio Sound Effects
                </span>
                <span className="text-xs text-slate-400">
                  Subtle audio pops on task completion and timer finish.
                </span>
              </div>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={e => setSoundEnabled(e.target.checked)}
                className="w-5 h-5 rounded-md accent-indigo-600 cursor-pointer"
              />
            </div>
          </CardContent>
        </Card>

        {/* AI Integration Service Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span>AI Service Configuration</span>
              </CardTitle>
              <Badge variant="default" size="sm">Zero-Config Active</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-slate-500 leading-relaxed">
              FocusFlow AI operates out-of-the-box using an adaptive generative pedagogical engine. Gemini and OpenAI requests are routed through the secure server proxy when those providers are configured.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  AI Provider
                </label>
                <select
                  value={aiProvider}
                  onChange={e => {
                    if (isAIProvider(e.target.value)) setAiProvider(e.target.value);
                  }}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium"
                >
                  <option value="demo">Built-in Adaptive Generative Engine (Default)</option>
                  <option value="gemini">Google Gemini 1.5 Flash API</option>
                  <option value="openai">OpenAI GPT-4o-mini API</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  API Key Security
                </span>
                <span className="text-xs text-slate-500 leading-relaxed">
                  API keys are managed by the server environment and are never stored in browser localStorage.
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions Button */}
        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="md">
            Save Preferences
          </Button>
        </div>
      </form>

      {/* Danger Zone / Data Management Card */}
      <Card className="border-rose-200 dark:border-rose-900/60 bg-rose-50/20 dark:bg-rose-950/20">
        <CardHeader>
          <CardTitle className="text-base text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            <span>Data Management & Reset</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            All your roadmaps, completed tasks, streaks, and focus sessions are securely stored in your browser's local storage.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadDemoData}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Reload Sample Demo Data
            </Button>

            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setIsResetModalOpen(true)}
              icon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Reset All Progress
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Modal Before Reset */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        maxWidth="md"
      >
        <div className="text-center py-4 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center text-xl mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Reset all study progress?
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            This will permanently delete your custom roadmap, task checkmarks, study streaks, and chat history. This action cannot be undone.
          </p>
          <div className="pt-3 flex justify-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsResetModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmReset}>
              Yes, Reset Everything
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
