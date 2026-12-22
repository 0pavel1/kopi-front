import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from '@tanstack/react-router';
import { motion } from 'motion/react';
import { useSessionStore, type NavTabPath } from '@/shared/model';
import { AddCardSheet } from '@/widgets/add-card-sheet';
import { AddSubscriptionSheet } from '@/widgets/add-subscription-sheet';
import { AppHeader } from '@/widgets/app-header';
import { BottomNav } from '@/widgets/bottom-nav';
import { DesktopSidebar } from '@/widgets/desktop-sidebar';
import { SubscriptionDetailSheet } from '@/widgets/subscription-detail-sheet';

export function RootShell() {
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated && location.pathname !== '/auth') {
      navigate({ to: '/auth', replace: true });
    } else if (isAuthenticated && location.pathname === '/auth') {
      navigate({ to: '/overview', replace: true });
    }
  }, [isAuthenticated, location.pathname, navigate]);

  return <Outlet />;
}

export function ProtectedAppLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleTabNavigate = (to: NavTabPath) => {
    navigate({ to });
  };

  return (
    <div className="desktop-layout">
      <DesktopSidebar currentPath={location.pathname} onNavigate={handleTabNavigate} />
      <div className="main-shell-stage">
        <AppHeader onProfileClick={() => navigate({ to: '/profile' })} />
        <main className="main-content">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
      <BottomNav currentPath={location.pathname} onNavigate={handleTabNavigate} />

      <SubscriptionDetailSheet />
      <AddSubscriptionSheet />
      <AddCardSheet />
    </div>
  );
}
