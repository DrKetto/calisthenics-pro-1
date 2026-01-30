'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useAthleteStore } from '@/lib/firebase/management/athlete-store';
import { Card, Badge, Button } from '@/components/ui';
import { IconCheck, IconUsers, IconPlus, IconTrash } from '@/components/shared/icons';
import { Coach, Athlete } from '@/types';

export function AthleteCoachesPage() {
  const { user, addCoach, switchActiveCoach, removeCoach } = useAuth();
  const { assignments } = useAthleteStore();

  const [allCoaches, setAllCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddCoach, setShowAddCoach] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const athlete = user as Athlete;

  // Fetch all available coaches
  useEffect(() => {
    const fetchCoaches = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'coaches'));
        const coaches = snapshot.docs.map((doc) => doc.data() as Coach);
        setAllCoaches(coaches);
      } catch (error) {
        console.error('Error fetching coaches:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCoaches();
  }, []);

  // Get linked coaches
  const linkedCoaches = allCoaches.filter((coach) => athlete?.coachIds?.includes(coach.uid));

  // Get available coaches (not yet linked)
  const availableCoaches = allCoaches.filter((coach) => !athlete?.coachIds?.includes(coach.uid));

  // Get stats for each coach
  const getCoachStats = (coachId: string) => {
    const coachAssignments = assignments.filter((a) => a.coachId === coachId);
    const completed = coachAssignments.filter(
      (a) => a.status === 'submitted' || a.status === 'reviewed'
    ).length;
    const pending = coachAssignments.filter((a) => a.status === 'assigned').length;

    return { total: coachAssignments.length, completed, pending };
  };

  // Handle add coach
  const handleAddCoach = async (coachId: string) => {
    setActionLoading(coachId);
    try {
      await addCoach(coachId);
      setShowAddCoach(false);
    } catch (error) {
      console.error('Error adding coach:', error);
    } finally {
      setActionLoading(null);
    }
  };

  // Handle switch active coach
  const handleSwitchCoach = async (coachId: string) => {
    setActionLoading(coachId);
    try {
      await switchActiveCoach(coachId);
    } catch (error) {
      console.error('Error switching coach:', error);
    } finally {
      setActionLoading(null);
    }
  };

  // Handle remove coach
  const handleRemoveCoach = async (coachId: string) => {
    if (!confirm('Are you sure you want to remove this coach? Your workout history will be preserved.')) {
      return;
    }

    setActionLoading(coachId);
    try {
      await removeCoach(coachId);
    } catch (error) {
      console.error('Error removing coach:', error);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-pulse" style={{ color: 'var(--color-gray-500)' }}>
          Loading coaches...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl text-white">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-gray-900)' }}>
            My Coaches
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-gray-500)' }}>
            Manage your training coaches
          </p>
        </div>
        <Button onClick={() => setShowAddCoach(true)}>
          <IconPlus className="w-4 h-4 mr-2" />
          Add Coach
        </Button>
      </div>

      {/* Active Coach Banner */}
      {athlete?.activeCoachId && (
        <div
          className="p-4 rounded-lg flex items-center gap-3"
          style={{ backgroundColor: 'var(--color-primary-light)' }}
        >
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}
          >
            <IconCheck className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm" style={{ color: 'var(--color-primary)' }}>
              Currently training with
            </p>
            <p className="font-semibold" style={{ color: 'var(--color-gray-800)' }}>
              {linkedCoaches.find((c) => c.uid === athlete.activeCoachId)?.displayName || 'Unknown Coach'}
            </p>
          </div>
        </div>
      )}

      {/* Linked Coaches */}
      <div>
        <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-gray-800)' }}>
          Your Coaches ({linkedCoaches.length})
        </h2>

        {linkedCoaches.length > 0 ? (
          <div className="space-y-4">
            {linkedCoaches.map((coach) => {
              const stats = getCoachStats(coach.uid);
              const isActive = athlete?.activeCoachId === coach.uid;
              const isLoading = actionLoading === coach.uid;

              return (
                <Card
                  key={coach.uid}
                  className={`transition-all border-2 ${isActive ? 'border-primary' : 'border-transparent'}`}
                >
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    {coach.photoURL ? (
                      <img
                        src={coach.photoURL}
                        alt={coach.displayName}
                        className="w-14 h-14 rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold text-white"
                        style={{ backgroundColor: 'var(--color-coach)' }}
                      >
                        {coach.displayName?.charAt(0).toUpperCase() || 'C'}
                      </div>
                    )}

                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold" style={{ color: 'var(--color-gray-800)' }}>
                          {coach.displayName}
                        </h3>
                        {isActive && (
                          <Badge variant="primary" size="sm">
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm mb-2" style={{ color: 'var(--color-gray-500)' }}>
                        {coach.email}
                      </p>

                      {/* Specializations */}
                      {coach.specializations && coach.specializations.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {coach.specializations.map((spec) => (
                            <span
                              key={spec}
                              className="text-xs px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: 'var(--color-gray-100)',
                                color: 'var(--color-gray-600)',
                              }}
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Stats */}
                      <div className="flex gap-4 text-sm" style={{ color: 'var(--color-gray-500)' }}>
                        <span>{stats.total} workouts assigned</span>
                        <span>{stats.completed} completed</span>
                        <span>{stats.pending} pending</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                      {!isActive && (
                        <Button
                          size="sm"
                          onClick={() => handleSwitchCoach(coach.uid)}
                          disabled={isLoading}
                        >
                          {isLoading ? '...' : 'Set Active'}
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveCoach(coach.uid)}
                        disabled={isLoading || linkedCoaches.length === 1}
                        style={{ color: 'var(--color-danger)' }}
                      >
                        <IconTrash className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="text-center py-8">
            <div
              className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'var(--color-gray-100)' }}
            >
              <IconUsers className="w-8 h-8" style={{ color: 'var(--color-gray-400)' }} />
            </div>
            <p className="font-medium" style={{ color: 'var(--color-gray-600)' }}>
              No coaches linked yet
            </p>
            <p className="text-sm mt-1 mb-4" style={{ color: 'var(--color-gray-400)' }}>
              Add a coach to start receiving personalized workouts
            </p>
            <Button onClick={() => setShowAddCoach(true)}>
              <IconPlus className="w-4 h-4 mr-2" />
              Find a Coach
            </Button>
          </Card>
        )}
      </div>

      {/* Add Coach Modal */}
      {showAddCoach && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg max-h-[80vh] overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold" style={{ color: 'var(--color-gray-800)' }}>
                Add a Coach
              </h2>
              <button
                onClick={() => setShowAddCoach(false)}
                className="p-1"
                style={{ color: 'var(--color-gray-500)' }}
              >
                ✕
              </button>
            </div>

            {availableCoaches.length > 0 ? (
              <div className="space-y-3">
                {availableCoaches.map((coach) => {
                  const isLoading = actionLoading === coach.uid;

                  return (
                    <div
                      key={coach.uid}
                      className="flex items-center gap-4 p-3 rounded-lg"
                      style={{ backgroundColor: 'var(--color-gray-50)' }}
                    >
                      {coach.photoURL ? (
                        <img
                          src={coach.photoURL}
                          alt={coach.displayName}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold text-white"
                          style={{ backgroundColor: 'var(--color-coach)' }}
                        >
                          {coach.displayName?.charAt(0).toUpperCase() || 'C'}
                        </div>
                      )}

                      <div className="flex-1">
                        <p className="font-medium" style={{ color: 'var(--color-gray-800)' }}>
                          {coach.displayName}
                        </p>
                        <p className="text-sm" style={{ color: 'var(--color-gray-500)' }}>
                          {coach.bio || 'Professional Coach'}
                        </p>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => handleAddCoach(coach.uid)}
                        disabled={isLoading}
                      >
                        {isLoading ? '...' : 'Add'}
                      </Button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center py-8" style={{ color: 'var(--color-gray-500)' }}>
                No more coaches available to add
              </p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}