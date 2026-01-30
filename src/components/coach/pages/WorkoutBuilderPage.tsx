'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { collection, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useCoachStore } from '@/lib/firebase/management/coach-store';
import { Button, Input, Textarea } from '@/components/ui';
import {
  IconPlus,
  IconTrash,
  IconEdit,
  IconClipboard,
  IconCheck,
  IconSearch,
  IconX,
  IconChevronUp,
  IconChevronDown,
  IconAlertCircle,
} from '@/components/shared/icons';
import { Workout, WorkoutExercise, Coach } from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// Types & Initial State
// ─────────────────────────────────────────────────────────────────────────────

interface FormState {
  name: string;
  description: string;
  selectedExercises: WorkoutExercise[];
}

const INITIAL_FORM: FormState = {
  name: '',
  description: '',
  selectedExercises: [],
};

// ─────────────────────────────────────────────────────────────────────────────
// Sub-Components
// ─────────────────────────────────────────────────────────────────────────────

interface WorkoutCardProps {
  workout: Workout;
  exercises: { id: string; name: string }[];
  onEdit: () => void;
  onDelete: () => void;
  isDeleting: boolean;
}

function WorkoutCard({ workout, exercises, onEdit, onDelete, isDeleting }: WorkoutCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <article
      className={`
        group bg-white rounded-3xl border border-slate-100 shadow-sm p-6
        hover:shadow-md hover:border-slate-200 transition-all duration-200
        ${isDeleting ? 'opacity-50 pointer-events-none' : ''}
      `}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
          <IconClipboard className="w-6 h-6 text-blue-600" aria-hidden="true" />
        </div>
        <div className="flex gap-1">
          <button
            onClick={onEdit}
            aria-label={`Edit ${workout.name}`}
            className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
          >
            <IconEdit className="w-4 h-4" />
          </button>
          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button
                onClick={onDelete}
                className="px-3 py-1.5 text-xs font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              aria-label={`Delete ${workout.name}`}
              className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
            >
              <IconTrash className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <h3 className="font-bold text-slate-900 text-lg mb-1 truncate">{workout.name}</h3>
      <p className="text-sm text-slate-500 line-clamp-2 mb-5 min-h-[2.5rem]">
        {workout.description || 'No notes provided.'}
      </p>

      {/* Exercise Preview */}
      <div className="space-y-2 border-t border-slate-100 pt-4">
        {workout.exercises.slice(0, 3).map((we, i) => (
          <div key={`${we.exerciseId}-${i}`} className="flex items-center gap-3 text-sm text-slate-600">
            <span className="w-5 h-5 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400">
              {i + 1}
            </span>
            <span className="font-medium truncate">
              {exercises.find((e) => e.id === we.exerciseId)?.name || 'Exercise'}
            </span>
          </div>
        ))}
        {workout.exercises.length > 3 && (
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wide pt-2 pl-8">
            + {workout.exercises.length - 3} more exercises
          </p>
        )}
        {workout.exercises.length === 0 && (
          <p className="text-sm text-slate-400 italic">No exercises added</p>
        )}
      </div>
    </article>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

export function WorkoutBuilderPage() {
  const { user } = useAuth();
  const { exercises, workouts, setWorkouts, updateWorkout, removeWorkout } = useCoachStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);

  const coach = user as Coach;

  // Memoized filtered workouts (deduplicated)
  const filteredWorkouts = useMemo(() => {
    const uniqueWorkouts = Array.from(new Map(workouts.map((w) => [w.id, w])).values());
    if (!searchQuery.trim()) return uniqueWorkouts;
    const query = searchQuery.toLowerCase();
    return uniqueWorkouts.filter((w) => w.name.toLowerCase().includes(query));
  }, [workouts, searchQuery]);

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // ─────────────────────────────────────────────────────────────────────────────
  // Handlers
  // ─────────────────────────────────────────────────────────────────────────────

  const toggleExercise = useCallback((exerciseId: string) => {
    setForm((prev) => {
      const exists = prev.selectedExercises.find((e) => e.exerciseId === exerciseId);
      if (exists) {
        return {
          ...prev,
          selectedExercises: prev.selectedExercises
            .filter((e) => e.exerciseId !== exerciseId)
            .map((e, idx) => ({ ...e, order: idx + 1 })),
        };
      }
      return {
        ...prev,
        selectedExercises: [
          ...prev.selectedExercises,
          { exerciseId, order: prev.selectedExercises.length + 1 },
        ],
      };
    });
  }, []);

  const moveExercise = useCallback((idx: number, direction: 'up' | 'down') => {
    setForm((prev) => {
      const newList = [...prev.selectedExercises];
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= newList.length) return prev;
      [newList[idx], newList[targetIdx]] = [newList[targetIdx], newList[idx]];
      return {
        ...prev,
        selectedExercises: newList.map((e, i) => ({ ...e, order: i + 1 })),
      };
    });
  }, []);

  const closeForm = useCallback(() => {
    setForm(INITIAL_FORM);
    setEditingId(null);
    setIsEditing(false);
  }, []);

  const startEdit = useCallback((workout: Workout) => {
    setForm({
      name: workout.name,
      description: workout.description,
      selectedExercises: workout.exercises,
    });
    setEditingId(workout.id);
    setIsEditing(true);
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!coach?.uid || form.selectedExercises.length === 0 || !form.name.trim()) return;

      setSaving(true);
      setError(null);

      try {
        const workoutData = {
          name: form.name.trim(),
          description: form.description.trim(),
          exercises: form.selectedExercises,
          coachId: coach.uid,
          updatedAt: Date.now(),
        };

        if (editingId) {
          const workoutRef = doc(db, 'coaches', coach.uid, 'workouts', editingId);
          await updateDoc(workoutRef, workoutData);
          updateWorkout(editingId, workoutData);
        } else {
          const workoutsRef = collection(db, 'coaches', coach.uid, 'workouts');
          const docRef = await addDoc(workoutsRef, {
            ...workoutData,
            createdAt: Date.now(),
          });

          const newWorkout: Workout = {
            ...workoutData,
            id: docRef.id,
            createdAt: Date.now(),
          };

          if (!workouts.some((w) => w.id === docRef.id)) {
            setWorkouts([...workouts, newWorkout]);
          }
        }
        closeForm();
      } catch (err) {
        console.error('Failed to save workout:', err);
        setError('Failed to save workout. Please try again.');
      } finally {
        setSaving(false);
      }
    },
    [coach?.uid, form, editingId, updateWorkout, setWorkouts, workouts, closeForm]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (!coach?.uid) return;

      setDeletingId(id);
      setError(null);

      try {
        const workoutRef = doc(db, 'coaches', coach.uid, 'workouts', id);
        await deleteDoc(workoutRef);
        removeWorkout(id);
      } catch (err) {
        console.error('Failed to delete workout:', err);
        setError('Failed to delete workout. Please try again.');
      } finally {
        setDeletingId(null);
      }
    },
    [coach?.uid, removeWorkout]
  );

  // ─────────────────────────────────────────────────────────────────────────────
  // Editor View
  // ─────────────────────────────────────────────────────────────────────────────

  if (isEditing) {
    return (
      <div className="max-w-7xl mx-auto space-y-8 pb-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-8 border-gray-100">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">Workout Builder</p>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {editingId ? 'Edit Workout' : 'Create New Workout'}
            </h1>
            <p className="text-slate-500 mt-1">Design your workout template</p>
          </div>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="rounded-full px-6 border-slate-200 hover:bg-slate-50 transition-all"
              onClick={closeForm}
            >
              Cancel
            </Button>
            <Button
              className="rounded-full px-6 shadow-lg text-white shadow-blue-200 bg-blue-600 hover:bg-blue-700 transition-all"
              onClick={handleSubmit}
              disabled={saving || !form.name.trim() || form.selectedExercises.length === 0}
            >
              {saving ? 'Saving...' : editingId ? 'Update Workout' : 'Create Workout'}
            </Button>
          </div>
        </header>

        {/* Form Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Basic Info + Selected */}
          <section className="lg:col-span-2 space-y-6">
            {/* Basic Info Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Workout Details</h2>
              <Input
                label="Workout Name"
                placeholder="e.g. Upper Body Power"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Textarea
                label="Coach Notes (Optional)"
                placeholder="Focus on explosive tempo, rest 60s between sets..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
              />
            </div>

            {/* Selected Exercises */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Workout Order
                </h2>
                {form.selectedExercises.length > 0 && (
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                    {form.selectedExercises.length} exercises
                  </span>
                )}
              </div>

              {form.selectedExercises.length > 0 ? (
                <div className="space-y-2">
                  {form.selectedExercises.map((se, idx) => (
                    <div
                      key={`${se.exerciseId}-${idx}`}
                      className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl group hover:bg-slate-100 transition-colors"
                    >
                      <span className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-sm font-bold text-slate-500">
                        {idx + 1}
                      </span>
                      <p className="flex-1 font-semibold text-slate-700 truncate">
                        {exercises.find((e) => e.id === se.exerciseId)?.name || 'Unknown'}
                      </p>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => moveExercise(idx, 'up')}
                          disabled={idx === 0}
                          aria-label="Move up"
                          className="p-2 hover:bg-white rounded-xl transition-colors disabled:opacity-30"
                        >
                          <IconChevronUp className="w-4 h-4 text-slate-500" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveExercise(idx, 'down')}
                          disabled={idx === form.selectedExercises.length - 1}
                          aria-label="Move down"
                          className="p-2 hover:bg-white rounded-xl transition-colors disabled:opacity-30"
                        >
                          <IconChevronDown className="w-4 h-4 text-slate-500" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleExercise(se.exerciseId)}
                          aria-label="Remove"
                          className="p-2 hover:bg-red-50 rounded-xl transition-colors text-slate-400 hover:text-red-500"
                        >
                          <IconX className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-40 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400">
                  <IconClipboard className="w-8 h-8 mb-2 text-slate-300" />
                  <p className="text-sm font-medium">No exercises selected</p>
                  <p className="text-xs">Choose from the library →</p>
                </div>
              )}
            </div>
          </section>

          {/* Right: Exercise Library */}
          <aside>
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sticky top-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
                Exercise Library
              </h2>
              <p className="text-xs text-slate-500 mb-4">{exercises.length} exercises available</p>

              <div className="max-h-[500px] overflow-y-auto space-y-2 pr-1">
                {exercises.length > 0 ? (
                  exercises.map((ex) => {
                    const isSelected = form.selectedExercises.some((s) => s.exerciseId === ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => toggleExercise(ex.id)}
                        aria-pressed={isSelected}
                        className={`
                          w-full flex items-center justify-between p-4 rounded-2xl transition-all border-2
                          ${isSelected
                            ? 'bg-blue-50 border-blue-200'
                            : 'bg-slate-50 border-transparent hover:bg-white hover:border-slate-200'
                          }
                        `}
                      >
                        <div className="text-left">
                          <p className={`font-semibold text-sm ${isSelected ? 'text-blue-700' : 'text-slate-700'}`}>
                            {ex.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {ex.sets} sets · {ex.repsMin}-{ex.repsMax} reps
                          </p>
                        </div>
                        {isSelected ? (
                          <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                            <IconCheck className="w-4 h-4 text-white" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full border-2 border-slate-300 flex items-center justify-center">
                            <IconPlus className="w-3 h-3 text-slate-400" />
                          </div>
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="text-center py-12 text-slate-400">
                    <p className="text-sm font-medium">No exercises yet</p>
                    <p className="text-xs mt-1">Create exercises first</p>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // List View
  // ─────────────────────────────────────────────────────────────────────────────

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
            aria-label="Dismiss error"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-8 border-gray-100">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">Library</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Workouts</h1>
          <p className="text-slate-500 mt-1">{filteredWorkouts.length} templates available</p>
        </div>

        <Button
          className="rounded-full px-6 shadow-lg text-white shadow-blue-200 bg-blue-600 hover:bg-blue-700 transition-all"
          onClick={() => setIsEditing(true)}
        >
          <IconPlus className="w-4 h-4 mr-2" aria-hidden="true" />
          New Workout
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
          placeholder="Search your workout library..."
          aria-label="Search workouts"
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl
                     shadow-sm outline-none focus:ring-2 focus:ring-blue-100 
                     focus:border-blue-400 transition-all"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Grid */}
      {filteredWorkouts.length > 0 ? (
        <section aria-label="Workout list" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWorkouts.map((workout) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              exercises={exercises}
              onEdit={() => startEdit(workout)}
              onDelete={() => handleDelete(workout.id)}
              isDeleting={deletingId === workout.id}
            />
          ))}
        </section>
      ) : (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
          <IconClipboard className="w-12 h-12 mx-auto text-slate-300 mb-4" aria-hidden="true" />
          <p className="text-slate-600 font-semibold text-lg">
            {searchQuery ? 'No workouts match your search' : 'No workouts yet'}
          </p>
          <p className="text-slate-400 mt-1">
            {searchQuery ? 'Try a different search term' : 'Create your first workout template to get started'}
          </p>
          {!searchQuery && (
            <Button
              className="mt-6 rounded-full px-6 text-white"
              onClick={() => setIsEditing(true)}
            >
              <IconPlus className="w-4 h-4 mr-2" />
              Create Workout
            </Button>
          )}
        </div>
      )}
    </div>
  );
}