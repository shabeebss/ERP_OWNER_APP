import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import { AppShell } from '@/app/layouts/AppShell';
import { AuthLayout } from '@/app/layouts/AuthLayout';
import { RouteFallback } from '@/components/ui/Skeleton';
import { LoginPage } from '@/features/auth/LoginPage';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { env } from '@/lib/env';

const DashboardPage = lazy(() =>
  import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const SalesPage = lazy(() =>
  import('@/features/sales/SalesPage').then((m) => ({ default: m.SalesPage }))
);
const FinancePage = lazy(() =>
  import('@/features/finance/FinancePage').then((m) => ({ default: m.FinancePage }))
);
const StockPage = lazy(() =>
  import('@/features/stock/StockPage').then((m) => ({ default: m.StockPage }))
);
const MorePage = lazy(() =>
  import('@/features/more/MorePage').then((m) => ({ default: m.MorePage }))
);
const RoyaltiesPage = lazy(() =>
  import('@/features/royalties/RoyaltiesPage').then((m) => ({ default: m.RoyaltiesPage }))
);
const LogisticsPage = lazy(() =>
  import('@/features/logistics/LogisticsPage').then((m) => ({ default: m.LogisticsPage }))
);
const StaffPage = lazy(() =>
  import('@/features/staff/StaffPage').then((m) => ({ default: m.StaffPage }))
);
const TaxPage = lazy(() =>
  import('@/features/tax/TaxPage').then((m) => ({ default: m.TaxPage }))
);
const SettingsPage = lazy(() =>
  import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const ApiInspectorPage = lazy(() =>
  import('@/features/dev/ApiInspectorPage').then((m) => ({ default: m.ApiInspectorPage }))
);

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>;
}

const protectedChildren: RouteObject[] = [
  { index: true, element: withSuspense(<DashboardPage />) },
  { path: 'sales', element: withSuspense(<SalesPage />) },
  { path: 'finance', element: withSuspense(<FinancePage />) },
  { path: 'stock', element: withSuspense(<StockPage />) },
  { path: 'more', element: withSuspense(<MorePage />) },
  { path: 'more/royalties', element: withSuspense(<RoyaltiesPage />) },
  { path: 'more/logistics', element: withSuspense(<LogisticsPage />) },
  { path: 'more/staff', element: withSuspense(<StaffPage />) },
  { path: 'more/tax', element: withSuspense(<TaxPage />) },
  { path: 'more/settings', element: withSuspense(<SettingsPage />) },
];

if (env.isDev) {
  protectedChildren.push({ path: 'dev/inspector', element: withSuspense(<ApiInspectorPage />) });
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <AuthLayout />,
    children: [{ index: true, element: <LoginPage /> }],
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    children: protectedChildren,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
