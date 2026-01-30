'use client';

import { Button, Card, Input, Textarea } from '@/components/ui';
import { IconCheck } from '@/components/shared/icons';
import type { ExerciseFormState } from '../model/exerciseForm';

type Props = {
  title: string;
  value: ExerciseFormState;
  onChange: (next: ExerciseFormState) => void;

  saving?: boolean;
  submitLabel: string;
  onSubmit: () => void;
  onCancel: () => void;
};

export function ExerciseForm({
  title,
  value,
  onChange,
  saving,
  submitLabel,
  onSubmit,
  onCancel,
}: Props) {
  return (
    <Card>
      <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-gray-800)' }}>
        {title}
      </h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="space-y-4"
      >
        <div className="grid md:grid-cols-2 gap-4">
          <Input
            label="Exercise Name *"
            value={value.name}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
            placeholder="e.g., Push-Ups"
            required
          />
          <Input
            label="Video URL"
            value={value.videoUrl}
            onChange={(e) => onChange({ ...value, videoUrl: e.target.value })}
            placeholder="https://youtube.com/..."
          />
        </div>

        <Textarea
          label="Description"
          value={value.description}
          onChange={(e) => onChange({ ...value, description: e.target.value })}
          placeholder="Instructions, form cues, tips..."
          rows={3}
        />

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Input
            label="Sets *"
            type="number"
            value={value.sets}
            onChange={(e) => onChange({ ...value, sets: +e.target.value })}
            min={1}
          />
          <Input
            label="Min Reps *"
            type="number"
            value={value.repsMin}
            onChange={(e) => onChange({ ...value, repsMin: +e.target.value })}
            min={1}
          />
          <Input
            label="Max Reps *"
            type="number"
            value={value.repsMax}
            onChange={(e) => onChange({ ...value, repsMax: +e.target.value })}
            min={1}
          />
          <Input
            label="Rest (sec) *"
            type="number"
            value={value.restSeconds}
            onChange={(e) => onChange({ ...value, restSeconds: +e.target.value })}
            min={0}
          />
          <Input
            label="Tempo"
            value={value.tempo}
            onChange={(e) => onChange({ ...value, tempo: e.target.value })}
            placeholder="e.g., 3-1-1-0"
          />
        </div>

        <Textarea
          label="Coach Notes"
          value={value.notes}
          onChange={(e) => onChange({ ...value, notes: e.target.value })}
          placeholder="Additional notes for athletes..."
          rows={2}
        />

        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>
            <IconCheck className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : submitLabel}
          </Button>

          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
