'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useAthleteStore } from '@/lib/firebase/management/athlete-store';
import { AppLayout } from '@/components/shared';
import { Assignment, ExerciseLog, Comment } from '@/types';

export default function AthleteLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading, isAthlete } = useAuth();
  const { setAssignments, setExerciseLogs, setComments, reset } = useAthleteStore();

  // Redirect to onboarding if profile not complete
  useEffect(() => {
    if (!loading && user && isAthlete && !user.profileComplete) {
      router.push('/athlete/onboarding');
    }
  }, [loading, user, isAthlete, router]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && (!user || !isAthlete)) {
      router.push('/login');
    }
  }, [loading, user, isAthlete, router]);

  // Subscribe to athlete data
  useEffect(() => {
    if (loading) return;
    if (!user || !isAthlete || !user.profileComplete) return;

    const athleteId = user.uid;
    console.log('🏃 Setting up athlete subscriptions for:', athleteId);

    const unsubscribers: (() => void)[] = [];

    // ✅ Subscribe to assignments for this athlete
    const assignmentsQuery = query(
      collection(db, 'assignments'),
      where('athleteId', '==', athleteId)
    );
    unsubscribers.push(
      onSnapshot(
        assignmentsQuery,
        (snapshot) => {
          const assignments = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Assignment[];
          console.log('✅ Athlete assignments loaded:', assignments.length);
          setAssignments(assignments);
        },
        (error) => {
          console.error('❌ Error loading assignments:', error);
        }
      )
    );

    // ✅ Subscribe to exercise logs for this athlete
    const logsQuery = query(
      collection(db, 'exerciseLogs'),
      where('athleteId', '==', athleteId)
    );
    unsubscribers.push(
      onSnapshot(
        logsQuery,
        (snapshot) => {
          const logs = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as ExerciseLog[];
          console.log('✅ Exercise logs loaded:', logs.length);
          setExerciseLogs(logs);
        },
        (error) => {
          console.error('❌ Error loading exercise logs:', error);
        }
      )
    );

    // ✅ Subscribe to comments on this athlete's assignments
    // We'll filter by assignmentIds that belong to this athlete
    const commentsQuery = query(
      collection(db, 'comments'),
      where('athleteId', '==', athleteId)
    );
    unsubscribers.push(
      onSnapshot(
        commentsQuery,
        (snapshot) => {
          const comments = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Comment[];
          console.log('✅ Comments loaded:', comments.length);
          setComments(comments);
        },
        (error) => {
          console.error('❌ Error loading comments:', error);
        }
      )
    );

    return () => {
      console.log('🧹 Cleaning up athlete subscriptions');
      unsubscribers.forEach((unsub) => unsub());
      reset();
    };
  }, [loading, user, isAthlete, setAssignments, setExerciseLogs, setComments, reset]);

  // Loading state
  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--color-gray-50)' }}
      >
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold animate-pulse"
            style={{ backgroundColor: 'var(--color-athlete, #10b981)' }}
          >
            CP
          </div>
          <div
            className="w-6 h-6 border-2 rounded-full animate-spin"
            style={{
              borderColor: 'var(--color-gray-200)',
              borderTopColor: 'var(--color-athlete, #10b981)',
            }}
          />
        </div>
      </div>
    );
  }

  // Not authorized or profile not complete
  if (!user || !isAthlete) {
    return null;
  }

  // Redirect to onboarding (will happen in useEffect)
  if (!user.profileComplete) {
    return null;
  }

  return <AppLayout>{children}</AppLayout>;
}