import {
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    getDocs,
    onSnapshot,
    Unsubscribe,
  } from 'firebase/firestore';
  import { db } from '../firebase';
  import { Comment } from '@/types';
  
  // ============ COMMENTS ============
  
  export async function createComment(data: Omit<Comment, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'comments'), data);
    return docRef.id;
  }
  
  export async function updateComment(id: string, text: string): Promise<void> {
    await updateDoc(doc(db, 'comments', id), {
      text,
      editedAt: Date.now(),
    });
  }
  
  export async function deleteComment(id: string): Promise<void> {
    await deleteDoc(doc(db, 'comments', id));
  }
  
  export async function getCommentsByAssignment(assignmentId: string): Promise<Comment[]> {
    const q = query(collection(db, 'comments'), where('assignmentId', '==', assignmentId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Comment));
  }
  
  // ============ QUERIES ============
  
  export async function getCoachUidByEmail(email: string): Promise<string | null> {
    const q = query(collection(db, 'coaches'), where('email', '==', email.toLowerCase()));
    const snapshot = await getDocs(q);
    return snapshot.empty ? null : snapshot.docs[0].id;
  }
  
  export async function getAthleteUidByEmail(email: string): Promise<string | null> {
    const q = query(collection(db, 'athletes'), where('email', '==', email.toLowerCase()));
    const snapshot = await getDocs(q);
    return snapshot.empty ? null : snapshot.docs[0].id;
  }
  
  // ============ SUBSCRIPTIONS ============
  
  export function subscribeToCollection<T>(
    collectionName: string,
    field: string,
    value: string,
    callback: (items: T[]) => void
  ): Unsubscribe {
    const q = query(collection(db, collectionName), where(field, '==', value));
    return onSnapshot(q, (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as T));
      callback(items);
    });
  }
  
  export function subscribeToComments(
    assignmentId: string,
    callback: (comments: Comment[]) => void
  ): Unsubscribe {
    return subscribeToCollection<Comment>('comments', 'assignmentId', assignmentId, callback);
  }