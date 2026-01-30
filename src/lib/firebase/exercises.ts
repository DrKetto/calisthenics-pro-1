import { addDoc, deleteDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';
import type { Exercise } from '@/types';
import { db } from './firebase';
import { exerciseDocRef, exercisesCollectionRef } from './paths';

export type ExerciseCreate = Omit<Exercise, 'id'>;
export type ExerciseUpdate = Partial<Omit<Exercise, 'id'>>;

export async function createExercise(coachId: string, data: ExerciseCreate) {
  const docRef = await addDoc(exercisesCollectionRef(coachId), data);
  return docRef.id;
}

export async function updateExerciseDoc(
  coachId: string,
  exerciseId: string,
  data: ExerciseUpdate
) {
  await updateDoc(exerciseDocRef(coachId, exerciseId), data);
}

export async function deleteExerciseDoc(coachId: string, exerciseId: string) {
  await deleteDoc(exerciseDocRef(coachId, exerciseId));
}

/**
 * Seed multiple exercises in one batch.
 * Returns the created exercises including generated ids.
 */
export async function batchSeedExercises(
  coachId: string,
  seeds: ExerciseCreate[]
): Promise<Exercise[]> {
  const batch = writeBatch(db);
  const c = exercisesCollectionRef(coachId);

  const createdExercises: Exercise[] = [];

  for (const ex of seeds) {
    // create a new doc ref with an auto id
    const ref = doc(c);
    batch.set(ref, ex);

    createdExercises.push({
      ...ex,
      id: ref.id,
    });
  }

  await batch.commit();
  return createdExercises;
}
