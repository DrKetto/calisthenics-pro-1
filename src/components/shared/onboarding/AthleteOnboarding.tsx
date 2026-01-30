'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import { useAuth } from '@/hooks/useAuth';
import { Button, Card } from '@/components/ui';
import { Coach } from '@/types';

export function AthleteOnboarding() {
  const router = useRouter();
  const { user, completeAthleteProfile, logout } = useAuth();
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [selectedCoachId, setSelectedCoachId] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Redirect when profile is complete
  useEffect(() => {
    if (user && user.role === 'athlete' && user.profileComplete) {
      router.push('/athlete/dashboard');
    }
  }, [user, router]);

  // Fetch all available coaches
  useEffect(() => {
    const fetchCoaches = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'coaches'));
        const coachList = snapshot.docs.map((doc) => doc.data() as Coach);
        setCoaches(coachList);
      } catch (error) {
        console.error('Error fetching coaches:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCoaches();
  }, []);

  const handleSubmit = async () => {
    if (!selectedCoachId || !displayName.trim()) return;

    setSubmitting(true);
    try {
      await completeAthleteProfile(displayName.trim(), selectedCoachId);
      // Redirect is handled by the useEffect above
    } catch (error) {
      console.error('Error completing profile:', error);
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-lg w-full">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-gray-800)' }}>
            Welcome to Calisthenics PRO! 🏋️
          </h1>
          <p style={{ color: 'var(--color-gray-600)' }}>
            Complete your profile to get started
          </p>
        </div>

        {/* Display Name */}
        <div className="mb-6">
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: 'var(--color-gray-700)' }}
          >
            Your Name
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Enter your name"
            className="w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2"
            style={{
              borderColor: 'var(--color-gray-300)',
            }}
          />
        </div>

        {/* Coach Selection */}
        <div className="mb-6">
          <label
            className="block text-sm font-medium mb-2"
            style={{ color: 'var(--color-gray-700)' }}
          >
            Select Your Coach
          </label>

          {loading ? (
            <div className="text-center py-4" style={{ color: 'var(--color-gray-500)' }}>
              Loading coaches...
            </div>
          ) : coaches.length === 0 ? (
            <div className="text-center py-4" style={{ color: 'var(--color-gray-500)' }}>
              No coaches available yet
            </div>
          ) : (
            <div className="space-y-2">
              {coaches.map((coach) => (
                <button
                  key={coach.uid}
                  onClick={() => setSelectedCoachId(coach.uid)}
                  className={`w-full flex items-center gap-3 p-4 rounded-lg border transition-all ${
                    selectedCoachId === coach.uid
                      ? 'border-2'
                      : 'hover:bg-gray-50'
                  }`}
                  style={{
                    borderColor:
                      selectedCoachId === coach.uid
                        ? 'var(--color-primary)'
                        : 'var(--color-gray-200)',
                    backgroundColor:
                      selectedCoachId === coach.uid
                        ? 'var(--color-primary-light)'
                        : 'white',
                  }}
                >
                  {/* Coach Avatar */}
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold"
                    style={{ backgroundColor: 'var(--color-primary)' }}
                  >
                    {coach.photoURL ? (
                      <img
                        src={coach.photoURL}
                        alt={coach.displayName}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      coach.displayName.charAt(0).toUpperCase()
                    )}
                  </div>

                  {/* Coach Info */}
                  <div className="flex-1 text-left">
                    <p className="font-medium" style={{ color: 'var(--color-gray-800)' }}>
                      {coach.displayName}
                    </p>
                    <p className="text-sm" style={{ color: 'var(--color-gray-500)' }}>
                      {coach.bio || 'Professional Coach'}
                    </p>
                    {coach.specializations && coach.specializations.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {coach.specializations.slice(0, 3).map((spec) => (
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
                  </div>

                  {/* Selected Indicator */}
                  {selectedCoachId === coach.uid && (
                    <span style={{ color: 'var(--color-primary)' }}>✓</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button variant="secondary" onClick={logout} className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedCoachId || !displayName.trim() || submitting}
            className="flex-1 text-white"
          >
            {submitting ? 'Setting up...' : 'Get Started'}
          </Button>
        </div>

        <p className="text-center text-sm mt-4" style={{ color: 'var(--color-gray-500)' }}>
          You can add more coaches later from your profile
        </p>
      </Card>
    </div>
  );
}