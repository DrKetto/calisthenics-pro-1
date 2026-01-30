'use client';

import { useState, useCallback, useMemo } from 'react';
import { doc, updateDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useAthleteStore } from '@/lib/firebase/management/athlete-store';
import { Assignment, ExerciseLog, ExerciseSnapshot } from '@/types';

interface UseAthleteAssignmentOptions {
  assignmentId: string;
}

export function useAthleteAssignment({ assignmentId }: UseAthleteAssignmentOptions) {
  const { user } = useAuth();
  const { assignments, exerciseLogs, updateAssignment, addExerciseLog } = useAthleteStore();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get the specific assignment
  const assignment = useMemo(
    () => assignments.find((a) => a.id === assignmentId) || null,
    [assignments, assignmentId]
  );

  // Get exercises from the workout snapshot
  const exercises = useMemo(
    () => assignment?.workoutSnapshot.exercises || [],
    [assignment]
  );

  // Get logs for this assignment
  const logs = useMemo(
    () => exerciseLogs.filter((log) => log.assignmentId === assignmentId),
    [exerciseLogs, assignmentId]
  );

  // Check if an exercise has been logged
  const isExerciseLogged = useCallback(
    (exerciseIndex: number) => {
      return logs.some((log) => log.exerciseIndex === exerciseIndex);
    },
    [logs]
  );

  // Get log for a specific exercise
  const getExerciseLog = useCallback(
    (exerciseIndex: number) => {
      return logs.find((log) => log.exerciseIndex === exerciseIndex) || null;
    },
    [logs]
  );

  // Calculate progress
  const progress = useMemo(() => {
    if (exercises.length === 0) return 0;
    const completedCount = exercises.filter((_, idx) => isExerciseLogged(idx)).length;
    return Math.round((completedCount / exercises.length) * 100);
  }, [exercises, isExerciseLogged]);

  // Start the workout
  const startWorkout = useCallback(async () => {
    if (!assignment || assignment.status !== 'assigned') return;

    setLoading(true);
    setError(null);

    try {
      await updateDoc(doc(db, 'assignments', assignmentId), {
        status: 'in_progress',
        startedAt: Date.now(),
      });
      updateAssignment(assignmentId, {
        status: 'in_progress',
        startedAt: Date.now(),
      });
    } catch (err) {
      console.error('Failed to start workout:', err);
      setError('Failed to start workout');
    } finally {
      setLoading(false);
    }
  }, [assignment, assignmentId, updateAssignment]);

  // Log an exercise completion
  const logExercise = useCallback(
    async (
      exerciseIndex: number,
      data: {
        setsCompleted: number;
        repsPerSet: number[];
        weight?: number;
        notes?: string;
        rpe?: number; // Rate of Perceived Exertion 1-10
      }
    ) => {
      if (!user?.uid || !assignment) return;

      setLoading(true);
      setError(null);

      try {
        const exercise = exercises[exerciseIndex];
        if (!exercise) throw new Error('Exercise not found');

        const logData: Omit<ExerciseLog, 'id'> = {
          assignmentId,
          athleteId: user.uid,
          exerciseIndex,
          exerciseName: exercise.name,
          sets: data.repsPerSet.map((reps, idx) => ({
            setNumber: idx + 1,
            repsCompleted: reps,
            weight: data.weight,
            rpe: data.rpe,
          })),
          completedAt: Date.now(),
        };

        const docRef = await addDoc(collection(db, 'exerciseLogs'), logData);
        addExerciseLog({ id: docRef.id, ...logData });
      } catch (err) {
        console.error('Failed to log exercise:', err);
        setError('Failed to log exercise');
      } finally {
        setLoading(false);
      }
    },
    [user?.uid, assignment, assignmentId, exercises, addExerciseLog]
  );

  // Submit the workout
  const submitWorkout = useCallback(async () => {
    if (!assignment || assignment.status !== 'in_progress') return;

    setLoading(true);
    setError(null);

    try {
      await updateDoc(doc(db, 'assignments', assignmentId), {
        status: 'submitted',
        completedAt: Date.now(),
      });
      updateAssignment(assignmentId, {
        status: 'submitted',
        completedAt: Date.now(),
      });
    } catch (err) {
      console.error('Failed to submit workout:', err);
      setError('Failed to submit workout');
    } finally {
      setLoading(false);
    }
  }, [assignment, assignmentId, updateAssignment]);

  return {
    assignment,
    exercises,
    logs,
    progress,
    loading,
    error,
    // Actions
    startWorkout,
    logExercise,
    submitWorkout,
    // Helpers
    isExerciseLogged,
    getExerciseLog,
    // Status checks
    isAssigned: assignment?.status === 'assigned',
    isInProgress: assignment?.status === 'in_progress',
    isSubmitted: assignment?.status === 'submitted',
    isReviewed: assignment?.status === 'reviewed',
    isCompleted: assignment?.status === 'submitted' || assignment?.status === 'reviewed',
  };
}