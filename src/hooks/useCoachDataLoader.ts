'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useCoachStore } from '@/lib/firebase/management/coach-store';
import {
  getExercisesByCoach,
  getAthletesByCoach,
  getWorkoutsByCoach,
  getAssignmentsByCoach,
} from '@/lib/firebase/management/coach-helpers';

export function useCoachDataLoader() {
  const { user, isCoach } = useAuth();
  const { setExercises, setAthletes, setWorkouts, setAssignments } = useCoachStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.uid || !isCoach) {
      setLoading(false);
      return;
    }

    const loadAllData = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log('Loading coach data for:', user.uid);

        // Load all data in parallel
        const [exercises, athletes, workouts, assignments] = await Promise.all([
          getExercisesByCoach(user.uid),
          getAthletesByCoach(user.uid),
          getWorkoutsByCoach(user.uid),
          getAssignmentsByCoach(user.uid),
        ]);

        console.log('Loaded data:', { exercises, athletes, workouts, assignments });

        setExercises(exercises);
        setAthletes(athletes);
        setWorkouts(workouts);
        setAssignments(assignments);
      } catch (err) {
        console.error('Error loading coach data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    loadAllData();
  }, [user?.uid, isCoach, setExercises, setAthletes, setWorkouts, setAssignments]);

  return { loading, error };
}