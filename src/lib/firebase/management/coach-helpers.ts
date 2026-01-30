import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  getDocs,
  getDoc,
  documentId,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import {
  Exercise,
  Workout,
  Assignment,
  WorkoutSnapshot,
  ExerciseSnapshot,
  Athlete,
  Coach,
  UpdateCoachData,
} from '@/types';

// ============ PROFILE & STORAGE ============

export async function uploadCoachAvatar(uid: string, file: File): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const filePath = `coaches/${uid}/profile_${Date.now()}.${fileExt}`;
  const storageRef = ref(storage, filePath);
  
  const snapshot = await uploadBytes(storageRef, file);
  return await getDownloadURL(snapshot.ref);
}

export async function updateCoachProfile(uid: string, data: UpdateCoachData): Promise<void> {
  const coachRef = doc(db, 'coaches', uid);
  await updateDoc(coachRef, {
    ...data,
    updatedAt: Date.now(),
  });
}

// ============ EXERCISES (SUBCOLLECTION) ============

export async function getExercisesByCoach(coachId: string): Promise<Exercise[]> {
  // Exercises are stored in /coaches/{coachId}/exercises/
  const exercisesRef = collection(db, 'coaches', coachId, 'exercises');
  const snapshot = await getDocs(exercisesRef);
  
  const exercises = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  } as Exercise));
  
  console.log('Fetched exercises:', exercises); // Debug
  return exercises;
}

export async function createExercise(coachId: string, data: Omit<Exercise, 'id'>): Promise<string> {
  // Create in subcollection /coaches/{coachId}/exercises/
  const exercisesRef = collection(db, 'coaches', coachId, 'exercises');
  const docRef = await addDoc(exercisesRef, {
    ...data,
    coachId,
    createdAt: Date.now(),
  });
  return docRef.id;
}

export async function updateExercise(coachId: string, exerciseId: string, data: Partial<Exercise>): Promise<void> {
  const exerciseRef = doc(db, 'coaches', coachId, 'exercises', exerciseId);
  await updateDoc(exerciseRef, {
    ...data,
    updatedAt: Date.now(),
  });
}

export async function deleteExercise(coachId: string, exerciseId: string): Promise<void> {
  const exerciseRef = doc(db, 'coaches', coachId, 'exercises', exerciseId);
  await deleteDoc(exerciseRef);
}

// ============ WORKOUTS ============

export async function getWorkoutsByCoach(coachId: string): Promise<Workout[]> {
  const q = query(collection(db, 'workouts'), where('coachId', '==', coachId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Workout));
}

export async function createWorkout(data: Omit<Workout, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'workouts'), data);
  return docRef.id;
}

export async function updateWorkout(id: string, data: Partial<Workout>): Promise<void> {
  await updateDoc(doc(db, 'workouts', id), data);
}

export async function deleteWorkout(id: string): Promise<void> {
  await deleteDoc(doc(db, 'workouts', id));
}

// ============ ASSIGNMENTS ============

export async function getAssignmentsByCoach(coachId: string): Promise<Assignment[]> {
  const q = query(collection(db, 'assignments'), where('coachId', '==', coachId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Assignment));
}

export async function createAssignment(
  coachId: string,
  athleteId: string,
  workout: Workout,
  exercises: Exercise[],
  scheduledFor: string
): Promise<string> {
  const workoutSnapshot: WorkoutSnapshot = {
    name: workout.name,
    description: workout.description,
    exercises: workout.exercises.map((we) => {
      const exercise = exercises.find((e) => e.id === we.exerciseId);
      if (!exercise) throw new Error(`Exercise ${we.exerciseId} not found`);
      return {
        name: exercise.name,
        sets: we.customSets ?? exercise.sets,
        repsMin: we.customRepsMin ?? exercise.repsMin,
        repsMax: we.customRepsMax ?? exercise.repsMax,
        restSeconds: we.customRestSeconds ?? exercise.restSeconds,
        tempo: exercise.tempo,
        notes: we.notes ?? exercise.notes,
        videoUrl: exercise.videoUrl,
      } as ExerciseSnapshot;
    }),
  };

  const assignment: Omit<Assignment, 'id'> = {
    coachId,
    athleteId,
    workoutId: workout.id,
    scheduledFor,
    status: 'assigned',
    workoutSnapshot,
    assignedAt: Date.now(),
  };

  const docRef = await addDoc(collection(db, 'assignments'), assignment);
  return docRef.id;
}

export async function reviewAssignment(id: string): Promise<void> {
  await updateDoc(doc(db, 'assignments', id), {
    status: 'reviewed',
    reviewedAt: Date.now(),
  });
}

export async function deleteAssignment(id: string): Promise<void> {
  await deleteDoc(doc(db, 'assignments', id));
}

// ============ ATHLETES MANAGEMENT ============

export async function getAthletesByCoach(coachId: string): Promise<Athlete[]> {
  const coachDoc = await getDoc(doc(db, 'coaches', coachId));
  
  if (!coachDoc.exists()) {
    console.error('Coach not found:', coachId);
    return [];
  }

  const coachData = coachDoc.data() as Coach;
  const athleteIds = coachData.athleteIds || [];

  console.log('Coach athleteIds:', athleteIds);

  if (athleteIds.length === 0) {
    return [];
  }

  const athletes: Athlete[] = [];

  for (let i = 0; i < athleteIds.length; i += 10) {
    const chunk = athleteIds.slice(i, i + 10);
    const q = query(
      collection(db, 'athletes'),
      where(documentId(), 'in', chunk)
    );
    const snapshot = await getDocs(q);
    snapshot.docs.forEach((doc) => {
      athletes.push({ uid: doc.id, ...doc.data() } as Athlete);
    });
  }

  console.log('Fetched athletes:', athletes);
  return athletes;
}

export async function removeAthleteFromCoach(
  coachId: string,
  athleteId: string
): Promise<void> {
  await updateDoc(doc(db, 'athletes', athleteId), { coachId: '' });
  
  const coachRef = doc(db, 'coaches', coachId);
  const q = query(collection(db, 'coaches'), where('uid', '==', coachId));
  const coachSnap = await getDocs(q);
  
  if (!coachSnap.empty) {
    const coachData = coachSnap.docs[0].data();
    const updatedAthleteIds = (coachData.athleteIds || []).filter((id: string) => id !== athleteId);
    await updateDoc(coachRef, { athleteIds: updatedAthleteIds });
  }
}