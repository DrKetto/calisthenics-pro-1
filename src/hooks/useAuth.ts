'use client';

import { useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/lib/firebase/firebase';
import { useAuthStore } from '@/lib/firebase/management/auth-store';
import { Coach, Athlete } from '@/types';
import { isCoachEmail } from '@/lib/coaches';

export function useAuth() {
  const { user, loading, setUser, setLoading, isCoach, isAthlete } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const email = (firebaseUser.email || '').toLowerCase();
        const isCoachRole = isCoachEmail(email);

        try {
          if (isCoachRole) {
            // ============ COACH LOGIN ============
            const coachDoc = await getDoc(doc(db, 'coaches', firebaseUser.uid));

            if (coachDoc.exists()) {
              setUser(coachDoc.data() as Coach);
            } else {
              // Create new coach
              const newCoach: Coach = {
                uid: firebaseUser.uid,
                email,
                displayName: firebaseUser.displayName || '',
                photoURL: firebaseUser.photoURL,
                role: 'coach',
                athleteIds: [],
                profileComplete: true,
                createdAt: Date.now(),
              };
              await setDoc(doc(db, 'coaches', firebaseUser.uid), newCoach);
              setUser(newCoach);
            }
          } else {
            // ============ ATHLETE LOGIN ============
            const athleteDoc = await getDoc(doc(db, 'athletes', firebaseUser.uid));

            if (athleteDoc.exists()) {
              setUser(athleteDoc.data() as Athlete);
            } else {
              // Create new athlete (profile incomplete until they select a coach)
              const newAthlete: Athlete = {
                uid: firebaseUser.uid,
                email,
                displayName: firebaseUser.displayName || '',
                photoURL: firebaseUser.photoURL,
                role: 'athlete',
                coachIds: [],
                activeCoachId: null,
                programIds: [],
                profileComplete: false,
                createdAt: Date.now(),
              };
              await setDoc(doc(db, 'athletes', firebaseUser.uid), newAthlete);
              setUser(newAthlete);
            }
          }
        } catch (error) {
          console.error('Firestore error:', error);
          // Fallback: set user without persisting
          if (isCoachRole) {
            setUser({
              uid: firebaseUser.uid,
              email,
              displayName: firebaseUser.displayName || '',
              photoURL: firebaseUser.photoURL,
              role: 'coach',
              athleteIds: [],
              profileComplete: true,
              createdAt: Date.now(),
            } as Coach);
          } else {
            setUser({
              uid: firebaseUser.uid,
              email,
              displayName: firebaseUser.displayName || '',
              photoURL: firebaseUser.photoURL,
              role: 'athlete',
              coachIds: [],
              activeCoachId: null,
              programIds: [],
              profileComplete: false,
              createdAt: Date.now(),
            } as Athlete);
          }
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setLoading]);

  const signIn = () => signInWithPopup(auth, googleProvider);

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  // ============ ATHLETE: Complete profile by selecting a coach ============
  const completeAthleteProfile = async (
    displayName: string,
    coachId: string
  ) => {
    if (!user || user.role !== 'athlete') return;

    const updatedAthlete: Athlete = {
      ...(user as Athlete),
      displayName,
      coachIds: [coachId],
      activeCoachId: coachId,
      profileComplete: true,
      updatedAt: Date.now(),
    };

    // Update athlete document
    await setDoc(doc(db, 'athletes', user.uid), updatedAthlete);

    // Add athlete to coach's athleteIds
    await updateDoc(doc(db, 'coaches', coachId), {
      athleteIds: arrayUnion(user.uid),
    });

    setUser(updatedAthlete);
  };

  // ============ ATHLETE: Add another coach ============
  const addCoach = async (coachId: string) => {
    if (!user || user.role !== 'athlete') return;

    const athlete = user as Athlete;
    if (athlete.coachIds.includes(coachId)) return; // Already linked

    const updatedAthlete: Athlete = {
      ...athlete,
      coachIds: [...athlete.coachIds, coachId],
      updatedAt: Date.now(),
    };

    await setDoc(doc(db, 'athletes', user.uid), updatedAthlete);

    // Add athlete to coach's athleteIds
    await updateDoc(doc(db, 'coaches', coachId), {
      athleteIds: arrayUnion(user.uid),
    });

    setUser(updatedAthlete);
  };

  // ============ ATHLETE: Switch active coach ============
  const switchActiveCoach = async (coachId: string) => {
    if (!user || user.role !== 'athlete') return;

    const athlete = user as Athlete;
    if (!athlete.coachIds.includes(coachId)) return; // Not linked to this coach

    const updatedAthlete: Athlete = {
      ...athlete,
      activeCoachId: coachId,
      updatedAt: Date.now(),
    };

    await setDoc(doc(db, 'athletes', user.uid), updatedAthlete);
    setUser(updatedAthlete);
  };

  // ============ ATHLETE: Remove a coach ============
  const removeCoach = async (coachId: string) => {
    if (!user || user.role !== 'athlete') return;

    const athlete = user as Athlete;
    const newCoachIds = athlete.coachIds.filter((id) => id !== coachId);

    const updatedAthlete: Athlete = {
      ...athlete,
      coachIds: newCoachIds,
      activeCoachId:
        athlete.activeCoachId === coachId
          ? newCoachIds[0] || null
          : athlete.activeCoachId,
      updatedAt: Date.now(),
    };

    await setDoc(doc(db, 'athletes', user.uid), updatedAthlete);

    // Remove athlete from coach's athleteIds
    const coachDoc = await getDoc(doc(db, 'coaches', coachId));
    if (coachDoc.exists()) {
      const coachData = coachDoc.data() as Coach;
      await updateDoc(doc(db, 'coaches', coachId), {
        athleteIds: coachData.athleteIds.filter((id: string) => id !== user.uid),
      });
    }

    setUser(updatedAthlete);
  };

  return {
    user,
    loading,
    isCoach: isCoach(),
    isAthlete: isAthlete(),
    signIn,
    logout,
    // Athlete-specific
    completeAthleteProfile,
    addCoach,
    switchActiveCoach,
    removeCoach,
  };
}