'use client';

import { useState, useEffect } from 'react';
import { doc, updateDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useAthleteStore } from '@/lib/firebase/management/athlete-store';
import { Card, Badge, Button } from '@/components/ui';
import { IconPlay, IconCheck, IconChevronRight, IconHistory } from '@/components/shared/icons';
import { Assignment, ExerciseSnapshot, SetLog, ExerciseLog, Athlete } from '@/types';

export function TodayWorkoutPage() {
  const { user } = useAuth();
  const { assignments, updateAssignment, addExerciseLog } = useAthleteStore();

  const [activeSession, setActiveSession] = useState<{
    assignmentId: string;
    exerciseIndex: number;
    setLogs: SetLog[][];
  } | null>(null);

  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  const [repsInput, setRepsInput] = useState('');
  const [weightInput, setWeightInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [restTimer, setRestTimer] = useState<number | null>(null);

  const athlete = user as Athlete;
  const todayStr = new Date().toISOString().split('T')[0];

  // Get assignments for this athlete
  const myAssignments = assignments.filter((a) => a.athleteId === athlete?.uid);

  // Today's workout
  const todayAssignment = myAssignments.find(
    (a) => a.scheduledFor === todayStr && a.status !== 'reviewed'
  );

  // Other pending/in-progress workouts
  const otherWorkouts = myAssignments.filter(
    (a) =>
      a.id !== todayAssignment?.id &&
      (a.status === 'assigned' || a.status === 'in_progress')
  );

  // Active assignment data
  const activeAssignment = activeSession
    ? assignments.find((a) => a.id === activeSession.assignmentId)
    : null;

  const currentExercise = activeAssignment?.workoutSnapshot.exercises[activeSession?.exerciseIndex || 0];

  // Rest timer countdown
  useEffect(() => {
    if (restTimer === null || restTimer <= 0) return;

    const interval = setInterval(() => {
      setRestTimer((prev) => (prev !== null && prev > 0 ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(interval);
  }, [restTimer]);

  // Start workout
  const startWorkout = async (assignmentId: string) => {
    const assignment = assignments.find((a) => a.id === assignmentId);
    if (!assignment) return;

    // Update status if not already in progress
    if (assignment.status === 'assigned') {
      await updateDoc(doc(db, 'assignments', assignmentId), {
        status: 'in_progress',
        startedAt: Date.now(),
      });
      updateAssignment(assignmentId, { status: 'in_progress', startedAt: Date.now() });
    }

    // Initialize set logs for all exercises
    const initialSetLogs = assignment.workoutSnapshot.exercises.map((ex) =>
      Array(ex.sets).fill(null).map(() => ({ setNumber: 0, repsCompleted: 0 }))
    );

    setActiveSession({
      assignmentId,
      exerciseIndex: 0,
      setLogs: initialSetLogs,
    });
    setCurrentSetIndex(0);
    setRepsInput('');
    setWeightInput('');
  };

  // Log a set
  const logSet = () => {
    if (!activeSession || !currentExercise) return;

    const setLog: SetLog = {
      setNumber: currentSetIndex + 1,
      repsCompleted: parseInt(repsInput) || 0,
      weight: weightInput ? parseFloat(weightInput) : undefined,
      note: noteInput || undefined,
    };

    const newSetLogs = [...activeSession.setLogs];
    newSetLogs[activeSession.exerciseIndex][currentSetIndex] = setLog;

    setActiveSession({ ...activeSession, setLogs: newSetLogs });

    // Move to next set or start rest timer
    if (currentSetIndex < currentExercise.sets - 1) {
      setCurrentSetIndex(currentSetIndex + 1);
      setRestTimer(currentExercise.restSeconds);
    }

    // Reset inputs
    setRepsInput('');
    setWeightInput('');
    setNoteInput('');
  };

  // Skip rest timer
  const skipRest = () => {
    setRestTimer(null);
  };

  // Move to next exercise
  const nextExercise = async () => {
    if (!activeSession || !activeAssignment) return;

    // Save exercise log to Firestore
    const exerciseLog: Omit<ExerciseLog, 'id'> = {
      assignmentId: activeSession.assignmentId,
      athleteId: athlete.uid,
      exerciseIndex: activeSession.exerciseIndex,
      exerciseName: currentExercise?.name || '',
      sets: activeSession.setLogs[activeSession.exerciseIndex].filter((s) => s.repsCompleted > 0),
      completedAt: Date.now(),
    };

    try {
      const docRef = await addDoc(collection(db, 'exerciseLogs'), exerciseLog);
      addExerciseLog({ ...exerciseLog, id: docRef.id });
    } catch (error) {
      console.error('Error saving exercise log:', error);
    }

    // Move to next exercise
    const nextIndex = activeSession.exerciseIndex + 1;
    if (nextIndex < activeAssignment.workoutSnapshot.exercises.length) {
      setActiveSession({ ...activeSession, exerciseIndex: nextIndex });
      setCurrentSetIndex(0);
      setRestTimer(null);
    }
  };

  // Complete workout
  const completeWorkout = async () => {
    if (!activeSession || !activeAssignment) return;

    // Save last exercise log
    await nextExercise();

    // Update assignment status
    await updateDoc(doc(db, 'assignments', activeSession.assignmentId), {
      status: 'submitted',
      completedAt: Date.now(),
    });

    updateAssignment(activeSession.assignmentId, {
      status: 'submitted',
      completedAt: Date.now(),
    });

    setActiveSession(null);
  };

  // Exit workout (without completing)
  const exitWorkout = () => {
    setActiveSession(null);
    setRestTimer(null);
  };

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // ========== ACTIVE WORKOUT SESSION VIEW ==========
  if (activeSession && activeAssignment && currentExercise) {
    const totalExercises = activeAssignment.workoutSnapshot.exercises.length;
    const isLastExercise = activeSession.exerciseIndex === totalExercises - 1;
    const isLastSet = currentSetIndex === currentExercise.sets - 1;
    const completedSets = activeSession.setLogs[activeSession.exerciseIndex].filter(
      (s) => s.repsCompleted > 0
    ).length;

    return (
      <div className="space-y-4 max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm" style={{ color: 'var(--color-gray-500)' }}>
              {activeAssignment.workoutSnapshot.name}
            </p>
            <h1 className="text-xl font-bold" style={{ color: 'var(--color-gray-900)' }}>
              {currentExercise.name}
            </h1>
          </div>
          <Badge variant="primary">
            {activeSession.exerciseIndex + 1} / {totalExercises}
          </Badge>
        </div>

        {/* Exercise Details */}
        <Card>
          <div className="text-center mb-4">
            <p className="text-4xl font-bold" style={{ color: 'var(--color-primary)' }}>
              {currentExercise.sets} × {currentExercise.repsMin}-{currentExercise.repsMax}
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--color-gray-500)' }}>
              Rest: {currentExercise.restSeconds}s
              {currentExercise.tempo && ` • Tempo: ${currentExercise.tempo}`}
            </p>
          </div>

          {currentExercise.notes && (
            <div
              className="p-3 rounded-lg mb-4"
              style={{ backgroundColor: 'var(--color-gray-50)' }}
            >
              <p className="text-sm" style={{ color: 'var(--color-gray-600)' }}>
                💡 {currentExercise.notes}
              </p>
            </div>
          )}

          {/* Set Progress */}
          <div className="flex justify-center gap-2 mb-4">
            {Array(currentExercise.sets)
              .fill(null)
              .map((_, idx) => (
                <div
                  key={idx}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all"
                  style={{
                    backgroundColor:
                      activeSession.setLogs[activeSession.exerciseIndex][idx]?.repsCompleted > 0
                        ? 'var(--color-success)'
                        : idx === currentSetIndex
                        ? 'var(--color-primary)'
                        : 'var(--color-gray-200)',
                    color:
                      activeSession.setLogs[activeSession.exerciseIndex][idx]?.repsCompleted > 0 ||
                      idx === currentSetIndex
                        ? 'white'
                        : 'var(--color-gray-500)',
                  }}
                >
                  {activeSession.setLogs[activeSession.exerciseIndex][idx]?.repsCompleted > 0 ? (
                    <IconCheck className="w-4 h-4" />
                  ) : (
                    idx + 1
                  )}
                </div>
              ))}
          </div>
        </Card>

        {/* Rest Timer */}
        {restTimer !== null && restTimer > 0 ? (
          <Card className="text-center">
            <p className="text-sm mb-2" style={{ color: 'var(--color-gray-500)' }}>
              Rest Time
            </p>
            <p className="text-5xl font-bold mb-4" style={{ color: 'var(--color-primary)' }}>
              {formatTime(restTimer)}
            </p>
            <Button variant="secondary" onClick={skipRest}>
              Skip Rest
            </Button>
          </Card>
        ) : (
          /* Log Set Form */
          <Card>
            <h3 className="font-semibold mb-4" style={{ color: 'var(--color-gray-800)' }}>
              Set {currentSetIndex + 1} of {currentExercise.sets}
            </h3>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm mb-1" style={{ color: 'var(--color-gray-600)' }}>
                  Reps Completed *
                </label>
                <input
                  type="number"
                  value={repsInput}
                  onChange={(e) => setRepsInput(e.target.value)}
                  placeholder={`${currentExercise.repsMin}-${currentExercise.repsMax}`}
                  className="w-full px-3 py-2 border rounded-lg text-center text-lg font-medium"
                  style={{ borderColor: 'var(--color-gray-300)' }}
                />
              </div>
              <div>
                <label className="block text-sm mb-1" style={{ color: 'var(--color-gray-600)' }}>
                  Weight (optional)
                </label>
                <input
                  type="number"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder="kg"
                  className="w-full px-3 py-2 border rounded-lg text-center text-lg font-medium"
                  style={{ borderColor: 'var(--color-gray-300)' }}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm mb-1" style={{ color: 'var(--color-gray-600)' }}>
                Note (optional)
              </label>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="How did it feel?"
                className="w-full px-3 py-2 border rounded-lg"
                style={{ borderColor: 'var(--color-gray-300)' }}
              />
            </div>

            <Button onClick={logSet} disabled={!repsInput} className="w-full">
              {isLastSet ? 'Complete Exercise' : 'Log Set & Rest'}
            </Button>
          </Card>
        )}

        {/* Navigation */}
        {completedSets === currentExercise.sets && (
          <div className="flex gap-3">
            {isLastExercise ? (
              <Button onClick={completeWorkout} className="flex-1">
                <IconCheck className="w-4 h-4 mr-2" />
                Complete Workout
              </Button>
            ) : (
              <Button onClick={nextExercise} className="flex-1">
                Next Exercise
                <IconChevronRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        )}

        <Button variant="ghost" onClick={exitWorkout} className="w-full">
          Exit Workout
        </Button>
      </div>
    );
  }

  // ========== WORKOUT SELECTION VIEW ==========
  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold" style={{ color: 'var(--color-gray-900)' }}>
        Today's Workout
      </h1>

      {/* Today's Assignment */}
      {todayAssignment ? (
        <Card>
          <div className="flex items-center justify-between mb-3">
            <Badge variant={todayAssignment.status === 'in_progress' ? 'warning' : 'primary'}>
              {todayAssignment.status === 'in_progress' ? 'In Progress' : 'Ready'}
            </Badge>
            <span className="text-sm" style={{ color: 'var(--color-gray-400)' }}>
              {todayAssignment.workoutSnapshot.exercises.length} exercises
            </span>
          </div>

          <h2 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-gray-900)' }}>
            {todayAssignment.workoutSnapshot.name}
          </h2>
          <p className="text-sm mb-4" style={{ color: 'var(--color-gray-500)' }}>
            {todayAssignment.workoutSnapshot.description}
          </p>

          {/* Exercise List */}
          <div className="space-y-2 mb-4">
            {todayAssignment.workoutSnapshot.exercises.map((ex, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 py-2 px-3 rounded-lg"
                style={{ backgroundColor: 'var(--color-gray-50)' }}
              >
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--color-primary-light)',
                    color: 'var(--color-primary)',
                  }}
                >
                  {idx + 1}
                </span>
                <span className="flex-1 font-medium" style={{ color: 'var(--color-gray-700)' }}>
                  {ex.name}
                </span>
                <span className="text-sm" style={{ color: 'var(--color-gray-400)' }}>
                  {ex.sets}×{ex.repsMin}-{ex.repsMax}
                </span>
              </div>
            ))}
          </div>

          <Button onClick={() => startWorkout(todayAssignment.id)} className="w-full text-white">
            <IconPlay className="w-4 h-4 mr-2" />
            {todayAssignment.status === 'in_progress' ? 'Continue Workout' : 'Start Workout'}
          </Button>
        </Card>
      ) : (
        <Card className="text-center py-8">
          <div
            className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-gray-100)' }}
          >
            <IconHistory className="w-8 h-8" style={{ color: 'var(--color-gray-400)' }} />
          </div>
          <p className="font-medium" style={{ color: 'var(--color-gray-600)' }}>
            No workout scheduled for today
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--color-gray-400)' }}>
            Check your upcoming workouts below
          </p>
        </Card>
      )}

      {/* Other Pending Workouts */}
      {otherWorkouts.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3" style={{ color: 'var(--color-gray-800)' }}>
            Other Workouts
          </h2>
          <div className="space-y-3">
            {otherWorkouts.map((assignment) => (
              <Card key={assignment.id} padding="sm">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium" style={{ color: 'var(--color-gray-700)' }}>
                        {assignment.workoutSnapshot.name}
                      </p>
                      {assignment.status === 'in_progress' && (
                        <Badge variant="warning" size="sm">
                          In Progress
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm" style={{ color: 'var(--color-gray-500)' }}>
                      {assignment.scheduledFor} • {assignment.workoutSnapshot.exercises.length} exercises
                    </p>
                  </div>
                  <Button size="sm" onClick={() => startWorkout(assignment.id)}>
                    {assignment.status === 'in_progress' ? 'Continue' : 'Start'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}