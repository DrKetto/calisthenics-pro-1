'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { SignInButton } from '@/components/ui/SignInButton';
import { SignInBackground } from '@/components/ui/SignInBackground';
import { GoogleIcon } from '@/components/shared/icons/GoogleIcon';

export default function HomeGate() {
  const router = useRouter();
  const { user, loading, signIn, isCoach, isAthlete } = useAuth();

  useEffect(() => {
    if (loading || !user) return;

    const go = (path: string) => router.replace(path);

    if (isAthlete && !user.profileComplete) {
      go('/onboarding/athlete');
      return;
    }

    if (isCoach) {
      go('/coach/dashboard');
      return;
    }

    if (isAthlete) {
      go('/athlete/dashboard');
    }
  }, [loading, user, isCoach, isAthlete, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505]">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          <div className="absolute inset-0 blur-md bg-blue-500/20 rounded-full animate-pulse" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative min-h-screen flex items-center justify-center p-6 overflow-hidden">
        <SignInBackground />

        <div className="relative z-10 w-full max-w-md">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-black tracking-tighter text-white italic drop-shadow-2xl">
              CALISTHENICS <span className="text-blue-600">PRO</span>
            </h1>
            <div className="flex items-center justify-center gap-2 mt-2">
              <span className="h-[1px] w-8 bg-zinc-700" />
              <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.3em]">
                Elite Training Systems
              </p>
              <span className="h-[1px] w-8 bg-zinc-700" />
            </div>
          </div>

          <div className="bg-zinc-900/40 border border-white/10 backdrop-blur-2xl p-8 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <div className="mb-4 text-center">
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Welcome
              </h2>
            </div>

            <SignInButton
              onClick={signIn}
              className="h-14 rounded-2xl text-lg gap-4"
            >
              <GoogleIcon className="w-6 h-6" />
              <span>Continue with Google</span>
            </SignInButton>

            <div className="mt-8 pt-6 border-t border-white/5 text-center">
              <p className="text-[11px] text-zinc-600 leading-relaxed italic">
                Secure authentication powered by Google Cloud
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
