'use client';

import React, { useEffect, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/lib/firebase/management/auth-store';
import { Card, Button } from '@/components/ui';
import { IconEdit, IconMail, IconScale, IconShield } from '@/components/shared/icons';
import type { Coach } from '@/types';

import {
  COACH_SPECIALIZATIONS,
  COACH_SPECIALIZATION_BY_ID,
  type CoachSpecializationId,
} from '@/lib/coach/specializations';

/* ─────────────────────────────────────────────────────────── */
/* Sub-Components                                              */
/* ─────────────────────────────────────────────────────────── */

function SpecTag({ 
  label, 
  active, 
  editable, 
  onClick 
}: { 
  label: string; 
  active: boolean; 
  editable?: boolean; 
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      disabled={!editable}
      onClick={onClick}
      className={`
        px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all duration-200
        ${active 
          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200' 
          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
        }
        ${editable ? 'cursor-pointer' : 'cursor-default'}
      `}
    >
      {active && editable && <span className="mr-1.5">✓</span>}
      {label}
    </button>
  );
}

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

/* ─────────────────────────────────────────────────────────── */
/* Main Profile Page                                           */
/* ─────────────────────────────────────────────────────────── */

export function ProfilePage() {
  const { user } = useAuth();
  const { setUser } = useAuthStore();
  const coach = user as Coach | null;

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [specializations, setSpecializations] = useState<CoachSpecializationId[]>([]);

  useEffect(() => {
    if (!coach || isEditing) return;
    setDisplayName(coach.displayName ?? '');
    setBio(coach.bio ?? '');
    setSpecializations(coach.specializations ?? []);
  }, [coach, isEditing]);

  const handleSave = async () => {
    if (!coach) return;
    setSaving(true);
    try {
      const updated = { 
        displayName: displayName.trim(), 
        bio: bio.trim(), 
        specializations,
        updatedAt: Date.now() 
      };
      await updateDoc(doc(db, 'coaches', coach.uid), updated);
      setUser({ ...coach, ...updated } as Coach);
      setIsEditing(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDisplayName(coach?.displayName ?? '');
    setBio(coach?.bio ?? '');
    setSpecializations(coach?.specializations ?? []);
    setIsEditing(false);
  };

  const toggleSpecialization = (id: CoachSpecializationId) => {
    setSpecializations(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  if (!coach) {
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
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">Account</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Profile Settings</h1>
          <p className="text-slate-500 mt-1">Manage your public coaching profile</p>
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
                className="rounded-full px-6 shadow-lg text-white shadow-blue-200 bg-blue-600 hover:bg-blue-700 transition-all"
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
            <div className="h-36 bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-500 relative">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
            </div>
            
            <div className="px-8 pb-8">
              {/* Avatar */}
              <div className="relative flex flex-col sm:flex-row items-center sm:items-end gap-5 -mt-16 mb-8">
                <div className="relative group">
                  {coach.photoURL ? (
                    <img 
                      src={coach.photoURL} 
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
                  <h2 className="text-2xl font-bold text-slate-900">{coach.displayName}</h2>
                  <p className="text-slate-500">{coach.email}</p>
                </div>
              </div>

              {/* Content */}
              {isEditing ? (
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-bold text-slate-700 block mb-2">Display Name</label>
                    <input 
                      type="text"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      placeholder="Your name"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-bold text-slate-700 block mb-2">Bio</label>
                    <textarea 
                      rows={4}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                      value={bio}
                      onChange={e => setBio(e.target.value)}
                      placeholder="Tell athletes about your coaching philosophy, experience, and what makes you unique..."
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-bold text-slate-700 block mb-3">Specializations</label>
                    <div className="flex flex-wrap gap-2">
                      {COACH_SPECIALIZATIONS.map(spec => (
                        <SpecTag 
                          key={spec.id} 
                          label={spec.label} 
                          active={specializations.includes(spec.id)} 
                          editable
                          onClick={() => toggleSpecialization(spec.id)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">About</h4>
                    <div className="bg-slate-50 rounded-2xl p-5">
                      <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                        {coach.bio || "No bio set yet. Click 'Edit Profile' to tell athletes about yourself."}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Specializations</h4>
                    {coach.specializations && coach.specializations.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {coach.specializations.map(id => (
                          <SpecTag 
                            key={id} 
                            label={COACH_SPECIALIZATION_BY_ID[id]?.label ?? id} 
                            active 
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-400 italic">No specializations selected</p>
                    )}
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
              <InfoRow icon={IconMail} label="Email" value={coach.email} />
              <InfoRow icon={IconScale} label="Role" value={coach.role?.charAt(0).toUpperCase() + coach.role?.slice(1) || 'Coach'} />
              <InfoRow icon={IconShield} label="User ID" value={coach.uid.slice(0, 12) + '...'} />
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-6 border border-blue-100">
            <h3 className="font-bold text-slate-800 mb-2">Profile Visibility</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your profile is visible to athletes you're connected with. Keep your bio and specializations updated to help athletes understand your expertise.
            </p>
          </div>
        </aside>

      </div>
    </div>
  );
}