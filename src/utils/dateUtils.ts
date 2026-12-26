import { HeatmapDay, DayStudyHour } from '../types';

const toLocalDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getSessionDateKey = (date: string): string =>
  date.includes('T') ? date.split('T')[0] : date;

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning 👋';
  if (hour < 18) return 'Good afternoon ☀️';
  return 'Good evening 🌙';
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return toLocalDateKey(d);
}

// Generate the last 12 weeks of dates for GitHub-style heatmap
export function generatePastWeeksHeatmap(studySessions: { date: string; durationMinutes: number }[]): HeatmapDay[] {
  const days: HeatmapDay[] = [];
  const totalDays = 7 * 14; // 14 weeks = 98 days
  const today = new Date();
  
  // Aggregate study minutes per date
  const minutesPerDate: Record<string, number> = {};
  studySessions.forEach(session => {
    const dayStr = getSessionDateKey(session.date);
    minutesPerDate[dayStr] = (minutesPerDate[dayStr] || 0) + session.durationMinutes;
  });

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = toLocalDateKey(d);
    const minutes = minutesPerDate[dateStr] || 0;

    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (minutes > 0 && minutes <= 30) level = 1;
    else if (minutes > 30 && minutes <= 60) level = 2;
    else if (minutes > 60 && minutes <= 120) level = 3;
    else if (minutes > 120) level = 4;

    days.push({
      date: dateStr,
      minutes,
      level,
    });
  }

  return days;
}

// Calculate current streak
export function calculateStreak(studySessions: { date: string; durationMinutes: number }[]): number {
  if (!studySessions.length) return 0;

  const datesWithStudy = new Set(
    studySessions
      .filter(s => s.durationMinutes >= 15)
      .map(s => getSessionDateKey(s.date))
  );

  let streak = 0;
  const d = new Date();

  // Check today first
  const todayStr = toLocalDateKey(d);
  let checkDate = new Date();
  if (!datesWithStudy.has(todayStr)) {
    // If not studied today yet, check if yesterday was studied to keep streak alive
    checkDate.setDate(checkDate.getDate() - 1);
    const yesterdayStr = toLocalDateKey(checkDate);
    if (!datesWithStudy.has(yesterdayStr)) {
      return 0;
    }
  }

  // Count backwards
  while (true) {
    const dateStr = toLocalDateKey(checkDate);
    if (datesWithStudy.has(dateStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

// Generate weekly hours distribution for Recharts
export function calculateWeeklyHours(studySessions: { date: string; durationMinutes: number }[], targetDailyHours: number): DayStudyHour[] {
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const today = new Date();
  const currentDayIndex = (today.getDay() + 6) % 7; // Monday = 0, Sunday = 6

  // Find Monday of current week
  const monday = new Date(today);
  monday.setDate(today.getDate() - currentDayIndex);

  const result: DayStudyHour[] = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = toLocalDateKey(d);
    
    const minutes = studySessions
      .filter(s => {
        const sDate = getSessionDateKey(s.date);
        return sDate === dateStr;
      })
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    result.push({
      day: daysOfWeek[i],
      date: dateStr,
      hours: Number((minutes / 60).toFixed(1)),
      target: targetDailyHours,
    });
  }

  return result;
}
