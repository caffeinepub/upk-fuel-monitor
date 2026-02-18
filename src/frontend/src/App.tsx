import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import LoginScreen from './components/auth/LoginScreen';
import AuthGate from './components/auth/AuthGate';
import AppShell from './components/layout/AppShell';
import DashboardPage from './pages/DashboardPage';
import ChartsPage from './pages/ChartsPage';
import RecordsTablePage from './pages/RecordsTablePage';
import DailyFuelFormPage from './pages/DailyFuelFormPage';
import PTTReportPage from './pages/PTTReportPage';
import TankCapacityPage from './pages/TankCapacityPage';
import SitesPage from './pages/SitesPage';

const rootRoute = createRootRoute({
  component: AppShell,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DashboardPage,
});

const chartsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/charts',
  component: ChartsPage,
});

const recordsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/records',
  component: RecordsTablePage,
});

const inputRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/input',
  component: DailyFuelFormPage,
});

const pttRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/ptt',
  component: PTTReportPage,
});

const capacityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/capacity',
  component: TankCapacityPage,
});

const sitesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sites',
  component: SitesPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  chartsRoute,
  recordsRoute,
  inputRoute,
  pttRoute,
  capacityRoute,
  sitesRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="text-muted-foreground">Memuat...</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return <LoginScreen />;
  }

  return (
    <AuthGate>
      <RouterProvider router={router} />
    </AuthGate>
  );
}
