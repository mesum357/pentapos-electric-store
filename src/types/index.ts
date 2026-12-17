export type AccentColor = 'blue' | 'orange' | 'purple' | 'teal' | 'green' | 'danger'

export interface Product {
  id: string
  name: string
  sku: string
  brand: string
  category: string
  price: number
  cost: number
  stock: number
  status: 'active' | 'inactive' | 'out_of_stock'
  image: string
  unit: string
  /** Optional product barcode / QR payload */
  barcode?: string
}

export interface Category {
  id: string
  name: string
  description: string
  productCount: number
  image: string
  color: AccentColor
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address: string
  city: string
  orders: number
  spent: number
  balance: number
  status: 'active' | 'inactive'
  avatar: string
  joined: string
}

export interface OrderItem {
  productId: string
  name: string
  qty: number
  price: number
}

export interface Order {
  id: string
  customer: string
  customerAvatar: string
  date: string
  time: string
  /** ISO date yyyy-mm-dd for filtering */
  isoDate: string
  items: OrderItem[]
  total: number
  paidAmount: number
  remaining: number
  status: 'pending' | 'completed' | 'cancelled' | 'refunded'
  payment: 'cash' | 'card' | 'split'
  category?: string
}

export interface Supplier {
  id: string
  name: string
  contact: string
  address: string
}

export interface StaffMember {
  id: string
  name: string
  role: 'Cashier' | 'Manager' | 'Stock Keeper' | 'Admin'
  email: string
  phone: string
  status: 'active' | 'on_leave' | 'inactive'
  avatar: string
  joined: string
  shift: string
}

export interface CartItem {
  product: Product
  qty: number
  discount: number
}

export interface StatMetric {
  label: string
  value: string
  change: number
  accent: AccentColor
  sparkline: number[]
}

export interface NavItem {
  label: string
  path?: string
  icon: string
  children?: { label: string; path: string }[]
}

export interface StockMovement {
  id: string
  type: 'in' | 'out'
  productId: string
  productName: string
  sku: string
  qty: number
  unit: string
  reference: string
  supplier?: string
  reason: string
  date: string
  time: string
  handledBy: string
  buyingPrice?: number
  sellingPrice?: number
}

export interface StockInLine {
  productId: string
  productName: string
  sku: string
  category: string
  qty: number
  unit: string
  buyingPrice: number
  sellingPrice: number
  /** Optional barcode for this stocked item */
  barcode?: string
}

export interface StockInReceipt {
  id: string
  supplier: string
  date: string
  time: string
  isoDate: string
  items: StockInLine[]
  totalCost: number
  paidAmount: number
  remaining: number
  handledBy: string
}

export interface Expense {
  id: string
  title: string
  category: 'Rent' | 'Utilities' | 'Transport' | 'Salaries' | 'Maintenance' | 'Misc'
  amount: number
  date: string
  vendor: string
  payment: 'cash' | 'card' | 'bank'
  notes: string
  status: 'paid' | 'pending'
}

export interface Invoice {
  id: string
  customer: string
  date: string
  dueDate: string
  items: number
  subtotal: number
  tax: number
  total: number
  status: 'paid' | 'unpaid' | 'partial' | 'overdue'
  payment?: 'cash' | 'card' | 'bank'
}
