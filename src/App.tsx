import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider, useApp } from './context/AppContext';
import { AppLayout } from './layouts/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { DashboardView } from './pages/DashboardView';
import { RoadmapView } from './pages/RoadmapView';
import { TasksView } from './pages/TasksView';
import { AiTutorView } from './pages/AiTutorView';
import { AnalyticsView } from './pages/AnalyticsView';
import { FocusTimerView } from './pages/FocusTimerView';
import { AchievementsView } from './pages/AchievementsView';
import { SettingsView } from './pages/SettingsView';
import { OnboardingModal } from './components/onboarding/OnboardingModal';
import { BreakdownModal } from './components/roadmap/BreakdownModal';

const AppContent: React.FC = () => {
  const { activeView } = useApp();

  // If on landing page, show standalone LandingPage layout
  if (activeView === 'landing') {
    return (
      <>
        <LandingPage />
        <OnboardingModal />
        <BreakdownModal />
      </>
    );
  }

  // Otherwise, wrap in authenticated/app layout
  return (
    <AppLayout>
      {activeView === 'dashboard' && <DashboardView />}
      {activeView === 'roadmap' && <RoadmapView />}
      {activeView === 'tasks' && <TasksView />}
      {activeView === 'tutor' && <AiTutorView />}
      {activeView === 'analytics' && <AnalyticsView />}
      {activeView === 'timer' && <FocusTimerView />}
      {activeView === 'achievements' && <AchievementsView />}
      {activeView === 'settings' && <SettingsView />}

      {/* Global Modals */}
      <OnboardingModal />
      <BreakdownModal />
    </AppLayout>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ThemeProvider>
  );
}
