// Firestore Collection: /athletes/{athleteId}

export interface Athlete {
    uid: string;
    email: string;
    displayName: string;
    photoURL: string | null;
    role: 'athlete';
    coachIds: string[];           // All coaches this athlete is linked to
    activeCoachId: string | null; // Currently selected coach (for viewing workouts)
    programIds: string[];         // List of assigned program/workout IDs
    profileComplete: boolean;
    goals?: string;
    currentWeight?: number;
    targetWeight?: number;
    createdAt: number;
    updatedAt?: number;
  }