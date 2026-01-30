'use client';

import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { collection, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useCoachStore } from '@/lib/firebase/management/coach-store';
import { Button } from '@/components/ui';
import {
  IconPlus,
  IconCalendar,
  IconCheck,
  IconTrash,
  IconX,
  IconClock,
  IconAlertCircle,
} from '@/components/shared/icons';

import { Assignment, WorkoutSnapshot, ExerciseSnapshot, Coach } from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// Types & Constants
// ─────────────────────────────────────────────────────────────────────────────

type FilterType = 'all' | 'assigned' | 'in_progress' | 'submitted' | 'reviewed';

const FILTER_OPTIONS: FilterType[] = ['all', 'assigned', 'in_progress', 'submitted', 'reviewed'];

const STATUS_STYLES: Record<Assignment['status'], string> = {
  assigned: 'bg-slate-100 text-slate-600',
  in_progress: 'bg-amber-50 text-amber-700',
  submitted: 'bg-blue-50 text-blue-700',
  reviewed: 'bg-emerald-50 text-emerald-700',
};

// ─────────────────────────────────────────────────────────────────────────────
// Sub-Components
// ─────────────────────────────────────────────────────────────────────────────

interface FilterPillsProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  counts: Record<FilterType, number>;
}

function FilterPills({ activeFilter, onFilterChange, counts }: FilterPillsProps) {
  return (
    <nav
      aria-label="Filter assignments by status"
      className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide"
    >
      {FILTER_OPTIONS.map((filter) => {
        const isActive = activeFilter === filter;
        const count = counts[filter];
        return (
          <button
            key={filter}
            onClick={() => onFilterChange(filter)}
            aria-pressed={isActive}
            className={`
              flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold
              transition-all duration-200 ease-out
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500
              ${isActive
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200 hover:border-slate-300'
              }
            `}
          >
            {filter === 'all' ? 'All' : filter.replace('_', ' ')}
            {count > 0 && (
              <span className={`ml-2 ${isActive ? 'text-blue-200' : 'text-slate-400'}`}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

interface AssignmentFormProps {
  athletes: { uid: string; displayName: string }[];
  workouts: { id: string; name: string; exercises: unknown[] }[];
  onSubmit: (data: { athleteId: string; workoutId: string; scheduledFor: string }) => Promise<void>;
  onClose: () => void;
  saving: boolean;
}

function AssignmentForm({ athletes, workouts, onSubmit, onClose, saving }: AssignmentFormProps) {
  const [athleteId, setAthleteId] = useState('');
  const [workoutId, setWorkoutId] = useState('');
  const [scheduledFor, setScheduledFor] = useState(new Date().toISOString().split('T')[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!athleteId) newErrors.athlete = 'Please select an athlete';
    if (!workoutId) newErrors.workout = 'Please select a workout';
    if (!scheduledFor) newErrors.date = 'Please select a date';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit({ athleteId, workoutId, scheduledFor });
  };

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-title"
      className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden"
    >
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-slate-100">
        <div>
          <h2 id="form-title" className="text-lg font-bold text-slate-900">New Assignment</h2>
          <p className="text-sm text-slate-500">Assign a workout to an athlete</p>
        </div>
        <button
          ref={closeButtonRef}
          onClick={onClose}
          aria-label="Close form"
          className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <IconX className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid sm:grid-cols-2 gap-5">
          {/* Athlete Select */}
          <div className="space-y-2">
            <label htmlFor="athlete-select" className="text-sm font-bold text-slate-700 block">
              Athlete
            </label>
            <select
              id="athlete-select"
              className={`
                w-full p-3.5 bg-slate-50 border rounded-2xl appearance-none
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${errors.athlete ? 'border-red-300 bg-red-50' : 'border-slate-200'}
              `}
              value={athleteId}
              onChange={(e) => {
                setAthleteId(e.target.value);
                if (errors.athlete) setErrors((prev) => ({ ...prev, athlete: '' }));
              }}
            >
              <option value="">Choose athlete...</option>
              {athletes.map((a) => (
                <option key={a.uid} value={a.uid}>{a.displayName}</option>
              ))}
            </select>
            {errors.athlete && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <IconAlertCircle className="w-3 h-3" /> {errors.athlete}
              </p>
            )}
          </div>

          {/* Date Input */}
          <div className="space-y-2">
            <label htmlFor="date-input" className="text-sm font-bold text-slate-700 block">
              Schedule Date
            </label>
            <input
              id="date-input"
              type="date"
              className={`
                w-full p-3.5 bg-slate-50 border rounded-2xl
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${errors.date ? 'border-red-300 bg-red-50' : 'border-slate-200'}
              `}
              value={scheduledFor}
              onChange={(e) => setScheduledFor(e.target.value)}
            />
          </div>
        </div>

        {/* Workout Selection */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-bold text-slate-700">Select Workout</legend>
          {errors.workout && (
            <p className="text-xs text-red-600 flex items-center gap-1">
              <IconAlertCircle className="w-3 h-3" /> {errors.workout}
            </p>
          )}
          {workouts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
              {workouts.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setWorkoutId(w.id);
                    if (errors.workout) setErrors((prev) => ({ ...prev, workout: '' }));
                  }}
                  aria-pressed={workoutId === w.id}
                  className={`
                    text-left p-4 rounded-2xl border-2 transition-all duration-150
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                    ${workoutId === w.id
                      ? 'border-blue-500 bg-blue-50 shadow-sm'
                      : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                    }
                  `}
                >
                  <p className={`font-semibold text-sm leading-tight ${workoutId === w.id ? 'text-blue-700' : 'text-slate-900'}`}>
                    {w.name}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{w.exercises.length} exercises</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-2xl">
              No workouts available. Create some first!
            </div>
          )}
        </fieldset>

        <Button
          type="submit"
          className="w-full py-4 rounded-2xl font-semibold shadow-lg shadow-blue-200 bg-blue-600 hover:bg-blue-700"
          disabled={saving || workouts.length === 0 || athletes.length === 0}
        >
          {saving ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Creating...
            </span>
          ) : (
            'Create Assignment'
          )}
        </Button>
      </form>
    </div>
  );
}

interface AssignmentCardProps {
  assignment: Assignment;
  athlete?: { displayName: string; photoURL?: string | null };
  onReview: (id: string) => void;
  onDelete: (id: string) => void;
  isDeleting: boolean;
}

function AssignmentCard({ assignment, athlete, onReview, onDelete, isDeleting }: AssignmentCardProps) {
  const statusStyle = STATUS_STYLES[assignment.status];
  const isSubmitted = assignment.status === 'submitted';
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <article
      className={`
        group bg-white rounded-3xl p-5 
        border border-slate-100 shadow-sm
        hover:shadow-md hover:border-slate-200
        transition-all duration-200
        ${isDeleting ? 'opacity-50 pointer-events-none' : ''}
      `}
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div
          className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600
                     flex-shrink-0 flex items-center justify-center font-bold text-white
                     overflow-hidden shadow-sm"
          aria-hidden="true"
        >
          {athlete?.photoURL ? (
            <img src={athlete.photoURL} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-lg">{athlete?.displayName?.charAt(0) ?? '?'}</span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3 className="font-bold text-slate-900 text-lg truncate">
              {assignment.workoutSnapshot.name}
            </h3>
            <span
              className={`
                text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg tracking-tight
                whitespace-nowrap flex-shrink-0 ${statusStyle}
              `}
            >
              {assignment.status.replace('_', ' ')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
            <span className="font-semibold text-slate-700">
              {athlete?.displayName ?? 'Unknown Athlete'}
            </span>
            <span className="flex items-center gap-1.5">
              <IconCalendar className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <time dateTime={assignment.scheduledFor}>{assignment.scheduledFor}</time>
            </span>
          </div>

          {assignment.startedAt && (
            <div className="mt-4 flex gap-4 text-xs font-medium text-slate-400 border-t border-slate-100 pt-4">
              <span className="flex items-center gap-1.5">
                <IconClock className="w-3.5 h-3.5" aria-hidden="true" /> Started
              </span>
              {assignment.completedAt && (
                <span className="text-emerald-600 flex items-center gap-1.5">
                  <IconCheck className="w-3.5 h-3.5" aria-hidden="true" /> Completed
                </span>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="hidden sm:flex items-center gap-2 self-center">
          {isSubmitted ? (
            <Button
              size="sm"
              onClick={() => onReview(assignment.id)}
              className="rounded-xl px-4 shadow-md shadow-blue-200 bg-blue-600 hover:bg-blue-700"
            >
              Review
            </Button>
          ) : confirmDelete ? (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onDelete(assignment.id)}
                className="px-3 py-2 text-xs font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-2.5 text-slate-300 hover:text-red-500 transition-colors rounded-xl hover:bg-red-50"
              aria-label={`Delete assignment: ${assignment.workoutSnapshot.name}`}
            >
              <IconTrash className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Review Button */}
      {isSubmitted && (
        <button
          onClick={() => onReview(assignment.id)}
          className="sm:hidden mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold 
                     py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-200"
        >
          <IconCheck className="w-4 h-4" aria-hidden="true" />
          Mark as Reviewed
        </button>
      )}
    </article>
  );
}

function EmptyState({ filter }: { filter: FilterType }) {
  const message = filter === 'all'
    ? 'No assignments yet'
    : `No ${filter.replace('_', ' ')} assignments`;

  const subMessage = filter === 'all'
    ? 'Create your first assignment to get started'
    : 'Try selecting a different filter';

  return (
    <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
      <IconCalendar className="w-12 h-12 mx-auto text-slate-300 mb-4" aria-hidden="true" />
      <p className="text-slate-600 font-semibold text-lg">{message}</p>
      <p className="text-slate-400 mt-1">{subMessage}</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

export function AssignmentPage() {
  const { user } = useAuth();
  const {
    workouts,
    exercises,
    athletes,
    assignments,
  } = useCoachStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const coach = user as Coach;

  // Deduplicate assignments
  const uniqueAssignments = useMemo(() => {
    return Array.from(new Map(assignments.map((a) => [a.id, a])).values());
  }, [assignments]);

  // Filtered assignments
  const filteredAssignments = useMemo(() => {
    return uniqueAssignments
      .filter((a) => filter === 'all' || a.status === filter)
      .sort((a, b) => b.assignedAt - a.assignedAt);
  }, [uniqueAssignments, filter]);

  // Filter counts
  const filterCounts = useMemo(() => {
    const counts: Record<FilterType, number> = {
      all: uniqueAssignments.length,
      assigned: 0,
      in_progress: 0,
      submitted: 0,
      reviewed: 0,
    };
    uniqueAssignments.forEach((a) => {
      if (a.status in counts) counts[a.status as keyof typeof counts]++;
    });
    return counts;
  }, [uniqueAssignments]);

  // Create assignment
  const handleCreate = useCallback(
    async (data: { athleteId: string; workoutId: string; scheduledFor: string }) => {
      if (!coach?.uid) return;

      setSaving(true);
      setError(null);

      try {
        const workout = workouts.find((w) => w.id === data.workoutId);
        if (!workout) throw new Error('Workout not found');

        const workoutSnapshot: WorkoutSnapshot = {
          name: workout.name,
          description: workout.description,
          exercises: workout.exercises.map((we) => {
            const ex = exercises.find((e) => e.id === we.exerciseId);
            return {
              name: ex?.name || 'Unknown',
              sets: we.customSets ?? ex?.sets,
              repsMin: we.customRepsMin ?? ex?.repsMin,
              repsMax: we.customRepsMax ?? ex?.repsMax,
              restSeconds: we.customRestSeconds ?? ex?.restSeconds,
              tempo: ex?.tempo,
              notes: we.notes ?? ex?.notes,
              videoUrl: ex?.videoUrl,
            } as ExerciseSnapshot;
          }),
        };

        const assignmentData = {
          coachId: coach.uid,
          athleteId: data.athleteId,
          workoutId: data.workoutId,
          scheduledFor: data.scheduledFor,
          status: 'assigned' as const,
          workoutSnapshot,
          assignedAt: Date.now(),
        };

        await addDoc(collection(db, 'assignments'), assignmentData);
        setIsFormOpen(false);
      } catch (err) {
        console.error('Failed to create assignment:', err);
        setError('Failed to create assignment. Please try again.');
      } finally {
        setSaving(false);
      }
    },
    [coach?.uid, workouts, exercises]
  );

  const handleReview = useCallback(async (id: string) => {
    try {
      await updateDoc(doc(db, 'assignments', id), {
        status: 'reviewed',
        reviewedAt: Date.now(),
      });
    } catch (err) {
      console.error('Failed to mark as reviewed:', err);
      setError('Failed to update assignment. Please try again.');
    }
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    setDeletingId(id);
    try {
      await deleteDoc(doc(db, 'assignments', id));
    } catch (err) {
      console.error('Failed to delete assignment:', err);
      setError('Failed to delete assignment. Please try again.');
    } finally {
      setDeletingId(null);
    }
  }, []);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Error Toast */}
      {error && (
        <div
          role="alert"
          className="fixed top-4 right-4 z-50 bg-red-50 border border-red-200 text-red-700 
                     px-4 py-3 rounded-2xl shadow-lg flex items-center gap-3 animate-in slide-in-from-top"
        >
          <IconAlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{error}</span>
          <button
            onClick={() => setError(null)}
            className="p-1.5 hover:bg-red-100 rounded-xl transition-colors"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-8 border-gray-100">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">Management</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Assignments</h1>
          <p className="text-slate-500 mt-1">Track and review athlete progress</p>
        </div>

        <Button
          className="rounded-full px-6 shadow-lg text-white shadow-blue-200 bg-blue-600 hover:bg-blue-700 transition-all"
          onClick={() => setIsFormOpen(true)}
        >
          <IconPlus className="w-4 h-4 mr-2" aria-hidden="true" />
          Assign Workout
        </Button>
      </header>

      {/* Filter Pills */}
      <FilterPills
        activeFilter={filter}
        onFilterChange={setFilter}
        counts={filterCounts}
      />

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Assignment List */}
        <section aria-label="Assignment list" className="lg:col-span-2 space-y-4">
          {filteredAssignments.length > 0 ? (
            filteredAssignments.map((assignment) => {
              const athlete = athletes.find((a) => a.uid === assignment.athleteId);
              return (
                <AssignmentCard
                  key={assignment.id}
                  assignment={assignment}
                  athlete={athlete}
                  onReview={handleReview}
                  onDelete={handleDelete}
                  isDeleting={deletingId === assignment.id}
                />
              );
            })
          ) : (
            <EmptyState filter={filter} />
          )}
        </section>

        {/* Sidebar: Form or Stats */}
        <aside className="space-y-6">
          {isFormOpen ? (
            <AssignmentForm
              athletes={athletes}
              workouts={workouts}
              onSubmit={handleCreate}
              onClose={() => setIsFormOpen(false)}
              saving={saving}
            />
          ) : (
            <>
              {/* Quick Stats */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Overview</h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                    <span className="text-sm font-medium text-slate-600">Total Assignments</span>
                    <span className="text-xl font-black text-slate-900">{filterCounts.all}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-amber-50 rounded-2xl">
                    <span className="text-sm font-medium text-amber-700">In Progress</span>
                    <span className="text-xl font-black text-amber-600">{filterCounts.in_progress}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-2xl">
                    <span className="text-sm font-medium text-blue-700">Needs Review</span>
                    <span className="text-xl font-black text-blue-600">{filterCounts.submitted}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-2xl">
                    <span className="text-sm font-medium text-emerald-700">Completed</span>
                    <span className="text-xl font-black text-emerald-600">{filterCounts.reviewed}</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-6 border border-blue-100">
                <h3 className="font-bold text-slate-800 mb-2">Quick Tip</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Assignments marked as "Submitted" are waiting for your review. Click "Review" to mark them as completed.
                </p>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}