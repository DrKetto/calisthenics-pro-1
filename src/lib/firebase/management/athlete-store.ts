import { create } from 'zustand';
import { Assignment, ExerciseLog, Comment } from '@/types';

interface AthleteState {
  // Data
  assignments: Assignment[];
  exerciseLogs: ExerciseLog[];
  comments: Comment[];

  // Setters
  setAssignments: (assignments: Assignment[]) => void;
  setExerciseLogs: (logs: ExerciseLog[]) => void;
  setComments: (comments: Comment[]) => void;

  // Adders
  addExerciseLog: (log: ExerciseLog) => void;
  addComment: (comment: Comment) => void;

  // Updaters
  updateAssignment: (id: string, data: Partial<Assignment>) => void;
  updateExerciseLog: (id: string, data: Partial<ExerciseLog>) => void;

  // Getters
  getAssignmentsByDate: (date: string) => Assignment[];
  getAssignmentsByStatus: (status: Assignment['status']) => Assignment[];
  getPendingAssignments: () => Assignment[];
  getAssignmentById: (id: string) => Assignment | undefined;

  // Reset
  reset: () => void;
}

const initialState = {
  assignments: [],
  exerciseLogs: [],
  comments: [],
};

export const useAthleteStore = create<AthleteState>((set, get) => ({
  ...initialState,

  // Setters
  setAssignments: (assignments) => set({ assignments }),
  setExerciseLogs: (exerciseLogs) => set({ exerciseLogs }),
  setComments: (comments) => set({ comments }),

  // Adders (with deduplication)
  addExerciseLog: (log) =>
    set((s) => {
      // Prevent duplicates
      if (s.exerciseLogs.some((l) => l.id === log.id)) return s;
      return { exerciseLogs: [...s.exerciseLogs, log] };
    }),
  addComment: (comment) =>
    set((s) => {
      if (s.comments.some((c) => c.id === comment.id)) return s;
      return { comments: [...s.comments, comment] };
    }),

  // Updaters
  updateAssignment: (id, data) =>
    set((s) => ({
      assignments: s.assignments.map((a) => (a.id === id ? { ...a, ...data } : a)),
    })),
  updateExerciseLog: (id, data) =>
    set((s) => ({
      exerciseLogs: s.exerciseLogs.map((l) => (l.id === id ? { ...l, ...data } : l)),
    })),

  // Getters
  getAssignmentsByDate: (date) => get().assignments.filter((a) => a.scheduledFor === date),
  getAssignmentsByStatus: (status) => get().assignments.filter((a) => a.status === status),
  getPendingAssignments: () =>
    get().assignments.filter((a) => a.status === 'assigned' || a.status === 'in_progress'),
  getAssignmentById: (id) => get().assignments.find((a) => a.id === id),

  // Reset
  reset: () => set(initialState),
}));