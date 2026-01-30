'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useAthleteStore } from '@/lib/firebase/management/athlete-store';
import { Card, Badge } from '@/components/ui';
import { IconCheck, IconHistory, IconChevronRight, IconChat } from '@/components/shared/icons';
import { Assignment, Athlete } from '@/types';

type FilterType = 'all' | 'submitted' | 'reviewed';

export function WorkoutHistoryPage() {
  const { user } = useAuth();
  const { assignments, exerciseLogs, comments } = useAthleteStore();
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);

  const athlete = user as Athlete;

  // Get completed assignments
  const completedAssignments = assignments
    .filter(
      (a) =>
        a.athleteId === athlete?.uid &&
        (a.status === 'submitted' || a.status === 'reviewed')
    )
    .filter((a) => {
      if (filter === 'all') return true;
      return a.status === filter;
    })
    .sort((a, b) => (b.completedAt || b.assignedAt) - (a.completedAt || a.assignedAt));

  // Get exercise logs for selected assignment
  const selectedLogs = selectedAssignment
    ? exerciseLogs.filter((log) => log.assignmentId === selectedAssignment)
    : [];

  // Get comments for selected assignment
  const selectedComments = selectedAssignment
    ? comments.filter((c) => c.assignmentId === selectedAssignment)
    : [];

  // Get selected assignment data
  const selectedAssignmentData = assignments.find((a) => a.id === selectedAssignment);

  // Format date
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Calculate workout stats
  const getWorkoutStats = (assignment: Assignment) => {
    const logs = exerciseLogs.filter((log) => log.assignmentId === assignment.id);
    const totalSets = logs.reduce((acc, log) => acc + log.sets.length, 0);
    const totalReps = logs.reduce(
      (acc, log) => acc + log.sets.reduce((setAcc, set) => setAcc + set.repsCompleted, 0),
      0
    );
    const totalWeight = logs.reduce(
      (acc, log) =>
        acc + log.sets.reduce((setAcc, set) => setAcc + (set.weight || 0) * set.repsCompleted, 0),
      0
    );

    return { totalSets, totalReps, totalWeight };
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-gray-900)' }}>
          Workout History
        </h1>
        <span className="text-sm" style={{ color: 'var(--color-gray-500)' }}>
          {completedAssignments.length} workouts completed
        </span>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {(['all', 'submitted', 'reviewed'] as FilterType[]).map((filterOption) => (
          <button
            key={filterOption}
            onClick={() => setFilter(filterOption)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{
              backgroundColor:
                filter === filterOption ? 'var(--color-primary)' : 'var(--color-gray-100)',
              color: filter === filterOption ? 'white' : 'var(--color-gray-600)',
            }}
          >
            {filterOption === 'all'
              ? 'All'
              : filterOption === 'submitted'
              ? 'Awaiting Review'
              : 'Reviewed'}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Workout List */}
        <div className="space-y-3">
          {completedAssignments.length > 0 ? (
            completedAssignments.map((assignment) => {
              const stats = getWorkoutStats(assignment);
              const isSelected = selectedAssignment === assignment.id;
              const hasComments = comments.some((c) => c.assignmentId === assignment.id);

              return (
                <div
                  key={assignment.id}
                  style={{
                    borderColor: isSelected ? 'var(--color-primary)' : 'transparent',
                    borderWidth: '2px',
                    borderStyle: 'solid',
                    borderRadius: '0.5rem',
                  }}
                  onClick={() => setSelectedAssignment(assignment.id)}
                >
                <Card
                  padding="sm"
                  className="cursor-pointer transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{
                          backgroundColor:
                            assignment.status === 'reviewed'
                              ? 'var(--color-success-light)'
                              : 'var(--color-primary-light)',
                        }}
                      >
                        <IconCheck
                          className="w-4 h-4"
                          style={{
                            color:
                              assignment.status === 'reviewed'
                                ? 'var(--color-success)'
                                : 'var(--color-primary)',
                          }}
                        />
                      </div>
                      <div>
                        <h3 className="font-semibold" style={{ color: 'var(--color-gray-800)' }}>
                          {assignment.workoutSnapshot.name}
                        </h3>
                        <p className="text-xs" style={{ color: 'var(--color-gray-400)' }}>
                          {assignment.completedAt
                            ? formatDate(assignment.completedAt)
                            : assignment.scheduledFor}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {hasComments && (
                        <IconChat className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                      )}
                      <Badge
                        variant={assignment.status === 'reviewed' ? 'success' : 'warning'}
                        size="sm"
                      >
                        {assignment.status === 'reviewed' ? 'Reviewed' : 'Pending'}
                      </Badge>
                    </div>
                  </div>
                  {/* Quick Stats */}
                  <div className="flex gap-4 text-xs" style={{ color: 'var(--color-gray-500)' }}>
                    <span>{assignment.workoutSnapshot.exercises.length} exercises</span>
                    {stats.totalSets > 0 && <span>{stats.totalSets} sets</span>}
                    {stats.totalReps > 0 && <span>{stats.totalReps} reps</span>}
                  </div>
                </Card>
                </div>
              );
            })
          ) : (
            <Card className="text-center py-8">
              <div
                className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-gray-100)' }}
              >
                <IconHistory className="w-8 h-8" style={{ color: 'var(--color-gray-400)' }} />
              </div>
              <p className="font-medium" style={{ color: 'var(--color-gray-600)' }}>
                No completed workouts yet
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--color-gray-400)' }}>
                Complete your first workout to see it here
              </p>
            </Card>
          )}
        </div>

        {/* Workout Details */}
        {selectedAssignmentData ? (
          <Card className="h-fit sticky top-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold" style={{ color: 'var(--color-gray-800)' }}>
                {selectedAssignmentData.workoutSnapshot.name}
              </h2>
              <Badge
                variant={selectedAssignmentData.status === 'reviewed' ? 'success' : 'warning'}
              >
                {selectedAssignmentData.status === 'reviewed' ? 'Reviewed' : 'Awaiting Review'}
              </Badge>
            </div>

            <p className="text-sm mb-4" style={{ color: 'var(--color-gray-500)' }}>
              {selectedAssignmentData.workoutSnapshot.description}
            </p>

            {/* Exercise Breakdown */}
            <div className="space-y-3 mb-4">
              <h3 className="text-sm font-medium" style={{ color: 'var(--color-gray-700)' }}>
                Exercises Completed
              </h3>
              {selectedAssignmentData.workoutSnapshot.exercises.map((ex, idx) => {
                const log = selectedLogs.find((l) => l.exerciseIndex === idx);

                return (
                  <div
                    key={idx}
                    className="p-3 rounded-lg"
                    style={{ backgroundColor: 'var(--color-gray-50)' }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium" style={{ color: 'var(--color-gray-700)' }}>
                        {ex.name}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--color-gray-400)' }}>
                        Target: {ex.sets}×{ex.repsMin}-{ex.repsMax}
                      </span>
                    </div>

                    {log && log.sets.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {log.sets.map((set, setIdx) => (
                          <span
                            key={setIdx}
                            className="text-xs px-2 py-1 rounded"
                            style={{
                              backgroundColor: 'var(--color-success-light)',
                              color: 'var(--color-success)',
                            }}
                          >
                            {set.repsCompleted} reps
                            {set.weight && ` @ ${set.weight}kg`}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs" style={{ color: 'var(--color-gray-400)' }}>
                        No data logged
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Coach Comments */}
            {selectedComments.filter((c) => c.authorRole === 'coach').length > 0 && (
              <div className="border-t pt-4" style={{ borderColor: 'var(--color-gray-200)' }}>
                <h3 className="text-sm font-medium mb-3" style={{ color: 'var(--color-gray-700)' }}>
                  Coach Feedback
                </h3>
                <div className="space-y-2">
                  {selectedComments
                    .filter((c) => c.authorRole === 'coach')
                    .map((comment) => (
                      <div
                        key={comment.id}
                        className="p-3 rounded-lg"
                        style={{ backgroundColor: 'var(--color-coach-light)' }}
                      >
                        <p className="text-sm" style={{ color: 'var(--color-gray-700)' }}>
                          {comment.text}
                        </p>
                        <p className="text-xs mt-1" style={{ color: 'var(--color-gray-400)' }}>
                          {comment.authorName} • {new Date(comment.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Timestamps */}
            <div
              className="border-t pt-4 mt-4 text-xs space-y-1"
              style={{ borderColor: 'var(--color-gray-200)', color: 'var(--color-gray-400)' }}
            >
              <p>Scheduled: {selectedAssignmentData.scheduledFor}</p>
              {selectedAssignmentData.startedAt && (
                <p>Started: {formatDate(selectedAssignmentData.startedAt)}</p>
              )}
              {selectedAssignmentData.completedAt && (
                <p>Completed: {formatDate(selectedAssignmentData.completedAt)}</p>
              )}
              {selectedAssignmentData.reviewedAt && (
                <p>Reviewed: {formatDate(selectedAssignmentData.reviewedAt)}</p>
              )}
            </div>
          </Card>
        ) : (
          <Card className="text-center py-12 hidden md:block">
            <IconChevronRight className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--color-gray-300)' }} />
            <p style={{ color: 'var(--color-gray-400)' }}>
              Select a workout to view details
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}