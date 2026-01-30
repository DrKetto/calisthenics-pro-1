'use client';

import { useUIStore } from '@/lib/firebase/management/ui-store';

import { CoachDashboardPage } from './pages/CoachDashboardPage';
import { WorkoutBuilderPage } from './pages/WorkoutBuilderPage';
import { AthleteListPage } from './pages/AthleteListPage';
import { AssignmentPage } from './pages/AssignmentPage';
import { ProfilePage } from './pages/ProfilePage';
import { ExercisePage } from '@/seed-features/exercises';

export function CoachDashboard() {
  const { activeTab } = useUIStore();

  switch (activeTab) {
    case 'dashboard':
      return <CoachDashboardPage />;

    case 'exercises':
      return <ExercisePage />;

    case 'workouts':
      return <WorkoutBuilderPage />;

    case 'athletes':
      return <AthleteListPage />;

    case 'assignments':
      return <AssignmentPage />;

    case 'profile':
      return <ProfilePage />;

    default:
      return <CoachDashboardPage />;
  }
}
