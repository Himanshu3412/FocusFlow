import React, { useState } from 'react';
import {
  Compass,
  CheckCircle2,
  Lock,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Layers,
  Check,
  Plus,
  ArrowRight,
  Flame,
  Award
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Topic, TopicStatus } from '../types';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';

export const RoadmapView: React.FC = () => {
  const { roadmap, setBreakdownTopic, toggleTaskComplete, setIsOnboardingOpen, overallProgress } = useApp();
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedTopicId(prev => (prev === id ? null : id));
  };

  const getStatusBadge = (status: TopicStatus) => {
    switch (status) {
      case 'completed':
        return { label: 'Completed', variant: 'success' as const, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800' };
      case 'in_progress':
        return { label: 'In Progress', variant: 'default' as const, icon: Flame, color: 'text-indigo-600 bg-indigo-50 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-400 dark:border-indigo-800 animate-pulse' };
      case 'upcoming':
        return { label: 'Upcoming', variant: 'warning' as const, icon: Clock, color: 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800' };
      case 'locked':
        return { label: 'Locked', variant: 'slate' as const, icon: Lock, color: 'text-slate-400 bg-slate-100 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700' };
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                {roadmap.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Target: {roadmap.goalType} • Deadline: {roadmap.deadline} • Level: {roadmap.level}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="text-xs font-semibold text-slate-400 block">Overall Mastery</span>
            <span className="text-lg font-black text-indigo-600 dark:text-indigo-400">{overallProgress}%</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsOnboardingOpen(true)}
            icon={<Sparkles className="w-3.5 h-3.5" />}
          >
            Regenerate Roadmap
          </Button>
        </div>
      </div>

      {/* Phased Visual Timeline */}
      <div className="space-y-12">
        {roadmap.phases.map((phase, pIdx) => {
          return (
            <div key={phase.id} className="relative">
              {/* Phase Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs shadow-sm">
                  {phase.title}
                </div>
                <div className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Duration: {phase.duration}</span>
                </div>
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
              </div>

              {/* Connected Topics Timeline */}
              <div className="relative pl-6 sm:pl-8 border-l-2 border-indigo-200 dark:border-slate-800 space-y-6 ml-3 sm:ml-4">
                {phase.topics.map((topic, tIdx) => {
                  const statusInfo = getStatusBadge(topic.status);
                  const StatusIcon = statusInfo.icon;
                  const isExpanded = expandedTopicId === topic.id;
                  const isLocked = topic.status === 'locked';

                  return (
                    <div key={topic.id} className="relative">
                      {/* Node Bullet Circle */}
                      <div
                        className={`absolute -left-[31px] sm:-left-[39px] top-4 w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs transition-all ${
                          topic.status === 'completed'
                            ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/30'
                            : topic.status === 'in_progress'
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-4 ring-indigo-500/20'
                            : topic.status === 'upcoming'
                            ? 'bg-white dark:bg-slate-900 border-amber-500 text-amber-500'
                            : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400'
                        }`}
                      >
                        {topic.status === 'completed' ? (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        ) : (
                          <span className="font-bold text-[11px]">{topic.order}</span>
                        )}
                      </div>

                      {/* Topic Card */}
                      <Card
                        className={`transition-all duration-200 ${
                          isLocked
                            ? 'opacity-70 bg-slate-50/50 dark:bg-slate-900/30 border-dashed'
                            : topic.status === 'in_progress'
                            ? 'border-indigo-300 dark:border-indigo-800/80 shadow-md shadow-indigo-500/5 ring-1 ring-indigo-500/20'
                            : 'hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        {/* Topic Summary Header */}
                        <div
                          onClick={() => toggleExpand(topic.id)}
                          className="p-4 sm:p-5 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                              <span
                                className={`text-xs font-bold px-2.5 py-0.5 rounded-md border flex items-center gap-1 ${statusInfo.color}`}
                              >
                                <StatusIcon className="w-3 h-3" />
                                {statusInfo.label}
                              </span>
                              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                ~{topic.estimatedHours} hours
                              </span>
                              {topic.tasks?.length > 0 && (
                                <span className="text-xs font-medium text-slate-400">
                                  • {topic.tasks.filter(t => t.completed).length}/{topic.tasks.length} tasks
                                </span>
                              )}
                            </div>

                            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                              {topic.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                              {topic.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                            {/* Horizontal Progress Bar inside Topic */}
                            <div className="w-24 hidden sm:block">
                              <ProgressBar progress={topic.progress} color={topic.status === 'completed' ? 'emerald' : 'indigo'} size="sm" />
                              <span className="text-[10px] font-bold text-slate-400 text-right block mt-0.5">
                                {topic.progress}%
                              </span>
                            </div>

                            <div className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </div>
                          </div>
                        </div>

                        {/* Expanded Topic Details Drawer */}
                        {isExpanded && (
                          <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 space-y-4 animate-in fade-in duration-200">
                            {/* Skills Tagged */}
                            {topic.skillsGained && topic.skillsGained.length > 0 && (
                              <div>
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                                  Competencies Gained
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {topic.skillsGained.map(sk => (
                                    <Badge key={sk} variant="slate" size="sm">
                                      {sk}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Action Bar: "Break this down with AI" button */}
                            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/60">
                              <div className="flex items-center gap-2 text-xs text-indigo-900 dark:text-indigo-200">
                                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                <span>Need structured 15-30 min micro-steps for this topic?</span>
                              </div>
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={e => {
                                  e.stopPropagation();
                                  setBreakdownTopic(topic);
                                }}
                                icon={<Sparkles className="w-3.5 h-3.5" />}
                              >
                                Break this down with AI
                              </Button>
                            </div>

                            {/* Sub-tasks list */}
                            <div>
                              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                                Topic Tasks ({topic.tasks?.length || 0})
                              </span>

                              <div className="space-y-2">
                                {topic.tasks && topic.tasks.length > 0 ? (
                                  topic.tasks.map(t => (
                                    <div
                                      key={t.id}
                                      onClick={() => toggleTaskComplete(t.id)}
                                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                                        t.completed
                                          ? 'bg-slate-100/60 dark:bg-slate-800/40 border-slate-200/50 text-slate-400 line-through'
                                          : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2.5">
                                        <div
                                          className={`w-4 h-4 rounded-md border flex items-center justify-center text-[10px] ${
                                            t.completed
                                              ? 'bg-emerald-500 border-emerald-500 text-white'
                                              : 'border-slate-300 dark:border-slate-600'
                                          }`}
                                        >
                                          {t.completed && <Check className="w-3 h-3 stroke-[3]" />}
                                        </div>
                                        <span className="text-xs sm:text-sm font-medium">{t.title}</span>
                                      </div>
                                      <span className="text-xs text-slate-400 shrink-0">
                                        {t.durationMinutes}m
                                      </span>
                                    </div>
                                  ))
                                ) : (
                                  <div className="text-xs text-slate-400 italic p-2">
                                    Click "Break this down with AI" to generate tasks for this topic.
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
