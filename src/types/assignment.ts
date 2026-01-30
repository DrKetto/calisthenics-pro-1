// Firestore: /assignments/{assignmentId}

export interface ExerciseSnapshot {
    name: string;
    sets: number;
    repsMin: number;
    repsMax: number;
    restSeconds: number;
    tempo?: string;
    notes?: string;
    videoUrl?: string;
  }
  
  export interface WorkoutSnapshot {
    name: string;
    description: string;
    exercises: ExerciseSnapshot[];
  }
  
  export type AssignmentStatus =
    | 'assigned'
    | 'in_progress'
    | 'submitted'
    | 'reviewed';
  
  export interface Assignment {
    id: string;
    coachId: string;
    athleteId: string;
    workoutId: string;
    scheduledFor: string;        // ISO date: "2026-01-27"
    status: AssignmentStatus;
    workoutSnapshot: WorkoutSnapshot;
    assignedAt: number;
    startedAt?: number;
    completedAt?: number;
    reviewedAt?: number;
  }