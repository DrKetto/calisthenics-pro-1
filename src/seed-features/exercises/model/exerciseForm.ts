export const defaultExerciseForm = {
    name: '',
    description: '',
    sets: 3,
    repsMin: 8,
    repsMax: 12,
    restSeconds: 90,
    tempo: '',
    notes: '',
    videoUrl: '',
  };
  
  export type ExerciseFormState = typeof defaultExerciseForm;
  