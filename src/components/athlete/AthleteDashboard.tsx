'use client';

import { useUIStore } from '@/lib/firebase/management/ui-store';
import { AthleteDashboardPage } from './pages/AthleteDashboardPage';
import { TodayWorkoutPage } from './pages/TodayWorkoutPage';
import { WorkoutHistoryPage } from './pages/WorkoutHistoryPage';
import { AthleteCoachesPage } from './pages/AthleteCoachesPage';
import { AthleteProfilePage } from './pages/AthleteProfilePage';

export function AthleteDashboard() {
  const { activeTab } = useUIStore();

  switch (activeTab) {
    case 'dashboard':
      return <AthleteDashboardPage />;
    case 'today':
      return <TodayWorkoutPage />;
    case 'history':
      return <WorkoutHistoryPage />;
    case 'coaches':
      return <AthleteCoachesPage />;
    case 'profile':
      return <AthleteProfilePage />;
    default:
      return <AthleteDashboardPage />;
  }
}