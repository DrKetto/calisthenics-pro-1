'use client';

import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/lib/firebase/management/auth-store';
import { Card, Button } from '@/components/ui';
import { IconEdit, IconMail, IconCalendar, IconUsers, IconClipboard, IconTarget, IconScale } from '@/components/shared/icons';
import { Athlete } from '@/types';

/* ─────────────────────────────────────────────────────────── */
/* Sub-Components                                              */
/* ─────────────────────────────────────────────────────────── */

function InfoRow({ 
  icon: Icon, 
  label, 
  value 
}: { 
  icon: React.ElementType; 
  label: string; 
  value: string;
}) {
  return (
    <div className="flex items-center gap-4 py-4 border-b border-slate-100 last:border-0">
      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-slate-500" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-slate-800 font-medium truncate">{value}</p>
      </div>
    </div>
  );
}

function WeightCard({ 
  label, 
  value, 
  unit = 'kg',
  accent = false 
}: { 
  label: string; 
  value?: number; 
  unit?: string;
  accent?: boolean;
}) {
  return (
    <div className={`p-5 rounded-2xl text-center ${accent ? 'bg-emerald-50 border border-emerald-100' : 'bg-slate-50'}`}>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-3xl font-black ${accent ? 'text-emerald-600' : 'text-slate-800'}`}>
        {value ? `${value}` : '—'}
      </p>
      {value && <p className="text-sm text-slate-400">{unit}</p>}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/* Main Athlete Profile Page                                   */
/* ─────────────────────────────────────────────────────────── */

export function AthleteProfilePage() {
  const { user } = useAuth();
  const { setUser } = useAuthStore();
  const athlete = user as Athlete | null;

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState(athlete?.displayName || '');
  const [goals, setGoals] = useState(athlete?.goals || '');
  const [currentWeight, setCurrentWeight] = useState(athlete?.currentWeight?.toString() || '');
  const [targetWeight, setTargetWeight] = useState(athlete?.targetWeight?.toString() || '');

  const handleSave = async () => {
    if (!athlete) return;
    setSaving(true);
    try {
      const updatedData: Partial<Athlete> = {
        displayName: displayName.trim(),
        goals: goals.trim() || undefined,
        currentWeight: currentWeight ? parseFloat(currentWeight) : undefined,
        targetWeight: targetWeight ? parseFloat(targetWeight) : undefined,
        updatedAt: Date.now(),
      };
      await updateDoc(doc(db, 'athletes', athlete.uid), updatedData);
      setUser({ ...athlete, ...updatedData } as Athlete);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDisplayName(athlete?.displayName || '');
    setGoals(athlete?.goals || '');
    setCurrentWeight(athlete?.currentWeight?.toString() || '');
    setTargetWeight(athlete?.targetWeight?.toString() || '');
    setIsEditing(false);
  };

  if (!athlete) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/4" />
          <div className="h-64 bg-slate-200 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* --- HEADER --- */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-8 border-gray-100">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-1">Account</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">My Profile</h1>
          <p className="text-slate-500 mt-1">Manage your athlete profile and goals</p>
        </div>
        
        <div className="flex gap-3">
          {!isEditing ? (
            <Button 
              variant="secondary" 
              className="rounded-full px-6 border-slate-200 hover:bg-slate-50 transition-all"
              onClick={() => setIsEditing(true)}
            >
              <IconEdit className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          ) : (
            <>
              <Button 
                variant="secondary" 
                className="rounded-full px-6 border-slate-200 hover:bg-slate-50 transition-all"
                onClick={handleCancel} 
                disabled={saving}
              >
                Cancel
              </Button>
              <Button 
                className="rounded-full px-6 shadow-lg text-white shadow-emerald-200 bg-emerald-600 hover:bg-emerald-700 transition-all"
                onClick={handleSave} 
                disabled={saving || !displayName.trim()}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </>
          )}
        </div>
      </header>

      {/* --- MAIN GRID --- */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* --- PROFILE CARD (2/3) --- */}
        <section className="lg:col-span-2">
          <Card className="p-0 overflow-hidden border border-slate-100 shadow-sm bg-white rounded-3xl">
            
            {/* Banner */}
            <div className="h-36 bg-gradient-to-br from-emerald-500 via-emerald-400 to-teal-400 relative">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
            </div>
            
            <div className="px-8 pb-8">
              {/* Avatar */}
              <div className="relative flex flex-col sm:flex-row items-center sm:items-end gap-5 -mt-16 mb-8">
                <div className="relative">
                  {athlete.photoURL ? (
                    <img 
                      src={athlete.photoURL} 
                      alt={displayName} 
                      className="w-32 h-32 rounded-2xl border-4 border-white shadow-xl object-cover" 
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-2xl border-4 border-white shadow-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                      <span className="text-4xl font-bold text-slate-400">
                        {displayName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <div className="text-center sm:text-left pb-2">
                  <h2 className="text-2xl font-bold text-slate-900">{athlete.displayName}</h2>
                  <p className="text-slate-500">{athlete.email}</p>
                  <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                    🏃 Athlete
                  </span>
                </div>
              </div>

              {/* Content */}
              {isEditing ? (
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-bold text-slate-700 block mb-2">Display Name</label>
                    <input 
                      type="text"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      placeholder="Your name"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-bold text-slate-700 block mb-2">Training Goals</label>
                    <textarea 
                      rows={4}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all resize-none"
                      value={goals}
                      onChange={e => setGoals(e.target.value)}
                      placeholder="What do you want to achieve? Describe your fitness goals..."
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-bold text-slate-700 block mb-2">Current Weight (kg)</label>
                      <input 
                        type="number"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                        value={currentWeight}
                        onChange={e => setCurrentWeight(e.target.value)}
                        placeholder="e.g., 75"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-bold text-slate-700 block mb-2">Target Weight (kg)</label>
                      <input 
                        type="number"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                        value={targetWeight}
                        onChange={e => setTargetWeight(e.target.value)}
                        placeholder="e.g., 70"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Training Goals</h4>
                    <div className="bg-slate-50 rounded-2xl p-5">
                      <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                        {athlete.goals || "No goals set yet. Click 'Edit Profile' to add your training goals."}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Weight Tracking</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <WeightCard label="Current" value={athlete.currentWeight} />
                      <WeightCard label="Target" value={athlete.targetWeight} accent />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </section>

        {/* --- SIDEBAR (1/3) --- */}
        <aside className="space-y-6">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Account Details</h2>
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <InfoRow icon={IconMail} label="Email" value={athlete.email} />
              <InfoRow 
                icon={IconCalendar} 
                label="Member Since" 
                value={athlete.createdAt ? new Date(athlete.createdAt).toLocaleDateString() : '—'} 
              />
              <InfoRow 
                icon={IconUsers} 
                label="Linked Coaches" 
                value={`${athlete.coachIds?.length || 0}`} 
              />
              <InfoRow 
                icon={IconClipboard} 
                label="Programs" 
                value={`${athlete.programIds?.length || 0}`} 
              />
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl p-6 border border-emerald-100">
            <h3 className="font-bold text-slate-800 mb-2">Stay Consistent</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Keep your goals and weight updated to help your coach track your progress and customize your training program.
            </p>
          </div>
        </aside>

      </div>
    </div>
  );
}