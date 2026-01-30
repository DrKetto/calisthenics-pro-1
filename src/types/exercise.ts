// Firestore: /coaches/{coachId}/exercises/{exerciseId}

export interface Exercise {
    id: string;
    coachId: string;
    name: string;
    description: string;
    sets: number;
    repsMin: number;
    repsMax: number;
    restSeconds: number;
    tempo?: string;
    notes?: string;
    videoUrl?: string;
    createdAt: number;
    updatedAt?: number;
  }
  
  export interface WorkoutExercise {
    exerciseId: string;
    order: number;
    customSets?: number;
    customRepsMin?: number;
    customRepsMax?: number;
    customRestSeconds?: number;
    notes?: string;
  }