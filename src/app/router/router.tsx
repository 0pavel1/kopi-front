import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  redirect,
  useNavigate,
} from '@tanstack/react-router';
import type { QueryClient } from '@tanstack/react-query';
import { getReferenceToday } from '@/shared/lib';
import { useSessionStore } from '@/shared/model';
import { AuthPage } from '@/pages/auth';
import { CalendarPage } from '@/pages/calendar';
import { CardsPage } from '@/pages/cards';
import { OverviewPage } from '@/pages/overview';
import { ProfilePage } from '@/pages/profile';
import { queryClient } from '../providers/queryClient';
import { ProtectedAppLayout, RootShell } from './layouts';

interface RouterContext {
  queryClient: QueryClient;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootShell,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    const loggedIn = useSessionStore.getState().isAuthenticated;
    throw redirect({ to: loggedIn ? '/overview' : '/auth' });
  },
});

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth',
  beforeLoad: () => {
    if (useSessionStore.getState().isAuthenticated) {
      throw redirect({ to: '/overview' });
    }
  },
  component: AuthPage,
});

const appLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'app-layout',
  beforeLoad: () => {
    if (!useSessionStore.getState().isAuthenticated) {
      throw redirect({ to: '/auth' });
    }
  },
  component: ProtectedAppLayout,
});

const overviewRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/overview',
  component: OverviewPage,
});

interface CalendarSearch {
  year?: number;
  month?: number;
  day?: number | null;
}

function CalendarRouteView() {
  const search = calendarRoute.useSearch();
  const navigate = useNavigate({ from: calendarRoute.fullPath });
  const today = getReferenceToday();

  const year = search.year ?? today.getFullYear();
  const month = search.month ?? today.getMonth() + 1;
  const day = search.day ?? null;

  return (
    <CalendarPage
      year={year}
      month={month}
      day={day}
      onChangeMonth={(nextYear, nextMonth) =>
        navigate({ search: { year: nextYear, month: nextMonth, day: null } })
      }
      onSelectDay={(nextDay) => navigate({ search: (prev) => ({ ...prev, day: nextDay }) })}
    />
  );
}

const calendarRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/calendar',
  validateSearch: (search: Record<string, unknown>): CalendarSearch => {
    const today = getReferenceToday();
    const rawYear = Number(search.year);
    const rawMonth = Number(search.month);
    const rawDay = search.day === null || search.day === undefined ? null : Number(search.day);

    return {
      year: Number.isFinite(rawYear) && rawYear > 2000 ? rawYear : today.getFullYear(),
      month:
        Number.isFinite(rawMonth) && rawMonth >= 1 && rawMonth <= 12
          ? rawMonth
          : today.getMonth() + 1,
      day: rawDay !== null && Number.isFinite(rawDay) && rawDay >= 1 && rawDay <= 31 ? rawDay : null,
    };
  },
  component: CalendarRouteView,
});

const cardsRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/cards',
  component: CardsPage,
});

const profileRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/profile',
  component: ProfilePage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  authRoute,
  appLayoutRoute.addChildren([overviewRoute, calendarRoute, cardsRoute, profileRoute]),
]);

const routerBasepath = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export const router = createRouter({
  routeTree,
  basepath: routerBasepath,
  context: { queryClient },
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
