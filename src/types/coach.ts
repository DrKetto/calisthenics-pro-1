import type { CoachSpecializationId } from '@/lib/coach/specializations';

export interface Coach {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  role: 'coach';
  athleteIds: string[];
  profileComplete: boolean;
  bio?: string;
  specializations?: CoachSpecializationId[];
  createdAt: number;
  updatedAt?: number;
}

export type UpdateCoachData = Partial<Pick<Coach, 'displayName' | 'bio' | 'specializations' | 'photoURL'>>;