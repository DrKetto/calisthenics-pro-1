import { create } from 'zustand';
import { Exercise, Workout, Assignment, Athlete, Comment } from '@/types';

interface CoachState {
  // Data
  exercises: Exercise[];
  workouts: Workout[];
  athletes: Athlete[];
  assignments: Assignment[];
  comments: Comment[];

  // Setters
  setExercises: (exercises: Exercise[]) => void;
  setWorkouts: (workouts: Workout[]) => void;
  setAthletes: (athletes: Athlete[] | ((prev: Athlete[]) => Athlete[])) => void;
  setAssignments: (assignments: Assignment[]) => void;
  setComments: (comments: Comment[]) => void;

  // Adders
  addExercise: (exercise: Exercise) => void;
  addWorkout: (workout: Workout) => void;
  addAthlete: (athlete: Athlete) => void;
  addAssignment: (assignment: Assignment) => void;
  addComment: (comment: Comment) => void;

  // Updaters
  updateExercise: (id: string, data: Partial<Exercise>) => void;
  updateWorkout: (id: string, data: Partial<Workout>) => void;
  updateAssignment: (id: string, data: Partial<Assignment>) => void;

  // Removers
  removeExercise: (id: string) => void;
  removeWorkout: (id: string) => void;
  removeAthlete: (uid: string) => void;
  removeAssignment: (id: string) => void;

  // Reset
  reset: () => void;
}

const initialState = {
  exercises: [],
  workouts: [],
  athletes: [],
  assignments: [],
  comments: [],
};

// Helper: dedupe by id while keeping the *latest* instance
const dedupeById = <T extends { id: string }>(items: T[]) => {
  const map = new Map<string, T>();
  for (const item of items) map.set(item.id, item);
  return Array.from(map.values());
};

export const useCoachStore = create<CoachState>((set) => ({
  ...initialState,

  // Setters
  setExercises: (exercises) =>
    set({
      // Critical: dedupe so React keys stay unique even if caller passes duplicates
      exercises: dedupeById(exercises),
    }),

  setWorkouts: (workouts) => set({ workouts }),

  setAthletes: (athletesOrFn) =>
    set((state) => ({
      athletes: typeof athletesOrFn === 'function' ? athletesOrFn(state.athletes) : athletesOrFn,
    })),

  setAssignments: (assignments) => set({ assignments }),
  setComments: (comments) => set({ comments }),

  // Adders
  addExercise: (exercise) =>
    set((s) => {
      // Upsert by id (prevents duplicates)
      const idx = s.exercises.findIndex((e) => e.id === exercise.id);
      if (idx === -1) return { exercises: [...s.exercises, exercise] };

      const next = s.exercises.slice();
      next[idx] = { ...next[idx], ...exercise };
      return { exercises: next };
    }),

  addWorkout: (workout) => set((s) => ({ workouts: [...s.workouts, workout] })),
  addAthlete: (athlete) => set((s) => ({ athletes: [...s.athletes, athlete] })),
  addAssignment: (assignment) => set((s) => ({ assignments: [...s.assignments, assignment] })),
  addComment: (comment) => set((s) => ({ comments: [...s.comments, comment] })),

  // Updaters
  updateExercise: (id, data) =>
    set((s) => ({
      exercises: s.exercises.map((e) => (e.id === id ? { ...e, ...data } : e)),
    })),

  updateWorkout: (id, data) =>
    set((s) => ({
      workouts: s.workouts.map((w) => (w.id === id ? { ...w, ...data } : w)),
    })),

  updateAssignment: (id, data) =>
    set((s) => ({
      assignments: s.assignments.map((a) => (a.id === id ? { ...a, ...data } : a)),
    })),

  // Removers
  removeExercise: (id) => set((s) => ({ exercises: s.exercises.filter((e) => e.id !== id) })),
  removeWorkout: (id) => set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) })),
  removeAthlete: (uid) => set((s) => ({ athletes: s.athletes.filter((a) => a.uid !== uid) })),
  removeAssignment: (id) => set((s) => ({ assignments: s.assignments.filter((a) => a.id !== id) })),

  // Reset
  reset: () => set(initialState),
}));
