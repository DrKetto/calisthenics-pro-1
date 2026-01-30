'use client';

import React, { useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useUIStore } from '@/lib/firebase/management/ui-store';
import { cn } from '@/lib/utils';
import { 
  IconHome, IconDumbbell, IconClipboard, IconUsers, 
  IconCalendar, IconPlay, IconHistory, IconLogout, 
  IconChevronLeft, IconChevronRight 
} from '../icons';

// --- Types & Config ---

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
};

const NAV_CONFIG = {
  coach: [
    { href: '/coach/dashboard', label: 'Dashboard', icon: IconHome },
    { href: '/coach/exercises', label: 'Exercises', icon: IconDumbbell },
    { href: '/coach/workouts', label: 'Workouts', icon: IconClipboard },
    { href: '/coach/athletes', label: 'Athletes', icon: IconUsers },
    { href: '/coach/assignments', label: 'Assignments', icon: IconCalendar },
  ],
  athlete: [
    { href: '/athlete/dashboard', label: 'Dashboard', icon: IconHome },
    { href: '/athlete/today', label: "Today's Workout", icon: IconPlay },
    { href: '/athlete/history', label: 'History', icon: IconHistory },
    { href: '/athlete/coaches', label: 'My Coaches', icon: IconUsers },
  ],
};

// --- Sub-components ---

const NavLink = React.memo(({ item, active, collapsed, theme, index }: any) => {
  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : ''} // Simple native tooltip for a11y
      className={cn(
        "group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 outline-none focus-visible:ring-2",
        collapsed ? "justify-center" : "justify-start",
        active ? theme.bgActive : "hover:bg-gray-50",
        active ? theme.textActive : "text-gray-500 hover:text-gray-800"
      )}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* Active Indicator */}
      <div className={cn(
        "absolute left-0 w-1 rounded-r-full transition-all duration-300",
        active ? "h-3/5 opacity-100" : "h-0 opacity-0",
        theme.indicator
      )} />

      <div className="relative transition-transform duration-200 group-hover:scale-110">
        <item.icon className="w-5 h-5 flex-shrink-0" />
        {item.badge > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {item.badge > 9 ? '9+' : item.badge}
          </span>
        )}
      </div>

      {!collapsed && (
        <span className="font-medium text-sm truncate group-hover:translate-x-0.5 transition-transform">
          {item.label}
        </span>
      )}
    </Link>
  );
});

NavLink.displayName = 'NavLink';

// --- Main Sidebar Component ---

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, isCoach } = useAuth();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  // Keyboard Shortcut: Cmd+B to toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar]);

  // Smarter Theme Management
  const theme = useMemo(() => ({
    accent: isCoach ? 'text-blue-600' : 'text-emerald-600',
    bgActive: isCoach ? 'bg-blue-50' : 'bg-emerald-50',
    textActive: isCoach ? 'text-blue-700' : 'text-emerald-700',
    indicator: isCoach ? 'bg-blue-600' : 'bg-emerald-600',
    gradient: isCoach ? 'from-blue-600 to-blue-400' : 'from-emerald-600 to-emerald-400',
  }), [isCoach]);

  const navItems = isCoach ? NAV_CONFIG.coach : NAV_CONFIG.athlete;

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    await logout();
    router.replace('/');
  }, [logout, router, isLoggingOut]);

  if (!user) return null;

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col fixed left-0 top-0 h-full z-40 transition-all duration-300 ease-in-out border-r border-gray-100 bg-white/95 backdrop-blur-sm",
        sidebarOpen ? "w-[260px]" : "w-[80px]"
      )}
      aria-expanded={sidebarOpen}
    >
      {/* Header / Logo */}
      <div className="h-16 flex items-center px-4 mb-2">
        <Link href={isCoach ? '/coach/dashboard' : '/athlete/dashboard'} className="flex items-center gap-3 overflow-hidden">
          <div className={cn(
            "flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-black/5 bg-gradient-to-br",
            theme.gradient
          )}>
            CP
          </div>
          {sidebarOpen && (
            <div className="flex flex-col animate-in fade-in slide-in-from-left-2 duration-300">
              <span className="font-bold text-gray-900 leading-none">Calisthenics</span>
              <span className={cn("text-[10px] font-black uppercase tracking-widest", theme.accent)}>PRO</span>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto scrollbar-hide">
        {sidebarOpen && (
          <p className="px-3 text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2">Menu</p>
        )}
        {navItems.map((item, idx) => (
          <NavLink
            key={item.href}
            item={item}
            index={idx}
            active={pathname.startsWith(item.href)}
            collapsed={!sidebarOpen}
            theme={theme}
          />
        ))}
      </nav>

      {/* Footer Profile */}
      <div className="p-3 border-t border-gray-50 space-y-2">
        <button
          onClick={() => router.push(isCoach ? '/coach/profile' : '/athlete/profile')}
          className={cn(
            "w-full flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors group",
            !sidebarOpen && "justify-center"
          )}
        >
          <div className="relative">
            {user.photoURL ? (
              <img src={user.photoURL} alt="" className="w-9 h-9 rounded-lg object-cover ring-2 ring-gray-100" />
            ) : (
              <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold", theme.gradient)}>
                {user.displayName?.[0]}
              </div>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
          </div>
          {sidebarOpen && (
            <div className="flex-1 text-left min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate leading-none mb-1">{user.displayName}</p>
              <p className="text-xs text-gray-400 truncate">View Settings</p>
            </div>
          )}
        </button>

        <button
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all",
            !sidebarOpen && "justify-center"
          )}
        >
          {isLoggingOut ? (
            <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <IconLogout className="w-5 h-5" />
          )}
          {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-10 w-6 h-6 bg-white border border-gray-100 rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-all z-50 text-gray-400 hover:text-gray-600"
      >
        {sidebarOpen ? <IconChevronLeft className="w-3.5 h-3.5" /> : <IconChevronRight className="w-3.5 h-3.5" />}
      </button>
    </aside>
  );
}