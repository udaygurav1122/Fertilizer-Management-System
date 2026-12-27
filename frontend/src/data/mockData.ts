import type { Customer, Product, Supplier, Sale, Payment, Transaction, Expense, InventoryItem, Message, DashboardStats } from '../types';

export const mockShop = {
  id: 1,
  name: 'FertilizerPro Agro Center',
  address: '',
  phone: '',
  email: '',
  gst_number: '',
};

export const mockDashboardStats: DashboardStats = {
  today_sales: 0,
  week_sales: 0,
  month_sales: 0,
  total_sales: 0,
  today_purchases: 0,
  month_purchases: 0,
  total_customers: 0,
  new_customers: 0,
  total_collected: 0,
  total_outstanding: 0,
  today_collection: 0,
  overdue_amount: 0,
  total_products: 0,
  total_stock: 0,
  low_stock_count: 0,
  expiring_count: 0,
};

export const mockCustomers: Customer[] = [];
export const mockProducts: Product[] = [];
export const mockSuppliers: Supplier[] = [];
export const mockSales: Sale[] = [];
export const mockPayments: Payment[] = [];
export const mockTransactions: Transaction[] = [];
export const mockInventory: InventoryItem[] = [];
export const mockExpenses: Expense[] = [];
export const mockMessages: Message[] = [];
export const mockPurchases: Array<{
  id: number;
  purchase_number: string;
  supplier: Supplier;
  purchase_date: string;
  product: string;
  qty: string;
  total_amount: number;
  paid_amount: number;
  outstanding: number;
  status: string;
}> = [];

export const formatCurrency = (amount: number) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export const formatDate = (dateStr: string) => {
  if (!dateStr) return '—';
  // Handle DD-MM-YYYY from Django backend
  const ddmmyyyy = /^(\d{2})-(\d{2})-(\d{4})$/.exec(dateStr.trim());
  const parsed = ddmmyyyy
    ? new Date(`${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`)
    : new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const getInitials = (name: string) =>
  (name || 'U')
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

export const avatarColors = ['avatar-emerald', 'avatar-blue', 'avatar-amber', 'avatar-purple', 'avatar-orange'];
export const getAvatarColor = (id: number) => avatarColors[Math.abs(id || 0) % avatarColors.length];
