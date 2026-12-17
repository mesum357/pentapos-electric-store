import type { NavItem } from '@/types'

export const mainNav: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: 'dashboard' },
  {
    label: 'Sale',
    icon: 'pos',
    children: [
      { label: 'Add Sale', path: '/add-sale' },
      { label: 'Sales Report', path: '/sales-report' },
    ],
  },
  {
    label: 'Catalog',
    icon: 'catalog',
    children: [
      { label: 'Products', path: '/products' },
      { label: 'Categories', path: '/categories' },
    ],
  },
  {
    label: 'Stock',
    icon: 'inventory',
    children: [
      { label: 'Stock In', path: '/stock-in' },
      { label: 'Stock In Report', path: '/stock-in-report' },
    ],
  },
  { label: 'Expenses', path: '/expenses', icon: 'expenses' },
  { label: 'Finance', path: '/finance', icon: 'finance' },
  { label: 'Suppliers', path: '/suppliers', icon: 'suppliers' },
  { label: 'Customers', path: '/customers', icon: 'customers' },
  { label: 'Reports', path: '/reports', icon: 'reports' },
  { label: 'Settings', path: '/settings', icon: 'settings' },
]
