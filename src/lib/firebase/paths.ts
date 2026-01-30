import { collection, doc, type CollectionReference, type DocumentReference } from 'firebase/firestore';
import { db } from './firebase';
import type { Exercise } from '@/types';

export function coachesCollectionRef() {
  return collection(db, 'coaches');
}

export function coachDocRef(coachId: string): DocumentReference {
  if (!coachId) throw new Error('No coachId');
  return doc(db, 'coaches', coachId);
}

export function exercisesCollectionRef(coachId: string): CollectionReference {
  if (!coachId) throw new Error('No coachId');
  return collection(db, 'coaches', coachId, 'exercises');
}

export function exerciseDocRef(coachId: string, exerciseId: string): DocumentReference {
  if (!coachId) throw new Error('No coachId');
  if (!exerciseId) throw new Error('No exerciseId');
  return doc(db, 'coaches', coachId, 'exercises', exerciseId);
}

/**
 * If you want typed collections (optional):
 * Firestore "collection" typing is not enforced at runtime, but helps TS.
 */
export type ExerciseCreate = Omit<Exercise, 'id'>;
export type ExerciseUpdate = Partial<Omit<Exercise, 'id'>>;
