'use client';

import { useAuth } from '@/hooks/useAuth';
import { useUIStore } from '@/lib/firebase/management/ui-store';
import { Sidebar } from './navigation/Sidebar';
import { MobileNav } from './navigation/MobileNav';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { sidebarOpen } = useUIStore();

  if (!user) return null;

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-gray-50)' }}>
      {/* Desktop Sidebar - hidden on mobile */}
      <Sidebar />

      {/* Mobile Navigation - hidden on desktop */}
      <MobileNav />

      {/* Main Content Area */}
      <main
        className="min-h-screen transition-all duration-300 ease-out"
        style={{
          marginLeft: 0,
          paddingTop: 0,
        }}
      >
        <style jsx>{`
          /* Mobile: account for fixed header */
          @media (max-width: 767px) {
            main {
              margin-left: 0 !important;
              padding-top: 3.5rem !important; /* 56px mobile header */
            }
          }

          /* Desktop: account for sidebar */
          @media (min-width: 768px) {
            main {
              margin-left: ${sidebarOpen ? 'var(--sidebar-width)' : 'var(--sidebar-collapsed-width)'} !important;
              padding-top: 0 !important;
            }
          }
        `}</style>

        <div className="p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}