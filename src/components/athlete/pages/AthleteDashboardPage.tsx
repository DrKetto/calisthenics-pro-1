'use client';

import { useAuth } from '@/hooks/useAuth';
import { useAthleteStore } from '@/lib/firebase/management/athlete-store';
import { useUIStore } from '@/lib/firebase/management/ui-store';
import { Card, Badge, Button } from '@/components/ui';
import { IconPlay, IconHistory, IconCalendar, IconCheck } from '@/components/shared/icons';
import { Athlete } from '@/types';

export function AthleteDashboardPage() {
  const { user } = useAuth();
  const { assignments } = useAthleteStore();
  const { setActiveTab } = useUIStore();

  const athlete = user as Athlete;
  const todayStr = new Date().toISOString().split('T')[0];

  // Filter assignments for current athlete
  const myAssignments = assignments.filter((a) => a.athleteId === athlete?.uid);

  // Stats
  const stats = {
    completed: myAssignments.filter((a) => a.status === 'submitted' || a.status === 'reviewed').length,
    pending: myAssignments.filter((a) => a.status === 'assigned').length,
    inProgress: myAssignments.filter((a) => a.status === 'in_progress').length,
    reviewed: myAssignments.filter((a) => a.status === 'reviewed').length,
  };

  // Today's workout
  const todayAssignment = myAssignments.find(
    (a) => a.scheduledFor === todayStr && a.status !== 'reviewed'
  );

  // Upcoming workouts (next 7 days)
  const upcomingAssignments = myAssignments
    .filter((a) => a.status === 'assigned' && a.scheduledFor >= todayStr)
    .sort((a, b) => a.scheduledFor.localeCompare(b.scheduledFor))
    .slice(0, 5);

  // Recent activity
  const recentCompleted = myAssignments
    .filter((a) => a.status === 'submitted' || a.status === 'reviewed')
    .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0))
    .slice(0, 3);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (dateStr === todayStr) return 'Today';
    if (dateStr === tomorrow.toISOString().split('T')[0]) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-gray-900)' }}>
          Welcome back, {athlete?.displayName?.split(' ')[0]}! 👋
        </h1>
        <p className="mt-1" style={{ color: 'var(--color-gray-500)' }}>
          Here's your training overview
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center">
          <div
            className="w-10 h-10 mx-auto mb-2 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-success-light)' }}
          >
            <IconCheck className="w-5 h-5" style={{ color: 'var(--color-success)' }} />
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--color-success)' }}>
            {stats.completed}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-gray-500)' }}>
            Completed
          </p>
        </Card>

        <Card className="text-center">
          <div
            className="w-10 h-10 mx-auto mb-2 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-warning-light)' }}
          >
            <IconCalendar className="w-5 h-5" style={{ color: 'var(--color-warning)' }} />
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--color-warning)' }}>
            {stats.pending}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-gray-500)' }}>
            Pending
          </p>
        </Card>

        <Card className="text-center">
          <div
            className="w-10 h-10 mx-auto mb-2 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-primary-light)' }}
          >
            <IconPlay className="w-5 h-5" style={{ color: 'var(--color-primary)' }} />
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>
            {stats.inProgress}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-gray-500)' }}>
            In Progress
          </p>
        </Card>

        <Card className="text-center">
          <div
            className="w-10 h-10 mx-auto mb-2 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-coach-light)' }}
          >
            <IconHistory className="w-5 h-5" style={{ color: 'var(--color-coach)' }} />
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--color-coach)' }}>
            {stats.reviewed}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-gray-500)' }}>
            Reviewed
          </p>
        </Card>
      </div>

      {/* Today's Workout Card */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold" style={{ color: 'var(--color-gray-800)' }}>
            Today's Workout
          </h2>
          {todayAssignment && (
            <Badge variant={todayAssignment.status === 'in_progress' ? 'warning' : 'primary'}>
              {todayAssignment.status === 'in_progress' ? 'In Progress' : 'Ready'}
            </Badge>
          )}
        </div>

        {todayAssignment ? (
          <div>
            <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--color-gray-900)' }}>
              {todayAssignment.workoutSnapshot.name}
            </h3>
            <p className="text-sm mb-4" style={{ color: 'var(--color-gray-500)' }}>
              {todayAssignment.workoutSnapshot.description}
            </p>

            {/* Exercise Preview */}
            <div className="flex flex-wrap gap-2 mb-4">
              {todayAssignment.workoutSnapshot.exercises.map((ex, idx) => (
                <span
                  key={idx}
                  className="text-xs px-3 py-1.5 rounded-full"
                  style={{
                    backgroundColor: 'var(--color-gray-100)',
                    color: 'var(--color-gray-600)',
                  }}
                >
                  {ex.name}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <Button onClick={() => setActiveTab('today')} className="flex-1 text-white">
                <IconPlay className="w-4 h-4 mr-2" />
                {todayAssignment.status === 'in_progress' ? 'Continue Workout' : 'Start Workout'}
              </Button>
              <span className="text-sm" style={{ color: 'var(--color-gray-400)' }}>
                {todayAssignment.workoutSnapshot.exercises.length} exercises
              </span>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <div
              className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-gray-100)' }}
            >
              <IconCalendar className="w-8 h-8" style={{ color: 'var(--color-gray-400)' }} />
            </div>
            <p className="font-medium" style={{ color: 'var(--color-gray-600)' }}>
              No workout scheduled for today
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--color-gray-400)' }}>
              Enjoy your rest day! 💪
            </p>
          </div>
        )}
      </Card>

      {/* Two Column Layout */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Upcoming Workouts */}
        <Card>
          <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-gray-800)' }}>
            Upcoming Workouts
          </h2>

          {upcomingAssignments.length > 0 ? (
            <div className="space-y-3">
              {upcomingAssignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                  style={{ borderColor: 'var(--color-gray-100)' }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate" style={{ color: 'var(--color-gray-700)' }}>
                      {assignment.workoutSnapshot.name}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--color-gray-400)' }}>
                      {assignment.workoutSnapshot.exercises.length} exercises
                    </p>
                  </div>
                  <span
                    className="text-sm font-medium px-2 py-1 rounded"
                    style={{
                      backgroundColor: 'var(--color-primary-light)',
                      color: 'var(--color-primary)',
                    }}
                  >
                    {formatDate(assignment.scheduledFor)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center py-4" style={{ color: 'var(--color-gray-500)' }}>
              No upcoming workouts scheduled
            </p>
          )}
        </Card>

        {/* Recent Activity */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--color-gray-800)' }}>
              Recent Activity
            </h2>
            <button
              onClick={() => setActiveTab('history')}
              className="text-sm font-medium"
              style={{ color: 'var(--color-primary)' }}
            >
              View All
            </button>
          </div>

          {recentCompleted.length > 0 ? (
            <div className="space-y-3">
              {recentCompleted.map((assignment) => (
                <div
                  key={assignment.id}
                  className="flex items-center gap-3 py-2 border-b last:border-0"
                  style={{ borderColor: 'var(--color-gray-100)' }}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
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
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate" style={{ color: 'var(--color-gray-700)' }}>
                      {assignment.workoutSnapshot.name}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--color-gray-400)' }}>
                      {assignment.completedAt
                        ? new Date(assignment.completedAt).toLocaleDateString()
                        : assignment.scheduledFor}
                    </p>
                  </div>
                  <Badge
                    variant={assignment.status === 'reviewed' ? 'success' : 'primary'}
                    size="sm"
                  >
                    {assignment.status === 'reviewed' ? 'Reviewed' : 'Submitted'}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center py-4" style={{ color: 'var(--color-gray-500)' }}>
              No completed workouts yet
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}