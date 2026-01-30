'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { Athlete } from '@/types';

import {
  IconMenu,
  IconX,
  IconHome,
  IconDumbbell,
  IconClipboard,
  IconUsers,
  IconCalendar,
  IconPlay,
  IconHistory,
  IconLogout,
} from '../icons';

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const coachNavItems: NavItem[] = [
  { href: '/coach/dashboard', label: 'Dashboard', icon: IconHome },
  { href: '/coach/exercises', label: 'Exercises', icon: IconDumbbell },
  { href: '/coach/workouts', label: 'Workouts', icon: IconClipboard },
  { href: '/coach/athletes', label: 'Athletes', icon: IconUsers },
  { href: '/coach/assignments', label: 'Assignments', icon: IconCalendar },
];

const athleteNavItems: NavItem[] = [
  { href: '/athlete/dashboard', label: 'Dashboard', icon: IconHome },
  { href: '/athlete/today', label: "Today's Workout", icon: IconPlay },
  { href: '/athlete/history', label: 'History', icon: IconHistory },
  { href: '/athlete/coaches', label: 'My Coaches', icon: IconUsers },
];

const isActivePath = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(href + '/');

export function MobileNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, isCoach, isAthlete } = useAuth();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Close on route change & manage body scroll
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!user) return null;

  const navItems = isCoach ? coachNavItems : athleteNavItems;
  const accent = isCoach ? 'var(--color-coach)' : 'var(--color-primary)';
  const accentBg = isCoach ? 'var(--color-coach-light)' : 'var(--color-primary-light)';
  const profileHref = isCoach ? '/coach/profile' : '/athlete/profile';

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      router.replace('/');
    }
  };

  return (
    <>
      <style jsx global>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Minimal Header - just logo + hamburger */}
      <header
        className="md:hidden fixed top-0 inset-x-0 h-12 z-30 flex items-center justify-between px-3"
        style={{
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--color-gray-100)',
        }}
      >
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-bold"
          style={{ backgroundColor: accent }}
        >
          CP
        </div>

        <button
          onClick={() => setOpen(true)}
          className="w-9 h-9 flex items-center justify-center rounded-lg active:scale-95 transition-transform"
          style={{ color: 'var(--color-gray-600)' }}
        >
          <IconMenu className="w-5 h-5" />
        </button>
      </header>

      {/* Overlay */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40"
          style={{ animation: 'fadeIn 0.2s ease-out' }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={`md:hidden fixed inset-y-0 right-0 z-50 w-64 flex flex-col bg-white transition-transform duration-250 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ boxShadow: open ? '-4px 0 24px rgba(0,0,0,0.1)' : 'none' }}
      >
        {/* Drawer Header */}
        <div className="h-12 flex items-center justify-between px-3 border-b border-gray-100">
          <span className="text-xs font-semibold" style={{ color: accent }}>
            {isCoach ? 'Coach' : 'Athlete'}
          </span>
          <button
            onClick={() => setOpen(false)}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-50"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Link */}
        <Link
          href={profileHref}
          className="flex items-center gap-3 p-3 border-b border-gray-50"
          style={{
            backgroundColor: isActivePath(pathname, profileHref) ? accentBg : 'transparent',
            animation: open ? 'slideUp 0.25s ease-out 0.05s backwards' : 'none',
          }}
        >
          {user.photoURL ? (
            <img src={user.photoURL} alt="" className="w-9 h-9 rounded-full object-cover" />
          ) : (
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold"
              style={{ backgroundColor: accent }}
            >
              {user.displayName?.charAt(0).toUpperCase() || '?'}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate" style={{ color: 'var(--color-gray-800)' }}>
              {user.displayName}
            </p>
            <p className="text-[10px] truncate" style={{ color: 'var(--color-gray-400)' }}>
              View profile
            </p>
          </div>
        </Link>

        {/* Nav Items */}
        <nav className="flex-1 py-2 overflow-y-auto">
          {navItems.map((item, i) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg transition-colors"
                style={{
                  backgroundColor: active ? accentBg : 'transparent',
                  color: active ? accent : 'var(--color-gray-600)',
                  animation: open ? `slideUp 0.25s ease-out ${0.05 + i * 0.03}s backwards` : 'none',
                }}
              >
                <item.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{item.label}</span>
                {active && (
                  <span
                    className="ml-auto w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-2 border-t border-gray-100">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
            style={{ color: 'var(--color-danger)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-danger-light)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            {loggingOut ? (
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full" style={{ animation: 'spin 0.7s linear infinite' }} />
            ) : (
              <IconLogout className="w-4 h-4" />
            )}
            {loggingOut ? 'Signing out…' : 'Logout'}
          </button>
        </div>
      </div>
    </>
  );
}