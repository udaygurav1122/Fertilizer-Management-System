export interface Shop {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  gst_number: string;
  logo?: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  shop: Shop;
  token: string;
}

export interface Product {
  id: number;
  name: string;
  code: string;
  category: string;
  fertilizer_type: string;
  brand: string;
  grade: string;
  unit: string;
  purchase_price: number;
  selling_price: number;
  gst_rate: number;
  min_stock_level: number;
  batch_number: string;
  mfg_date: string;
  exp_date: string;
  status: 'active' | 'inactive';
  stock?: number;
}

export interface Supplier {
  id: number;
  name: string;
  contact_person: string;
  mobile: string;
  email: string;
  address: string;
  gst_number: string;
  supplier_type: string;
  status: 'active' | 'inactive';
  total_purchases: number;
  total_paid: number;
  outstanding: number;
}

export interface Purchase {
  id: number;
  purchase_number: string;
  supplier: Supplier;
  purchase_date: string;
  items: PurchaseItem[];
  total_amount: number;
  paid_amount: number;
  outstanding_amount: number;
  payment_status: 'paid' | 'partial' | 'pending';
}

export interface PurchaseItem {
  product: Product;
  batch_number: string;
  quantity: number;
  purchase_price: number;
  discount: number;
  gst: number;
  total: number;
}

export interface Customer {
  id: number;
  customer_id: string;
  name: string;
  mobile: string;
  email: string;
  address: string;
  village: string;
  taluk: string;
  district: string;
  customer_type: string;
  credit_limit: number;
  status: 'active' | 'inactive';
  total_purchases: number;
  total_paid: number;
  outstanding: number;
  overdue: number;
}

export interface Sale {
  id: number;
  invoice_number: string;
  invoice_date: string;
  customer: Customer;
  items: SaleItem[];
  total_amount: number;
  paid_amount: number;
  outstanding_amount: number;
  payment_status: 'paid' | 'partial' | 'pending';
  payment_method?: string;
}

export interface SaleItem {
  product: Product;
  quantity: number;
  rate: number;
  discount: number;
  gst: number;
  total: number;
}

export interface Payment {
  id: number;
  payment_id: string;
  customer: Customer;
  invoice?: Sale;
  payment_date: string;
  amount: number;
  payment_method: string;
  transaction_ref: string;
  notes: string;
}

export interface Transaction {
  id: number;
  date: string;
  type: 'sale' | 'purchase' | 'payment_received' | 'payment_made' | 'credit' | 'refund' | 'adjustment';
  description: string;
  amount: number;
  balance: number;
  reference: string;
  customer?: Customer;
  supplier?: Supplier;
}

export interface Expense {
  id: number;
  expense_number: string;
  category: string;
  amount: number;
  date: string;
  payment_method: string;
  description: string;
}

export interface InventoryItem {
  product: Product;
  available_stock: number;
  min_stock: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
  last_updated: string;
}

export interface Message {
  id: number;
  customer: Customer;
  email: string;
  message_type: string;
  subject: string;
  related_invoice?: string;
  amount?: number;
  sent_date: string;
  status: 'sent' | 'pending' | 'failed';
}

export interface DashboardStats {
  today_sales: number;
  week_sales: number;
  month_sales: number;
  total_sales: number;
  today_purchases: number;
  month_purchases: number;
  total_customers: number;
  new_customers: number;
  total_collected: number;
  total_outstanding: number;
  today_collection: number;
  overdue_amount: number;
  total_products: number;
  total_stock: number;
  low_stock_count: number;
  expiring_count: number;
}

export type PaymentStatus = 'paid' | 'partial' | 'pending' | 'overdue';
export type ColorVariant = 'emerald' | 'blue' | 'amber' | 'red' | 'purple' | 'orange';
