'use client';

import type { Exercise } from '@/types';
import { Card } from '@/components/ui';
import { IconDumbbell, IconEdit, IconTrash } from '@/components/shared/icons';

type Props = {
  exercise: Exercise;
  onEdit: (exercise: Exercise) => void;
  onDelete: (id: string) => void;
};

export function ExerciseCard({ exercise, onEdit, onDelete }: Props) {
  return (
    <Card className="relative group">
      <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(exercise)}
          className="p-1.5 rounded-lg transition-colors"
          style={{ backgroundColor: 'var(--color-gray-100)' }}
          type="button"
        >
          <IconEdit className="w-4 h-4" style={{ color: 'var(--color-gray-600)' }} />
        </button>
        <button
          onClick={() => onDelete(exercise.id)}
          className="p-1.5 rounded-lg transition-colors"
          style={{ backgroundColor: 'var(--color-danger-light)' }}
          type="button"
        >
          <IconTrash className="w-4 h-4" style={{ color: 'var(--color-danger)' }} />
        </button>
      </div>

      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: 'var(--color-coach-light)' }}
        >
          <IconDumbbell className="w-5 h-5" style={{ color: 'var(--color-coach)' }} />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate" style={{ color: 'var(--color-gray-800)' }}>
            {exercise.name}
          </h3>
          <p className="text-sm line-clamp-2" style={{ color: 'var(--color-gray-500)' }}>
            {exercise.description || 'No description'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <span
          className="text-xs px-2 py-1 rounded-full"
          style={{ backgroundColor: 'var(--color-gray-100)', color: 'var(--color-gray-700)' }}
        >
          {exercise.sets} sets
        </span>
        <span
          className="text-xs px-2 py-1 rounded-full"
          style={{ backgroundColor: 'var(--color-gray-100)', color: 'var(--color-gray-700)' }}
        >
          {exercise.repsMin}-{exercise.repsMax} reps
        </span>
        <span
          className="text-xs px-2 py-1 rounded-full"
          style={{ backgroundColor: 'var(--color-gray-100)', color: 'var(--color-gray-700)' }}
        >
          {exercise.restSeconds}s rest
        </span>
        {exercise.tempo && (
          <span
            className="text-xs px-2 py-1 rounded-full"
            style={{ backgroundColor: 'var(--color-coach-light)', color: 'var(--color-coach)' }}
          >
            {exercise.tempo}
          </span>
        )}
      </div>

      {exercise.videoUrl && (
        <div className="mt-3 pt-3 border-t" style={{ borderColor: 'var(--color-gray-100)' }}>
          <a
            href={exercise.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium"
            style={{ color: 'var(--color-coach)' }}
          >
            📹 Video Tutorial
          </a>
        </div>
      )}
    </Card>
  );
}
