import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconBell,
  IconBox,
  IconBuildingStore,
  IconCategory,
  IconChartBar,
  IconChartLine,
  IconClipboardList,
  IconFileInvoice,
  IconLayoutDashboard,
  IconLock,
  IconPackage,
  IconReceipt,
  IconReportAnalytics,
  IconSettings,
  IconShoppingCart,
  IconTruck,
  IconUsers,
  IconUserShield,
  IconWallet,
} from '@tabler/icons-react'

export function NavIcon({ name, size = 18 }: { name: string; size?: number }) {
  switch (name) {
    case 'dashboard':
      return <IconLayoutDashboard size={size} />
    case 'pos':
      return <IconShoppingCart size={size} />
    case 'catalog':
      return <IconCategory size={size} />
    case 'inventory':
      return <IconPackage size={size} />
    case 'stock-in':
      return <IconArrowDownLeft size={size} />
    case 'stock-out':
      return <IconArrowUpRight size={size} />
    case 'stock-report':
      return <IconReportAnalytics size={size} />
    case 'invoices':
      return <IconFileInvoice size={size} />
    case 'expenses':
      return <IconWallet size={size} />
    case 'finance':
      return <IconChartLine size={size} />
    case 'customers':
      return <IconUsers size={size} />
    case 'sales':
      return <IconClipboardList size={size} />
    case 'suppliers':
      return <IconTruck size={size} />
    case 'reports':
      return <IconChartBar size={size} />
    case 'staff':
      return <IconUserShield size={size} />
    case 'notifications':
      return <IconBell size={size} />
    case 'settings':
      return <IconSettings size={size} />
    case 'auth':
      return <IconLock size={size} />
    case 'store':
      return <IconBuildingStore size={size} />
    case 'receipt':
      return <IconReceipt size={size} />
    default:
      return <IconBox size={size} />
  }
}
