// Firestore: /athletes/{athleteId}/exerciseLogs/{logId}

export interface SetLog {
    setNumber: number;
    repsCompleted: number;
    weight?: number;
    rpe?: number;
    note?: string;
  }
  
  export interface ExerciseLog {
    id: string;
    assignmentId: string;
    athleteId: string;
    exerciseIndex: number;
    exerciseName: string;
    sets: SetLog[];
    completedAt: number;
  }