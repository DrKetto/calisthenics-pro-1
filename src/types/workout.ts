// Firestore: /coaches/{coachId}/workouts/{workoutId}

import { WorkoutExercise } from './exercise';

export interface Workout {
  id: string;
  coachId: string;
  name: string;
  description: string;
  exercises: WorkoutExercise[];
  estimatedDuration?: number;
  createdAt: number;
  updatedAt?: number;
}