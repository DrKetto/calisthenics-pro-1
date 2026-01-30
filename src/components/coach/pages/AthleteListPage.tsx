'use client';

import { useMemo, useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCoachStore } from '@/lib/firebase/management/coach-store';
import { useAuth } from '@/hooks/useAuth';
import { getAthletesByCoach } from '@/lib/firebase/management/coach-helpers';
import { Badge, Button } from '@/components/ui';
import { 
  IconUsers, 
  IconCalendar, 
  IconChevronRight, 
  IconSearch,
  IconMail,
  IconTarget,
  IconScale,
} from '@/components/shared/icons';
import { Assignment } from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// Types & Constants
// ─────────────────────────────────────────────────────────────────────────────

interface AthleteStats {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  reviewed: number;
}

const STATUS_CONFIG: Record<Assignment['status'], { label: string; className: string }> = {
  assigned: { label: 'Assigned', className: 'bg-slate-100 text-slate-600' },
  in_progress: { label: 'In Progress', className: 'bg-amber-50 text-amber-700' },
  submitted: { label: 'Submitted', className: 'bg-blue-50 text-blue-700' },
  reviewed: { label: 'Reviewed', className: 'bg-emerald-50 text-emerald-700' },
};

// ─────────────────────────────────────────────────────────────────────────────
// Utility Functions
// ─────────────────────────────────────────────────────────────────────────────

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getAthleteStats(assignments: Assignment[], athleteId: string): AthleteStats {
  const athleteAssignments = assignments.filter((a) => a.athleteId === athleteId);
  return {
    total: athleteAssignments.length,
    completed: athleteAssignments.filter((a) => a.status === 'submitted' || a.status === 'reviewed').length,
    inProgress: athleteAssignments.filter((a) => a.status === 'in_progress').length,
    pending: athleteAssignments.filter((a) => a.status === 'assigned').length,
    reviewed: athleteAssignments.filter((a) => a.status === 'reviewed').length,
  };
}

function getRecentAssignments(assignments: Assignment[], athleteId: string): Assignment[] {
  return assignments
    .filter((a) => a.athleteId === athleteId)
    .sort((a, b) => (b.assignedAt ?? 0) - (a.assignedAt ?? 0))
    .slice(0, 5);
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-Components
// ─────────────────────────────────────────────────────────────────────────────

interface AthleteCardProps {
  athlete: {
    uid: string;
    displayName?: string;
    email?: string;
    photoURL?: string | null;
    goals?: string;
  };
  stats: AthleteStats;
  isSelected: boolean;
  onSelect: () => void;
}

function AthleteCard({ athlete, stats, isSelected, onSelect }: AthleteCardProps) {
  return (
    <button
      onClick={onSelect}
      aria-pressed={isSelected}
      className={`
        w-full text-left bg-white rounded-3xl border-2 p-5
        transition-all duration-200 hover:shadow-md group
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
        ${isSelected ? 'border-blue-500 shadow-md' : 'border-transparent hover:border-slate-200'}
      `}
    >
      <div className="flex items-center gap-4">
        {/* Avatar */}
        {athlete.photoURL ? (
          <img
            src={athlete.photoURL}
            alt=""
            className="w-14 h-14 rounded-2xl object-cover flex-shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xl font-bold text-white flex-shrink-0">
            {athlete.displayName?.charAt(0).toUpperCase() || '?'}
          </div>
        )}

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="font-bold text-slate-800 truncate">
              {athlete.displayName ?? 'Unnamed athlete'}
            </p>
            <Badge variant={stats.total > 0 ? 'success' : 'gray'} size="sm">
              {stats.total > 0 ? 'Active' : 'New'}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 truncate">{athlete.email ?? ''}</p>
          {athlete.goals && (
            <p className="text-xs text-slate-400 truncate mt-1">
              <span className="font-medium">Goal:</span> {athlete.goals}
            </p>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="text-right">
            <p className="text-2xl font-black text-blue-600">{stats.completed}</p>
            <p className="text-xs text-slate-400">of {stats.total}</p>
          </div>
          <IconChevronRight
            className={`w-5 h-5 transition-all ${isSelected ? 'text-blue-600 translate-x-1' : 'text-slate-300 group-hover:text-slate-400'}`}
            aria-hidden="true"
          />
        </div>
      </div>
    </button>
  );
}

interface AthleteDetailPanelProps {
  athlete: {
    uid: string;
    displayName?: string;
    email?: string;
    photoURL?: string | null;
    goals?: string;
    currentWeight?: number;
    targetWeight?: number;
  };
  stats: AthleteStats;
  recentAssignments: Assignment[];
  onAssignWorkout: () => void;
}

function AthleteDetailPanel({ athlete, stats, recentAssignments, onAssignWorkout }: AthleteDetailPanelProps) {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden sticky top-4">
      {/* Header Banner */}
      <div className="h-20 bg-gradient-to-br from-blue-500 via-blue-400 to-indigo-500 relative">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
      </div>

      <div className="px-6 pb-6">
        {/* Avatar */}
        <div className="flex flex-col items-center -mt-10 mb-4">
          {athlete.photoURL ? (
            <img
              src={athlete.photoURL}
              alt=""
              className="w-20 h-20 rounded-2xl border-4 border-white shadow-lg object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-2xl font-bold text-white">
              {athlete.displayName?.charAt(0).toUpperCase() || '?'}
            </div>
          )}
          <h3 className="font-bold text-slate-800 text-lg mt-3">{athlete.displayName ?? 'Unnamed'}</h3>
          <p className="text-sm text-slate-500">{athlete.email ?? ''}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="text-center p-3 rounded-2xl bg-emerald-50">
            <p className="text-2xl font-black text-emerald-600">{stats.completed}</p>
            <p className="text-xs font-medium text-slate-500">Completed</p>
          </div>
          <div className="text-center p-3 rounded-2xl bg-amber-50">
            <p className="text-2xl font-black text-amber-600">{stats.pending + stats.inProgress}</p>
            <p className="text-xs font-medium text-slate-500">Pending</p>
          </div>
        </div>

        {/* Goals */}
        {athlete.goals && (
          <div className="mb-5 p-4 rounded-2xl bg-slate-50">
            <div className="flex items-center gap-2 mb-2">
              <IconTarget className="w-4 h-4 text-slate-400" />
              <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Goals</p>
            </div>
            <p className="text-sm text-slate-700">{athlete.goals}</p>
          </div>
        )}

        {/* Weight */}
        {(athlete.currentWeight || athlete.targetWeight) && (
          <div className="mb-5 flex gap-3">
            {athlete.currentWeight && (
              <div className="flex-1 text-center p-3 rounded-2xl bg-slate-50">
                <IconScale className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                <p className="text-lg font-bold text-slate-700">{athlete.currentWeight} kg</p>
                <p className="text-xs text-slate-400">Current</p>
              </div>
            )}
            {athlete.targetWeight && (
              <div className="flex-1 text-center p-3 rounded-2xl bg-blue-50">
                <IconTarget className="w-4 h-4 text-blue-400 mx-auto mb-1" />
                <p className="text-lg font-bold text-blue-600">{athlete.targetWeight} kg</p>
                <p className="text-xs text-slate-400">Target</p>
              </div>
            )}
          </div>
        )}

        {/* Recent Assignments */}
        <div className="mb-5">
          <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-3">Recent Assignments</h4>
          {recentAssignments.length > 0 ? (
            <div className="space-y-2">
              {recentAssignments.map((assignment) => {
                const config = STATUS_CONFIG[assignment.status];
                const scheduled =
                  typeof assignment.scheduledFor === 'number'
                    ? formatDate(assignment.scheduledFor)
                    : String(assignment.scheduledFor ?? '');

                return (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between py-3 px-3 bg-slate-50 rounded-xl"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-700 truncate">
                        {assignment.workoutSnapshot?.name ?? 'Workout'}
                      </p>
                      <p className="text-xs text-slate-400">{scheduled}</p>
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg tracking-tight flex-shrink-0 ${config.className}`}
                    >
                      {config.label}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-6 bg-slate-50 rounded-2xl">
              <p className="text-sm text-slate-400">No assignments yet</p>
            </div>
          )}
        </div>

        {/* Action */}
        <Button 
          className="w-full rounded-2xl py-3 shadow-lg shadow-blue-200 bg-blue-600 hover:bg-blue-700" 
          onClick={onAssignWorkout}
        >
          <IconCalendar className="w-4 h-4 mr-2" />
          Assign Workout
        </Button>
      </div>
    </div>
  );
}

function EmptyDetailPanel() {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 text-center py-20">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center">
        <IconUsers className="w-8 h-8 text-slate-400" aria-hidden="true" />
      </div>
      <p className="text-slate-600 font-semibold">Select an athlete</p>
      <p className="text-sm text-slate-400 mt-1">View details and manage assignments</p>
    </div>
  );
}

function EmptyList({ hasSearch }: { hasSearch: boolean }) {
  return (
    <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
      <IconUsers className="w-12 h-12 mx-auto text-slate-300 mb-4" aria-hidden="true" />
      <p className="text-slate-600 font-semibold text-lg">
        {hasSearch ? 'No athletes found' : 'No athletes yet'}
      </p>
      <p className="text-slate-400 mt-1">
        {hasSearch ? 'Try a different search term' : 'Athletes will appear here when they link to you'}
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

export function AthleteListPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { athletes, assignments, setAthletes } = useCoachStore();

  const [selectedAthlete, setSelectedAthlete] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Load athletes from Firebase
  useEffect(() => {
    const loadAthletes = async () => {
      if (!user?.uid) return;

      try {
        setLoading(true);
        const fetchedAthletes = await getAthletesByCoach(user.uid);
        setAthletes(fetchedAthletes);
      } catch (error) {
        console.error('Error loading athletes:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAthletes();
  }, [user?.uid, setAthletes]);

  const navigateTo = useCallback((path: string) => router.push(`/coach/${path}`), [router]);

  // Memoized filtered athletes
  const filteredAthletes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return athletes;
    return athletes.filter((a) => {
      const name = (a.displayName ?? '').toLowerCase();
      const email = (a.email ?? '').toLowerCase();
      return name.includes(q) || email.includes(q);
    });
  }, [athletes, searchQuery]);

  // Memoized stats map
  const athleteStatsMap = useMemo(() => {
    const map = new Map<string, AthleteStats>();
    athletes.forEach((athlete) => {
      map.set(athlete.uid, getAthleteStats(assignments, athlete.uid));
    });
    return map;
  }, [athletes, assignments]);

  // Selected athlete data
  const selectedAthleteData = useMemo(
    () => athletes.find((a) => a.uid === selectedAthlete),
    [athletes, selectedAthlete]
  );

  const selectedStats = useMemo(
    () => (selectedAthlete ? athleteStatsMap.get(selectedAthlete) ?? null : null),
    [selectedAthlete, athleteStatsMap]
  );

  const selectedAssignments = useMemo(
    () => (selectedAthlete ? getRecentAssignments(assignments, selectedAthlete) : []),
    [assignments, selectedAthlete]
  );

  // Loading state
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-8 pb-12">
        <header className="border-b pb-8 border-gray-100">
          <div className="h-4 w-20 bg-slate-200 rounded animate-pulse mb-2" />
          <div className="h-8 w-40 bg-slate-200 rounded animate-pulse" />
        </header>
        <div className="h-14 bg-slate-100 rounded-2xl animate-pulse" />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-slate-100 rounded-3xl animate-pulse" />
            ))}
          </div>
          <div className="h-96 bg-slate-100 rounded-3xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-8 border-gray-100">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">Team</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Athletes</h1>
          <p className="text-slate-500 mt-1">{athletes.length} athletes linked to you</p>
        </div>

        <Button
          className="rounded-full px-6 shadow-lg text-white shadow-blue-200 bg-blue-600 hover:bg-blue-700 transition-all"
          onClick={() => navigateTo('assignments')}
        >
          <IconCalendar className="w-4 h-4 mr-2" aria-hidden="true" />
          Assign Workout
        </Button>
      </header>

      {/* Search */}
      <div className="relative">
        <IconSearch
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          placeholder="Search athletes by name or email..."
          aria-label="Search athletes"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl
                     shadow-sm outline-none focus:ring-2 focus:ring-blue-100 
                     focus:border-blue-400 transition-all"
        />
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Athlete List */}
        <section aria-label="Athlete list" className="lg:col-span-2 space-y-3">
          {filteredAthletes.length > 0 ? (
            filteredAthletes.map((athlete) => {
              const stats = athleteStatsMap.get(athlete.uid)!;
              return (
                <AthleteCard
                  key={athlete.uid}
                  athlete={athlete}
                  stats={stats}
                  isSelected={selectedAthlete === athlete.uid}
                  onSelect={() => setSelectedAthlete(athlete.uid)}
                />
              );
            })
          ) : (
            <EmptyList hasSearch={!!searchQuery} />
          )}
        </section>

        {/* Detail Panel (Desktop) */}
        <aside className="hidden lg:block" aria-label="Athlete details">
          {selectedAthleteData && selectedStats ? (
            <AthleteDetailPanel
              athlete={selectedAthleteData}
              stats={selectedStats}
              recentAssignments={selectedAssignments}
              onAssignWorkout={() => navigateTo('assignments')}
            />
          ) : (
            <EmptyDetailPanel />
          )}
        </aside>
      </div>

      {/* Mobile Detail Panel */}
      {selectedAthleteData && selectedStats && (
        <div className="lg:hidden">
          <AthleteDetailPanel
            athlete={selectedAthleteData}
            stats={selectedStats}
            recentAssignments={selectedAssignments}
            onAssignWorkout={() => navigateTo('assignments')}
          />
        </div>
      )}
    </div>
  );
}