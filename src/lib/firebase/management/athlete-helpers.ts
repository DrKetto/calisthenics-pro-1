import {
  collection,
  doc,
  addDoc,
  updateDoc,
  query,
  where,
  getDocs,
  getDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Assignment, ExerciseLog, Comment, Athlete } from '@/types';

// ============ ASSIGNMENT STATUS ============

export async function startAssignment(id: string): Promise<void> {
  await updateDoc(doc(db, 'assignments', id), {
    status: 'in_progress',
    startedAt: Date.now(),
  });
}

export async function submitAssignment(id: string): Promise<void> {
  await updateDoc(doc(db, 'assignments', id), {
    status: 'submitted',
    completedAt: Date.now(),
  });
}

export async function getAssignmentsByAthlete(athleteId: string): Promise<Assignment[]> {
  const q = query(collection(db, 'assignments'), where('athleteId', '==', athleteId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Assignment));
}

export async function getAssignmentById(id: string): Promise<Assignment | null> {
  const docSnap = await getDoc(doc(db, 'assignments', id));
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() } as Assignment;
}

// ============ EXERCISE LOGS ============

export async function createExerciseLog(data: Omit<ExerciseLog, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'exerciseLogs'), data);
  return docRef.id;
}

export async function updateExerciseLog(id: string, data: Partial<ExerciseLog>): Promise<void> {
  await updateDoc(doc(db, 'exerciseLogs', id), data);
}

export async function getExerciseLogsByAssignment(assignmentId: string): Promise<ExerciseLog[]> {
  const q = query(collection(db, 'exerciseLogs'), where('assignmentId', '==', assignmentId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as ExerciseLog));
}

export async function getExerciseLogsByAthlete(athleteId: string): Promise<ExerciseLog[]> {
  const q = query(collection(db, 'exerciseLogs'), where('athleteId', '==', athleteId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as ExerciseLog));
}

// ============ COMMENTS ============

export async function createComment(data: Omit<Comment, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'comments'), data);
  return docRef.id;
}

export async function getCommentsByAssignment(assignmentId: string): Promise<Comment[]> {
  const q = query(collection(db, 'comments'), where('assignmentId', '==', assignmentId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Comment));
}

// ============ ATHLETE PROFILE ============

export async function getAthleteProfile(athleteId: string): Promise<Athlete | null> {
  const docSnap = await getDoc(doc(db, 'athletes', athleteId));
  if (!docSnap.exists()) return null;
  return { uid: docSnap.id, ...docSnap.data() } as Athlete;
}

export async function updateAthleteProfile(
  athleteId: string,
  data: Partial<Athlete>
): Promise<void> {
  await updateDoc(doc(db, 'athletes', athleteId), {
    ...data,
    updatedAt: Date.now(),
  });
}