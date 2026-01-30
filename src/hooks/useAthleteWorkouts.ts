'use client';

import { useMemo } from 'react';
import { useAthleteStore } from '@/lib/firebase/management/athlete-store';
import { Assignment, ExerciseSnapshot, WorkoutSnapshot } from '@/types';

// Derived workout type from assignment
export interface AthleteWorkout {
  assignmentId: string;
  workoutName: string;
  workoutDescription: string;
  exercises: ExerciseSnapshot[];
  scheduledFor: string;
  status: Assignment['status'];
  coachId: string;
  assignedAt: number;
  startedAt?: number;
  completedAt?: number;
  reviewedAt?: number;
}

export function useAthleteWorkouts() {
  const { assignments } = useAthleteStore();

  // Convert assignments to workouts
  const workouts = useMemo((): AthleteWorkout[] => {
    return assignments.map((assignment) => ({
      assignmentId: assignment.id,
      workoutName: assignment.workoutSnapshot.name,
      workoutDescription: assignment.workoutSnapshot.description || '',
      exercises: assignment.workoutSnapshot.exercises,
      scheduledFor: assignment.scheduledFor,
      status: assignment.status,
      coachId: assignment.coachId,
      assignedAt: assignment.assignedAt,
      startedAt: assignment.startedAt,
      completedAt: assignment.completedAt,
      reviewedAt: assignment.reviewedAt,
    }));
  }, [assignments]);

  // Group by status
  const pendingWorkouts = useMemo(
    () => workouts.filter((w) => w.status === 'assigned'),
    [workouts]
  );

  const inProgressWorkouts = useMemo(
    () => workouts.filter((w) => w.status === 'in_progress'),
    [workouts]
  );

  const completedWorkouts = useMemo(
    () => workouts.filter((w) => w.status === 'submitted' || w.status === 'reviewed'),
    [workouts]
  );

  // Get workouts for a specific date
  const getWorkoutsByDate = (date: string) => {
    return workouts.filter((w) => w.scheduledFor === date);
  };

  // Get today's workouts
  const todaysWorkouts = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return workouts.filter((w) => w.scheduledFor === today);
  }, [workouts]);

  // Get upcoming workouts (not yet started)
  const upcomingWorkouts = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return workouts
      .filter((w) => w.scheduledFor >= today && w.status === 'assigned')
      .sort((a, b) => a.scheduledFor.localeCompare(b.scheduledFor));
  }, [workouts]);

  return {
    workouts,
    pendingWorkouts,
    inProgressWorkouts,
    completedWorkouts,
    todaysWorkouts,
    upcomingWorkouts,
    getWorkoutsByDate,
    totalWorkouts: workouts.length,
    totalCompleted: completedWorkouts.length,
  };
}