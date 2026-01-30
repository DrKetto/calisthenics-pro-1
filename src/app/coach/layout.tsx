'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  getDoc,
  documentId,
  getDocs,
} from 'firebase/firestore';

import { db } from '@/lib/firebase/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useCoachStore } from '@/lib/firebase/management/coach-store';
import { useUIStore } from '@/lib/firebase/management/ui-store';
import { Sidebar } from '@/components/shared/navigation/Sidebar';
import { MobileNav } from '@/components/shared/navigation/MobileNav';
import type { Exercise, Workout, Assignment, Athlete, Coach } from '@/types';

export default function CoachLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { sidebarOpen } = useUIStore();
  const { setExercises, setWorkouts, setAthletes, setAssignments, reset } = useCoachStore();

  // Redirect if not authenticated or not a coach
  useEffect(() => {
    if (!loading && (!user || user.role !== 'coach')) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Subscribe to coach data
  useEffect(() => {
    if (!user?.uid || user.role !== 'coach') return;

    const coachId = user.uid;
    console.log('🚀 Setting up subscriptions for coach:', coachId);

    const unsubscribers: (() => void)[] = [];

    // ✅ Subscribe to EXERCISES subcollection: /coaches/{coachId}/exercises
    unsubscribers.push(
      onSnapshot(
        collection(db, 'coaches', coachId, 'exercises'),
        (snapshot) => {
          const exercises = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Exercise[];
          console.log('✅ Exercises loaded:', exercises.length);
          setExercises(exercises);
        },
        (error) => console.error('❌ Error loading exercises:', error)
      )
    );

    // ✅ Subscribe to WORKOUTS subcollection: /coaches/{coachId}/workouts
    unsubscribers.push(
      onSnapshot(
        collection(db, 'coaches', coachId, 'workouts'),
        (snapshot) => {
          const workouts = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Workout[];
          console.log('✅ Workouts loaded:', workouts.length);
          setWorkouts(workouts);
        },
        (error) => console.error('❌ Error loading workouts:', error)
      )
    );

    // ✅ Load athletes from coach's athleteIds array
    const loadAthletes = async () => {
      try {
        const coachDoc = await getDoc(doc(db, 'coaches', coachId));
        if (!coachDoc.exists()) {
          setAthletes([]);
          return;
        }

        const coachData = coachDoc.data() as Coach;
        const athleteIds = coachData.athleteIds || [];

        if (athleteIds.length === 0) {
          setAthletes([]);
          return;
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

        console.log('✅ Athletes loaded:', athletes.length);
        setAthletes(athletes);
      } catch (error) {
        console.error('❌ Error loading athletes:', error);
        setAthletes([]);
      }
    };

    // Subscribe to coach document for athleteIds changes
    unsubscribers.push(
      onSnapshot(
        doc(db, 'coaches', coachId),
        () => loadAthletes(),
        (error) => console.error('❌ Error subscribing to coach:', error)
      )
    );

    // ✅ Subscribe to ASSIGNMENTS (top-level collection)
    unsubscribers.push(
      onSnapshot(
        query(collection(db, 'assignments'), where('coachId', '==', coachId)),
        (snapshot) => {
          const assignments = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Assignment[];
          console.log('✅ Assignments loaded:', assignments.length);
          setAssignments(assignments);
        },
        (error) => console.error('❌ Error loading assignments:', error)
      )
    );

    return () => {
      console.log('🧹 Cleaning up subscriptions');
      unsubscribers.forEach((unsub) => unsub());
      reset();
    };
  }, [user?.uid, user?.role, setExercises, setWorkouts, setAthletes, setAssignments, reset]);

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--color-gray-50)' }}
      >
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold animate-pulse"
            style={{ backgroundColor: 'var(--color-coach)' }}
          >
            CP
          </div>
          <div
            className="w-6 h-6 border-2 rounded-full animate-spin"
            style={{
              borderColor: 'var(--color-gray-200)',
              borderTopColor: 'var(--color-coach)',
            }}
          />
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'coach') {
    return null;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-gray-50)' }}>
      <Sidebar />
      <MobileNav />

      <main className="min-h-screen transition-all duration-300">
        <style jsx>{`
          main {
            margin-left: 0;
            padding-top: 3rem;
          }
          
          @media (min-width: 768px) {
            main {
              margin-left: ${sidebarOpen ? 'var(--sidebar-width)' : 'var(--sidebar-collapsed-width)'};
              padding-top: 0;
            }
          }
        `}</style>

        <div className="p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}