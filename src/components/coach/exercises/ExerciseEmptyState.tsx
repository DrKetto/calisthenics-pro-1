'use client';

import { Card, Button } from '@/components/ui';
import { IconPlus, IconDumbbell } from '@/components/shared/icons';

type Props = {
  hasQuery: boolean;
  onAdd: () => void;
  disabled?: boolean;
};

export function ExerciseEmptyState({ hasQuery, onAdd, disabled }: Props) {
  return (
    <Card className="text-center py-12 text-white">
      <IconDumbbell className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--color-gray-300)' }} />
      <p className="font-medium" style={{ color: 'var(--color-gray-600)' }}>
        {hasQuery ? 'No exercises found' : 'No exercises yet'}
      </p>
      <p className="text-sm mt-1 mb-4" style={{ color: 'var(--color-gray-400)' }}>
        {hasQuery ? 'Try a different search term' : 'Create your first exercise to get started'}
      </p>

      {!hasQuery && (
        <Button onClick={onAdd} disabled={disabled}>
          <IconPlus className="w-4 h-4 mr-2" />
          Add Exercise
        </Button>
      )}
    </Card>
  );
}
