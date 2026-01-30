'use client';

import { IconDumbbell } from '@/components/shared/icons';

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function ExerciseSearch({ value, onChange }: Props) {
  return (
    <div className="relative">
      <input
        type="text"
        placeholder="Search exercises..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2 pl-10 border rounded-lg"
        style={{ borderColor: 'var(--color-gray-300)' }}
      />
      <IconDumbbell
        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
        style={{ color: 'var(--color-gray-400)' }}
      />
    </div>
  );
}
