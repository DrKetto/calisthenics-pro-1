'use client';
import { useState, useEffect, useCallback } from 'react';
import { TimerState } from '@/types';

export function useTimer(totalSets: number, restSeconds: number) {
  const [state, setState] = useState<TimerState>({
    isRunning: false,
    currentSet: 1,
    totalSets,
    phase: 'work',
    secondsRemaining: 0,
  });

  useEffect(() => {
    if (!state.isRunning || state.phase === 'done') return;

    const interval = setInterval(() => {
      setState((prev) => {
        if (prev.secondsRemaining <= 1) {
          // Timer finished
          if (prev.phase === 'rest') {
            const nextSet = prev.currentSet + 1;
            if (nextSet > totalSets) {
              return { ...prev, phase: 'done', isRunning: false, secondsRemaining: 0 };
            }
            return { ...prev, currentSet: nextSet, phase: 'work', secondsRemaining: 0 };
          }
          return prev;
        }
        return { ...prev, secondsRemaining: prev.secondsRemaining - 1 };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [state.isRunning, state.phase, totalSets]);

  const startRest = useCallback(() => {
    setState((prev) => ({ ...prev, isRunning: true, phase: 'rest', secondsRemaining: restSeconds }));
  }, [restSeconds]);

  const completeSet = useCallback(() => {
    setState((prev) => {
      if (prev.currentSet >= totalSets) {
        return { ...prev, phase: 'done', isRunning: false };
      }
      return { ...prev, isRunning: true, phase: 'rest', secondsRemaining: restSeconds };
    });
  }, [totalSets, restSeconds]);

  const reset = useCallback(() => {
    setState({ isRunning: false, currentSet: 1, totalSets, phase: 'work', secondsRemaining: 0 });
  }, [totalSets]);

  return { state, startRest, completeSet, reset };
}
