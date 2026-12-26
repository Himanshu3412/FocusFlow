import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import {
  BarChart3,
  Calendar,
  Clock,
  Flame,
  TrendingUp,
  Target,
  Award,
  Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateWeeklyHours, generatePastWeeksHeatmap } from '../utils/dateUtils';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Badge } from '../components/ui/Badge';

export const AnalyticsView: React.FC = () => {
  const { studySessions, userProfile, roadmap, totalHoursStudied, studyStreak, tasksCompletedCount } = useApp();

  // Weekly study hours distribution
  const weeklyData = calculateWeeklyHours(studySessions, userProfile.dailyStudyHours);

  // GitHub-style heatmap data
  const heatmapData = generatePastWeeksHeatmap(studySessions);

  // Group heatmap days into 14 weeks of 7 days (columns)
  const heatmapWeeks: typeof heatmapData[] = [];
  for (let i = 0; i < heatmapData.length; i += 7) {
    heatmapWeeks.push(heatmapData.slice(i, i + 7));
  }

  // Topic progress list for horizontal bars
  const topicProgressList = roadmap.phases.flatMap(p => p.topics).map(t => ({
    name: t.title,
    progress: t.progress,
    hours: t.estimatedHours,
    completedTasks: t.tasks?.filter(task => task.completed).length || 0,
    totalTasks: t.tasks?.length || 0,
  }));

  // Heatmap level color mapping
  const getHeatmapColor = (level: number) => {
    switch (level) {
      case 0:
        return 'bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800';
      case 1:
        return 'bg-emerald-200 dark:bg-emerald-950 border-emerald-300 dark:border-emerald-800';
      case 2:
        return 'bg-emerald-400 dark:bg-emerald-800 border-emerald-500 dark:border-emerald-700';
      case 3:
        return 'bg-emerald-500 dark:bg-emerald-600 border-emerald-600 dark:border-emerald-500';
      case 4:
        return 'bg-emerald-600 dark:bg-emerald-500 border-emerald-700 dark:border-emerald-400';
      default:
        return 'bg-slate-100 dark:bg-slate-800';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-sm">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Progress Analytics
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Visualizing study velocity, consistency heatmaps, and curriculum mastery.
            </p>
          </div>
        </div>
      </div>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Total Hours Logged</span>
              <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{totalHoursStudied}h</span>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center">
              <Flame className="w-5 h-5 fill-amber-500" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Current Study Streak</span>
              <span className="text-2xl font-black text-amber-500">{studyStreak} Days</span>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Tasks Checked Off</span>
              <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{tasksCompletedCount} Tasks</span>
            </div>
          </div>
        </Card>
      </div>

      {/* ========================================================= */}
      {/* 1. WEEKLY STUDY HOURS (RECHARTS) */}
      {/* ========================================================= */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle>Weekly Study Hours</CardTitle>
              <p className="text-xs text-slate-400 mt-0.5">
                Target: {userProfile.dailyStudyHours} hours daily • Blue bars represent logged study hours
              </p>
            </div>
            <Badge variant="default" size="sm">This Week</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  unit="h"
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white text-xs p-3 rounded-xl shadow-xl border border-slate-800 space-y-1">
                          <p className="font-bold text-slate-200">{data.day} ({data.date})</p>
                          <p className="text-indigo-400 font-bold">{data.hours} hours studied</p>
                          <p className="text-slate-400">Target: {data.target} hours</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <ReferenceLine
                  y={userProfile.dailyStudyHours}
                  stroke="#6366f1"
                  strokeDasharray="4 4"
                  opacity={0.6}
                  label={{
                    value: `Target (${userProfile.dailyStudyHours}h)`,
                    fill: '#6366f1',
                    fontSize: 10,
                    position: 'right',
                  }}
                />
                <Bar
                  dataKey="hours"
                  fill="#6366f1"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* ========================================================= */}
      {/* 2. TOPIC PROGRESS (HORIZONTAL PROGRESS BARS) */}
      {/* ========================================================= */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Topic Progress</CardTitle>
              <p className="text-xs text-slate-400 mt-0.5">
                Horizontal mastery progress across your personalized curriculum
              </p>
            </div>
            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-bold">
              {topicProgressList.filter(t => t.progress === 100).length} of {topicProgressList.length} Mastered
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          {topicProgressList.slice(0, 7).map(topic => (
            <div key={topic.name} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-800 dark:text-slate-200 truncate max-w-xs sm:max-w-md">
                  {topic.name}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 text-[11px] hidden sm:inline">
                    ~{topic.hours}h
                  </span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold min-w-[36px] text-right">
                    {topic.progress}%
                  </span>
                </div>
              </div>
              <ProgressBar
                progress={topic.progress}
                color={topic.progress === 100 ? 'emerald' : topic.progress > 50 ? 'indigo' : 'purple'}
                size="sm"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* ========================================================= */}
      {/* 3. STUDY STREAK (GITHUB-STYLE HEATMAP) */}
      {/* ========================================================= */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <span>Study Activity Calendar</span>
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              </CardTitle>
              <p className="text-xs text-slate-400 mt-0.5">
                GitHub-style consistency heatmap across the last 14 weeks
              </p>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span>Less</span>
              {[0, 1, 2, 3, 4].map(lvl => (
                <div
                  key={lvl}
                  className={`w-3 h-3 rounded-sm border ${getHeatmapColor(lvl)}`}
                />
              ))}
              <span>More</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto pb-4">
          <div className="inline-block min-w-full">
            <div className="flex gap-1.5">
              {heatmapWeeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1.5">
                  {week.map(day => (
                    <div
                      key={day.date}
                      title={`${day.date}: ${day.minutes} minutes of deep study`}
                      className={`w-3.5 h-3.5 rounded-sm border transition-transform hover:scale-125 cursor-pointer ${getHeatmapColor(
                        day.level
                      )}`}
                    />
                  ))}
                </div>
              ))}
            </div>

            <div className="flex justify-between text-[10px] text-slate-400 mt-3 px-1">
              <span>14 Weeks Ago</span>
              <span>7 Weeks Ago</span>
              <span>Today</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
