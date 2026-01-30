'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useCoachStore } from '@/lib/firebase/management/coach-store';
import { Badge, Button } from '@/components/ui';
import {
  IconDumbbell,
  IconClipboard,
  IconUsers,
  IconCheck,
  IconPlay,
  IconChevronRight,
  IconActivity,
  IconAlertCircle,
} from '@/components/shared/icons';

// --- Helpers ---
function toMillis(value: unknown): number {
  if (typeof value === 'number') return value;
  if (value && typeof value === 'object' && 'seconds' in value) return (value as any).seconds * 1000;
  if (value && typeof value === 'object' && 'toMillis' in value) return (value as any).toMillis();
  return 0;
}

export function CoachDashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { exercises, workouts, athletes, assignments } = useCoachStore();

  const firstName = user?.displayName?.split(' ')?.[0] ?? 'Coach';
  const navigateTo = (path: string) => router.push(`/coach/${path}`);

  // Memoized Metrics
  const metrics = useMemo(() => {
    const pending = assignments.filter((a) => a.status === 'submitted');
    const active = assignments.filter((a) => a.status === 'in_progress');
    
    return {
      totalAthletes: athletes.length,
      pendingCount: pending.length,
      activeCount: active.length,
      totalExercises: exercises.length,
      recentPending: pending.sort((a, b) => toMillis(a.completedAt) - toMillis(b.completedAt)).slice(0, 4),
      stream: [...assignments]
        .sort((a, b) => Math.max(toMillis(b.assignedAt), toMillis(b.completedAt)) - Math.max(toMillis(a.assignedAt), toMillis(a.completedAt)))
        .slice(0, 6)
    };
  }, [assignments, athletes, exercises]);

  const getAthleteName = (id: string) => athletes.find((a) => a.uid === id)?.displayName || 'Athlete';

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* --- PREMIUM HEADER --- */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-8 border-gray-100">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">Dashboard Overview</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Welcome back <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">{firstName}</span>
          </h1>
        </div>
        
        <div className="flex gap-3">
          <Button 
            variant="secondary" 
            className="rounded-full px-6 border-slate-200 hover:bg-slate-50 transition-all"
            onClick={() => navigateTo('workouts')}
          >
            Manage Library
          </Button>
          <Button 
            className="rounded-full px-6 shadow-lg text-white shadow-blue-200 bg-blue-600 hover:bg-blue-700 transition-all"
            onClick={() => navigateTo('assignments')}
          >
            Create Assignment
          </Button>
        </div>
      </header>

      {/* --- COMMAND BAR (METRICS) --- */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-0 border border-slate-200 rounded-3xl overflow-hidden bg-white shadow-sm">
        <MetricItem 
          label="Total Athletes" 
          value={metrics.totalAthletes} 
          icon={IconUsers} 
          color="text-blue-600" 
        />
        <MetricItem 
          label="Exercises" 
          value={metrics.totalExercises} 
          icon={IconDumbbell} 
          color="text-slate-600" 
        />
        <MetricItem 
          label="In Progress" 
          value={metrics.activeCount} 
          icon={IconPlay} 
          color="text-amber-500" 
        />
        <MetricItem 
          label="Needs Review" 
          value={metrics.pendingCount} 
          icon={IconAlertCircle} 
          color="text-rose-500" 
          isAlert={metrics.pendingCount > 0}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* --- PRIORITY ACTION FEED (Left 2/3) --- */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <IconActivity className="w-4 h-4" /> 
              Priority Action Stream
            </h2>
          </div>

          {metrics.pendingCount > 0 ? (
            <div className="space-y-3">
              {metrics.recentPending.map((assignment) => (
                <div 
                  key={assignment.id}
                  onClick={() => navigateTo('assignments')}
                  className="group flex items-center justify-between p-5 bg-white border border-slate-100 rounded-2xl hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-colors">
                      <IconClipboard className="w-6 h-6 text-rose-500 group-hover:text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{assignment.workoutSnapshot?.name}</h4>
                      <p className="text-sm text-slate-500">Submitted by <span className="font-semibold text-slate-700">{getAthleteName(assignment.athleteId)}</span></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="gray">Review Needed</Badge>
                    <IconChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
              <IconCheck className="w-10 h-10 text-emerald-500 mb-3" />
              <p className="text-slate-500 font-medium">Your inbox is clear. Great job!</p>
            </div>
          )}
        </section>

        {/* --- RECENT ACTIVITY (Right 1/3) --- */}
        <aside className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Log</h2>
          <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
            <div className="space-y-6 relative before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
              {metrics.stream.map((item) => (
                <div key={item.id} className="relative pl-10">
                  <div className={`absolute left-0 top-1 w-9 h-9 rounded-full border-4 border-slate-50 flex items-center justify-center z-10 ${
                    item.status === 'reviewed' ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}>
                    {item.status === 'reviewed' ? <IconCheck className="w-4 h-4 text-white" /> : <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800 leading-tight">
                      {getAthleteName(item.athleteId)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.status.replace('_', ' ')}: {item.workoutSnapshot?.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Button 
              variant="ghost" 
              className="w-full mt-6 text-slate-400 hover:text-blue-600 hover:bg-white rounded-xl text-xs font-bold"
              onClick={() => navigateTo('assignments')}
            >
              VIEW YOUR ASSIGNMENTS
            </Button>
          </div>
        </aside>

      </div>
    </div>
  );
}

// --- Sub-Components for Cleanliness ---

function MetricItem({ 
  label, 
  value, 
  icon: Icon, 
  color, 
  isAlert = false 
}: { 
  label: string; 
  value: number; 
  icon: any; 
  color: string; 
  isAlert?: boolean;
}) {
  return (
    <div className={`p-6 border-r border-slate-100 last:border-r-0 hover:bg-slate-50 transition-colors group relative ${isAlert ? 'bg-rose-50/30' : ''}`}>
      <div className="flex items-center gap-3 mb-2">
        <Icon className={`w-5 h-5 ${color}`} />
        <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">{label}</span>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-3xl font-black text-slate-900 group-hover:scale-110 transition-transform origin-left">{value}</span>
        {isAlert && <div className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />}
      </div>
    </div>
  );
}