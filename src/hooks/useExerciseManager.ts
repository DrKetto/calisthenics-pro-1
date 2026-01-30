'use client';
import { useMemo, useState } from 'react';
import type { Coach, Exercise } from '@/types';
import { useCoachStore } from '@/lib/firebase/management/coach-store';
import { defaultExerciseForm, type ExerciseFormState } from '@/seed-features/exercises/model/exerciseForm';
import {
  batchSeedExercises,
  createExercise,
  deleteExerciseDoc,
  updateExerciseDoc,
} from '@/lib/firebase/exercises';
import { buildCalisthenicsSeedExercises } from '@/seed-features/exercises/model/seed/calisthenicsSeed';

function toErrorMessage(err: unknown) {
  const anyErr = err as any;
  return anyErr?.code ? `${anyErr.code}: ${anyErr.message}` : String(anyErr?.message ?? err);
}

export function useExerciseManager(coach: Coach | null) {
  const { exercises, addExercise, updateExercise, removeExercise } = useCoachStore();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ExerciseFormState>(defaultExerciseForm);
  const [searchQuery, setSearchQuery] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return exercises;
    return exercises.filter((ex) => {
      const name = (ex.name ?? '').toLowerCase();
      const desc = (ex.description ?? '').toLowerCase();
      return name.includes(q) || desc.includes(q);
    });
  }, [exercises, searchQuery]);

  const startAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setForm(defaultExerciseForm);
  };

  const startEdit = (exercise: Exercise) => {
    setForm({
      name: exercise.name ?? '',
      description: exercise.description ?? '',
      sets: exercise.sets ?? 3,
      repsMin: exercise.repsMin ?? 8,
      repsMax: exercise.repsMax ?? 12,
      restSeconds: exercise.restSeconds ?? 90,
      tempo: exercise.tempo || '',
      notes: exercise.notes || '',
      videoUrl: exercise.videoUrl || '',
    });
    setEditingId(exercise.id);
    setIsAdding(false);
  };

  const cancel = () => {
    setForm(defaultExerciseForm);
    setEditingId(null);
    setIsAdding(false);
  };

  const create = async () => {
    if (!coach?.uid) throw new Error('Not signed in as a coach yet.');
    const exerciseData: Omit<Exercise, 'id'> = {
      ...form,
      coachId: coach.uid,
      createdAt: Date.now(),
    };
    const id = await createExercise(coach.uid, exerciseData);
    addExercise({ ...exerciseData, id });
    setForm(defaultExerciseForm);
    setIsAdding(false);
  };

  const update = async () => {
    if (!coach?.uid || !editingId) return;
    const updateData: Partial<Exercise> = {
      ...form,
      updatedAt: Date.now(),
    };
    await updateExerciseDoc(coach.uid, editingId, updateData);
    updateExercise(editingId, updateData);
    setForm(defaultExerciseForm);
    setEditingId(null);
  };

  const remove = async (id: string) => {
    if (!coach?.uid) return;
    await deleteExerciseDoc(coach.uid, id);
    removeExercise(id);
  };

  const seed10 = async () => {
    if (!coach?.uid) return;

    const seeds = buildCalisthenicsSeedExercises(coach.uid);
    const createdExercises = await batchSeedExercises(coach.uid, seeds);

    createdExercises.forEach((exercise) => {
      addExercise(exercise);
    });
  };

  const runSafely = async (fn: () => Promise<void>) => {
    setSaving(true);
    try {
      await fn();
    } catch (err) {
      console.error(err);
      alert(toErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return {
    exercises,
    filteredExercises,
    isAdding,
    editingId,
    form,
    searchQuery,
    saving,
    setForm,
    setSearchQuery,
    startAdd,
    startEdit,
    cancel,
    handleCreate: () => runSafely(create),
    handleUpdate: () => runSafely(update),
    handleDelete: (id: string) =>
      runSafely(async () => {
        if (!confirm('Are you sure you want to delete this exercise?')) return;
        await remove(id);
      }),
    handleSeed: () => runSafely(seed10),
  };
}