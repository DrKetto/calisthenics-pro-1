export type CoachSpecializationId =
  | 'strength_training'
  | 'calisthenics'
  | 'weight_loss'
  | 'muscle_building'
  | 'rehabilitation'
  | 'mobility'
  | 'hiit'
  | 'endurance'
  | 'sports_performance'
  | 'bodyweight_training';

export type CoachSpecialization = {
  id: CoachSpecializationId;
  label: string;
};

export const COACH_SPECIALIZATIONS: CoachSpecialization[] = [
  { id: 'strength_training', label: 'Strength Training' },
  { id: 'calisthenics', label: 'Calisthenics' },
  { id: 'weight_loss', label: 'Weight Loss' },
  { id: 'muscle_building', label: 'Muscle Building' },
  { id: 'rehabilitation', label: 'Rehabilitation' },
  { id: 'mobility', label: 'Mobility' },
  { id: 'hiit', label: 'HIIT' },
  { id: 'endurance', label: 'Endurance' },
  { id: 'sports_performance', label: 'Sports Performance' },
  { id: 'bodyweight_training', label: 'Bodyweight Training' },
];

export const COACH_SPECIALIZATION_BY_ID = Object.fromEntries(
  COACH_SPECIALIZATIONS.map((s) => [s.id, s])
) as Record<CoachSpecializationId, CoachSpecialization>;
