import { Navigate, useRoutes } from 'react-router-dom'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { AuthLayout } from '@/layouts/AuthLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { CategoriesPage } from '@/pages/categories/CategoriesPage'
import { CustomersPage } from '@/pages/customers/CustomersPage'
import { DashboardPage } from '@/pages/dashboard/DashboardPage'
import { NotFoundPage } from '@/pages/errors/NotFoundPage'
import { ServerErrorPage } from '@/pages/errors/ServerErrorPage'
import { ExpensesPage } from '@/pages/expenses/ExpensesPage'
import { FinancePage } from '@/pages/finance/FinancePage'
import { AddSalePage } from '@/pages/pos/AddSalePage'
import { ProductsPage } from '@/pages/products/ProductsPage'
import { ReportsPage } from '@/pages/reports/ReportsPage'
import { SettingsPage } from '@/pages/settings/SettingsPage'
import { SalesReportPage } from '@/pages/stock/SalesReportPage'
import { StockInPage } from '@/pages/stock/StockInPage'
import { StockInReportPage } from '@/pages/stock/StockInReportPage'
import { SuppliersPage } from '@/pages/suppliers/SuppliersPage'
import { useAuthStore } from '@/store/useAuthStore'

function PublicOnly({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token)
  const hydrated = useAuthStore((s) => s.hydrated)
  if (!hydrated) return null
  if (token) return <Navigate to="/" replace />
  return children
}

export function AppRoutes() {
  return useRoutes([
    {
      element: <ProtectedRoute />,
      children: [
        {
          element: <MainLayout />,
          children: [
            { path: '/', element: <DashboardPage /> },
            { path: '/add-sale', element: <AddSalePage /> },
            { path: '/pos', element: <Navigate to="/add-sale" replace /> },
            { path: '/products', element: <ProductsPage /> },
            { path: '/categories', element: <CategoriesPage /> },
            { path: '/stock-in', element: <StockInPage /> },
            { path: '/stock-in-report', element: <StockInReportPage /> },
            { path: '/sales-report', element: <SalesReportPage /> },
            {
              path: '/stock-out',
              element: <Navigate to="/sales-report" replace />,
            },
            {
              path: '/stock-report',
              element: <Navigate to="/stock-in" replace />,
            },
            { path: '/inventory', element: <Navigate to="/stock-in" replace /> },
            { path: '/expenses', element: <ExpensesPage /> },
            { path: '/finance', element: <FinancePage /> },
            { path: '/suppliers', element: <SuppliersPage /> },
            { path: '/customers', element: <CustomersPage /> },
            {
              path: '/sales',
              element: <Navigate to="/sales-report" replace />,
            },
            { path: '/invoices', element: <Navigate to="/reports" replace /> },
            { path: '/reports', element: <ReportsPage /> },
            { path: '/settings', element: <SettingsPage /> },
          ],
        },
      ],
    },
    {
      element: <AuthLayout />,
      children: [
        {
          path: '/login',
          element: (
            <PublicOnly>
              <LoginPage />
            </PublicOnly>
          ),
        },
        { path: '/register', element: <Navigate to="/login" replace /> },
        {
          path: '/forgot-password',
          element: <ForgotPasswordPage />,
        },
      ],
    },
    { path: '/500', element: <ServerErrorPage /> },
    { path: '/404', element: <NotFoundPage /> },
    { path: '*', element: <Navigate to="/404" replace /> },
  ])
}
