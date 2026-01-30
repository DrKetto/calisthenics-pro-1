'use client';
import { useState, useEffect, useCallback } from 'react';
import { Button, Card } from '@/components/ui';
import { ExerciseSnapshot } from '@/types';

interface AthleteExerciseTimerProps {
  exercise: ExerciseSnapshot;
}

export function AthleteExerciseTimer({ exercise }: AthleteExerciseTimerProps) {
  const [currentSet, setCurrentSet] = useState(1);
  const [phase, setPhase] = useState<'work' | 'rest' | 'done'>('work');
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  // Reset when exercise changes
  useEffect(() => {
    setCurrentSet(1);
    setPhase('work');
    setSecondsRemaining(0);
    setIsRunning(false);
  }, [exercise.name]);

  // Timer countdown
  useEffect(() => {
    if (!isRunning || phase !== 'rest') return;

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (currentSet >= exercise.sets) {
            setPhase('done');
          } else {
            setCurrentSet(currentSet + 1);
            setPhase('work');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, phase, currentSet, exercise.sets]);

  const completeSet = useCallback(() => {
    if (currentSet >= exercise.sets) {
      setPhase('done');
    } else {
      setPhase('rest');
      setSecondsRemaining(exercise.restSeconds);
      setIsRunning(true);
    }
  }, [currentSet, exercise.sets, exercise.restSeconds]);

  const skipRest = () => {
    setIsRunning(false);
    setCurrentSet(currentSet + 1);
    setPhase('work');
    setSecondsRemaining(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card>
      {/* Exercise Info */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-gray-900)' }}>
          {exercise.name}
        </h2>
        {exercise.tempo && (
          <p className="text-sm" style={{ color: 'var(--color-primary)' }}>
            Tempo: {exercise.tempo}
          </p>
        )}
      </div>

      {/* Progress */}
      <div className="flex justify-center gap-8 mb-6">
        <div className="text-center">
          <p className="text-4xl font-bold" style={{ color: 'var(--color-primary)' }}>
            {exercise.repsMin}-{exercise.repsMax}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-gray-500)' }}>reps</p>
        </div>
        <div className="text-center">
          <p className="text-4xl font-bold" style={{ color: 'var(--color-primary)' }}>
            {currentSet}/{exercise.sets}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-gray-500)' }}>sets</p>
        </div>
      </div>

      {/* Rest Timer */}
      {phase === 'rest' && (
        <div
          className="text-center py-6 mb-4 rounded-xl"
          style={{ backgroundColor: 'var(--color-warning-light)' }}
        >
          <p className="text-sm mb-2" style={{ color: 'var(--color-warning)' }}>REST TIME</p>
          <p className="text-5xl font-bold" style={{ color: 'var(--color-warning)' }}>
            {formatTime(secondsRemaining)}
          </p>
          <Button variant="ghost" size="sm" onClick={skipRest} className="mt-3">
            Skip Rest
          </Button>
        </div>
      )}

      {/* Done State */}
      {phase === 'done' && (
        <div
          className="text-center py-6 mb-4 rounded-xl"
          style={{ backgroundColor: 'var(--color-success-light)' }}
        >
          <p className="text-2xl font-bold" style={{ color: 'var(--color-success)' }}>
            ✓ Exercise Complete!
          </p>
        </div>
      )}

      {/* Action Button */}
      {phase === 'work' && (
        <Button onClick={completeSet} className="w-full" size="lg">
          Complete Set {currentSet}
        </Button>
      )}

      {/* Notes */}
      {exercise.notes && (
        <p
          className="text-sm text-center mt-4 p-3 rounded-lg"
          style={{ backgroundColor: 'var(--color-gray-100)', color: 'var(--color-gray-600)' }}
        >
          💡 {exercise.notes}
        </p>
      )}
    </Card>
  );
}