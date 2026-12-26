import type { Customer, Product, Supplier, Sale, Payment, Transaction, Expense, InventoryItem, Message, DashboardStats } from '../types';

export const mockShop = {
  id: 1,
  name: 'Sri Lakshmi Fertilizers',
  address: '12, Market Road, Coimbatore - 641001',
  phone: '0422-2345678',
  email: 'srilakshmi@fertpro.com',
  gst_number: '33AABCS1234D1Z5',
};

export const mockDashboardStats: DashboardStats = {
  today_sales: 45500,
  week_sales: 285000,
  month_sales: 950000,
  total_sales: 5000000,
  today_purchases: 120000,
  month_purchases: 1200000,
  total_customers: 350,
  new_customers: 3,
  total_collected: 4250000,
  total_outstanding: 750000,
  today_collection: 35000,
  overdue_amount: 320000,
  total_products: 52,
  total_stock: 8240,
  low_stock_count: 8,
  expiring_count: 3,
};

export const mockCustomers: Customer[] = [
  { id: 1, customer_id: 'CUST-001', name: 'Ravi Kumar', mobile: '9876543210', email: 'ravi@email.com', address: 'Main Road, Sulur', village: 'Sulur', taluk: 'Coimbatore', district: 'Coimbatore', customer_type: 'Regular', credit_limit: 200000, status: 'active', total_purchases: 150000, total_paid: 110000, outstanding: 40000, overdue: 20000 },
  { id: 2, customer_id: 'CUST-002', name: 'Suresh Murugan', mobile: '9876543211', email: 'suresh@email.com', address: 'Anna Nagar, Pollachi', village: 'Pollachi', taluk: 'Pollachi', district: 'Coimbatore', customer_type: 'Premium', credit_limit: 500000, status: 'active', total_purchases: 80000, total_paid: 80000, outstanding: 0, overdue: 0 },
  { id: 3, customer_id: 'CUST-003', name: 'Mahesh Patel', mobile: '9876543212', email: 'mahesh@email.com', address: 'Gandhi Street, Mettupalayam', village: 'Mettupalayam', taluk: 'Mettupalayam', district: 'Nilgiris', customer_type: 'Regular', credit_limit: 300000, status: 'active', total_purchases: 200000, total_paid: 125000, outstanding: 75000, overdue: 35000 },
  { id: 4, customer_id: 'CUST-004', name: 'Anitha Devi', mobile: '9876543213', email: 'anitha@email.com', address: 'Temple Street, Tirupur', village: 'Tirupur', taluk: 'Tirupur', district: 'Tirupur', customer_type: 'Wholesale', credit_limit: 1000000, status: 'active', total_purchases: 450000, total_paid: 380000, outstanding: 70000, overdue: 0 },
  { id: 5, customer_id: 'CUST-005', name: 'Vijay Selvaraj', mobile: '9876543214', email: 'vijay@email.com', address: 'New Colony, Erode', village: 'Erode', taluk: 'Erode', district: 'Erode', customer_type: 'Regular', credit_limit: 150000, status: 'active', total_purchases: 65000, total_paid: 65000, outstanding: 0, overdue: 0 },
  { id: 6, customer_id: 'CUST-006', name: 'Priya Krishnan', mobile: '9876543215', email: 'priya@email.com', address: 'Raja Street, Salem', village: 'Salem', taluk: 'Salem', district: 'Salem', customer_type: 'Regular', credit_limit: 200000, status: 'active', total_purchases: 120000, total_paid: 80000, outstanding: 40000, overdue: 40000 },
  { id: 7, customer_id: 'CUST-007', name: 'Karthik Sundaram', mobile: '9876543216', email: 'karthik@email.com', address: 'Market Road, Namakkal', village: 'Namakkal', taluk: 'Namakkal', district: 'Namakkal', customer_type: 'Regular', credit_limit: 250000, status: 'active', total_purchases: 90000, total_paid: 65000, outstanding: 25000, overdue: 0 },
];

export const mockProducts: Product[] = [
  { id: 1, name: 'DAP (Di-Ammonium Phosphate)', code: 'DAP-50', category: 'Phosphatic', fertilizer_type: 'DAP', brand: 'IFFCO', grade: 'Standard', unit: 'Bag (50kg)', purchase_price: 1300, selling_price: 1450, gst_rate: 5, min_stock_level: 50, batch_number: 'B2024-01', mfg_date: '2024-01-01', exp_date: '2026-12-31', status: 'active', stock: 150 },
  { id: 2, name: 'Urea (46% N)', code: 'UREA-45', category: 'Nitrogenous', fertilizer_type: 'Urea', brand: 'NFL', grade: 'Prilled', unit: 'Bag (45kg)', purchase_price: 580, selling_price: 670, gst_rate: 5, min_stock_level: 80, batch_number: 'B2024-02', mfg_date: '2024-02-01', exp_date: '2026-12-31', status: 'active', stock: 220 },
  { id: 3, name: 'MOP (Muriate of Potash)', code: 'MOP-50', category: 'Potassic', fertilizer_type: 'MOP', brand: 'IPL', grade: 'Standard', unit: 'Bag (50kg)', purchase_price: 1150, selling_price: 1300, gst_rate: 5, min_stock_level: 40, batch_number: 'B2024-03', mfg_date: '2024-01-15', exp_date: '2026-12-31', status: 'active', stock: 32 },
  { id: 4, name: 'NPK 10:26:26', code: 'NPK-1026', category: 'Complex', fertilizer_type: 'NPK', brand: 'IFFCO', grade: 'Grade A', unit: 'Bag (50kg)', purchase_price: 1480, selling_price: 1650, gst_rate: 5, min_stock_level: 30, batch_number: 'B2024-04', mfg_date: '2024-03-01', exp_date: '2027-02-28', status: 'active', stock: 85 },
  { id: 5, name: 'NPK 20:20:20', code: 'NPK-2020', category: 'Complex', fertilizer_type: 'NPK', brand: 'Coromandel', grade: 'Grade A', unit: 'Bag (50kg)', purchase_price: 1520, selling_price: 1700, gst_rate: 5, min_stock_level: 25, batch_number: 'B2024-05', mfg_date: '2024-02-15', exp_date: '2027-01-31', status: 'active', stock: 60 },
  { id: 6, name: 'SSP (Single Super Phosphate)', code: 'SSP-50', category: 'Phosphatic', fertilizer_type: 'SSP', brand: 'Zuari', grade: 'Standard', unit: 'Bag (50kg)', purchase_price: 380, selling_price: 450, gst_rate: 5, min_stock_level: 60, batch_number: 'B2024-06', mfg_date: '2024-01-10', exp_date: '2026-06-30', status: 'active', stock: 18 },
  { id: 7, name: 'Zinc Sulphate 21%', code: 'ZS-25', category: 'Micronutrient', fertilizer_type: 'Zinc Sulphate', brand: 'Mangalore Chemicals', grade: 'Monohydrate', unit: 'Bag (25kg)', purchase_price: 920, selling_price: 1100, gst_rate: 12, min_stock_level: 20, batch_number: 'B2024-07', mfg_date: '2024-03-15', exp_date: '2027-03-14', status: 'active', stock: 45 },
  { id: 8, name: 'Organic Fertilizer Vermicompost', code: 'ORG-40', category: 'Organic', fertilizer_type: 'Organic', brand: 'BioGrow', grade: 'A Grade', unit: 'Bag (40kg)', purchase_price: 280, selling_price: 380, gst_rate: 0, min_stock_level: 30, batch_number: 'B2024-08', mfg_date: '2024-04-01', exp_date: '2025-10-31', status: 'active', stock: 12 },
  { id: 9, name: 'Bio Fertilizer (Rhizobium)', code: 'BIO-1', category: 'Bio', fertilizer_type: 'Bio', brand: 'TNAU', grade: 'Standard', unit: 'Packet (200g)', purchase_price: 35, selling_price: 55, gst_rate: 0, min_stock_level: 50, batch_number: 'B2024-09', mfg_date: '2024-06-01', exp_date: '2025-05-31', status: 'active', stock: 120 },
  { id: 10, name: 'TSP (Triple Super Phosphate)', code: 'TSP-50', category: 'Phosphatic', fertilizer_type: 'TSP', brand: 'SPIC', grade: 'Granular', unit: 'Bag (50kg)', purchase_price: 1380, selling_price: 1550, gst_rate: 5, min_stock_level: 25, batch_number: 'B2024-10', mfg_date: '2024-02-20', exp_date: '2027-01-31', status: 'active', stock: 8 },
];

export const mockSuppliers: Supplier[] = [
  { id: 1, name: 'IFFCO Distribution Ltd', contact_person: 'Ramesh Sharma', mobile: '9911223344', email: 'ramesh@iffco.com', address: 'Industrial Area, Chennai', gst_number: '33AABCI1234D1Z5', supplier_type: 'Manufacturer', status: 'active', total_purchases: 1500000, total_paid: 1350000, outstanding: 150000 },
  { id: 2, name: 'Coromandel Agro Products', contact_person: 'Anand Kumar', mobile: '9911223345', email: 'anand@coromandel.com', address: 'Secundarabad Road, Hyderabad', gst_number: '36AABCC1234D1Z5', supplier_type: 'Manufacturer', status: 'active', total_purchases: 850000, total_paid: 850000, outstanding: 0 },
  { id: 3, name: 'BioGrow Organics', contact_person: 'Suresh Pillai', mobile: '9911223346', email: 'suresh@biogrow.com', address: 'Green Park, Bangalore', gst_number: '29AABCB1234D1Z5', supplier_type: 'Distributor', status: 'active', total_purchases: 320000, total_paid: 280000, outstanding: 40000 },
  { id: 4, name: 'NFL Fertilizers Corp', contact_person: 'Pankaj Singh', mobile: '9911223347', email: 'pankaj@nfl.com', address: 'Sector 12, Noida', gst_number: '09AABCN1234D1Z5', supplier_type: 'Manufacturer', status: 'active', total_purchases: 620000, total_paid: 520000, outstanding: 100000 },
];

export const mockSales: Sale[] = [
  { id: 1, invoice_number: 'INV-1025', invoice_date: '2026-09-27', customer: mockCustomers[0], items: [{ product: mockProducts[0], quantity: 10, rate: 1450, discount: 0, gst: 5, total: 15225 }], total_amount: 25000, paid_amount: 10000, outstanding_amount: 15000, payment_status: 'partial', payment_method: 'UPI' },
  { id: 2, invoice_number: 'INV-1024', invoice_date: '2026-09-26', customer: mockCustomers[2], items: [{ product: mockProducts[1], quantity: 20, rate: 670, discount: 0, gst: 5, total: 14070 }], total_amount: 50000, paid_amount: 50000, outstanding_amount: 0, payment_status: 'paid', payment_method: 'Bank Transfer' },
  { id: 3, invoice_number: 'INV-1023', invoice_date: '2026-09-25', customer: mockCustomers[3], items: [{ product: mockProducts[3], quantity: 15, rate: 1650, discount: 5, gst: 5, total: 24806 }], total_amount: 85000, paid_amount: 40000, outstanding_amount: 45000, payment_status: 'partial', payment_method: 'Cash' },
  { id: 4, invoice_number: 'INV-1022', invoice_date: '2026-09-24', customer: mockCustomers[1], items: [{ product: mockProducts[2], quantity: 8, rate: 1300, discount: 0, gst: 5, total: 10920 }], total_amount: 20000, paid_amount: 20000, outstanding_amount: 0, payment_status: 'paid', payment_method: 'Cash' },
  { id: 5, invoice_number: 'INV-1021', invoice_date: '2026-09-23', customer: mockCustomers[5], items: [{ product: mockProducts[4], quantity: 5, rate: 1700, discount: 0, gst: 5, total: 8925 }], total_amount: 35000, paid_amount: 0, outstanding_amount: 35000, payment_status: 'pending' },
];

export const mockPayments: Payment[] = [
  { id: 1, payment_id: 'PAY-1045', customer: mockCustomers[0], payment_date: '2026-09-27', amount: 10000, payment_method: 'UPI', transaction_ref: 'UPI/2026/09/27/123456', notes: 'Partial payment for INV-1025' },
  { id: 2, payment_id: 'PAY-1044', customer: mockCustomers[1], payment_date: '2026-09-26', amount: 20000, payment_method: 'Cash', transaction_ref: '', notes: 'Full payment' },
  { id: 3, payment_id: 'PAY-1043', customer: mockCustomers[2], payment_date: '2026-09-25', amount: 15000, payment_method: 'Bank Transfer', transaction_ref: 'NEFT/2026091234', notes: 'Advance payment' },
  { id: 4, payment_id: 'PAY-1042', customer: mockCustomers[3], payment_date: '2026-09-24', amount: 40000, payment_method: 'Cheque', transaction_ref: 'CHQ/789012', notes: '' },
];

export const mockTransactions: Transaction[] = [
  { id: 1, date: '2026-09-27', type: 'sale', description: 'Sale Invoice INV-1025', amount: 25000, balance: 40000, reference: 'INV-1025', customer: mockCustomers[0] },
  { id: 2, date: '2026-09-27', type: 'payment_received', description: 'Payment Received', amount: 10000, balance: 30000, reference: 'PAY-1045', customer: mockCustomers[0] },
  { id: 3, date: '2026-09-25', type: 'sale', description: 'Sale Invoice INV-1023', amount: 15000, balance: 15000, reference: 'INV-1023', customer: mockCustomers[0] },
  { id: 4, date: '2026-09-20', type: 'payment_received', description: 'Payment Received', amount: 5000, balance: 0, reference: 'PAY-1040', customer: mockCustomers[0] },
  { id: 5, date: '2026-09-15', type: 'sale', description: 'Sale Invoice INV-1018', amount: 20000, balance: 20000, reference: 'INV-1018', customer: mockCustomers[2] },
  { id: 6, date: '2026-09-10', type: 'payment_received', description: 'Payment Received', amount: 20000, balance: 0, reference: 'PAY-1035', customer: mockCustomers[2] },
];

export const mockInventory: InventoryItem[] = mockProducts.map(p => ({
  product: p,
  available_stock: p.stock || 0,
  min_stock: p.min_stock_level,
  status: (p.stock || 0) === 0 ? 'out_of_stock' : (p.stock || 0) < p.min_stock_level ? 'low_stock' : 'in_stock',
  last_updated: '2026-09-27',
}));

export const mockExpenses: Expense[] = [
  { id: 1, expense_number: 'EXP-045', category: 'Transport', amount: 5500, date: '2026-09-27', payment_method: 'Cash', description: 'Vehicle rent for delivery to Pollachi' },
  { id: 2, expense_number: 'EXP-044', category: 'Labour', amount: 3200, date: '2026-09-26', payment_method: 'Cash', description: 'Loading and unloading charges' },
  { id: 3, expense_number: 'EXP-043', category: 'Electricity', amount: 2800, date: '2026-09-25', payment_method: 'Bank Transfer', description: 'Monthly electricity bill' },
  { id: 4, expense_number: 'EXP-042', category: 'Warehouse', amount: 12000, date: '2026-09-24', payment_method: 'Bank Transfer', description: 'Warehouse rent for October' },
  { id: 5, expense_number: 'EXP-041', category: 'Packaging', amount: 1500, date: '2026-09-22', payment_method: 'Cash', description: 'Packing materials' },
];

export const mockMessages: Message[] = [
  { id: 1, customer: mockCustomers[0], email: 'ravi@email.com', message_type: 'Payment Due', subject: 'Payment Reminder - INV-1025', related_invoice: 'INV-1025', amount: 15000, sent_date: '2026-09-27', status: 'sent' },
  { id: 2, customer: mockCustomers[2], email: 'mahesh@email.com', message_type: 'Overdue', subject: 'Overdue Payment Notice - ₹35,000', related_invoice: 'INV-1018', amount: 35000, sent_date: '2026-09-25', status: 'sent' },
  { id: 3, customer: mockCustomers[5], email: 'priya@email.com', message_type: 'Payment Due', subject: 'Payment Reminder - INV-1021', related_invoice: 'INV-1021', amount: 35000, sent_date: '2026-09-24', status: 'pending' },
];

export const mockPurchases = [
  { id: 1, purchase_number: 'PUR-0088', supplier: mockSuppliers[0], purchase_date: '2026-09-26', product: 'DAP, Urea', qty: '50 bags', total_amount: 95000, paid_amount: 95000, outstanding: 0, status: 'paid' },
  { id: 2, purchase_number: 'PUR-0087', supplier: mockSuppliers[1], purchase_date: '2026-09-24', product: 'NPK 10:26:26', qty: '30 bags', total_amount: 49500, paid_amount: 30000, outstanding: 19500, status: 'partial' },
  { id: 3, purchase_number: 'PUR-0086', supplier: mockSuppliers[2], purchase_date: '2026-09-22', product: 'Vermicompost', qty: '80 bags', total_amount: 24400, paid_amount: 0, outstanding: 24400, status: 'pending' },
  { id: 4, purchase_number: 'PUR-0085', supplier: mockSuppliers[3], purchase_date: '2026-09-20', product: 'Urea 46% N', qty: '100 bags', total_amount: 67000, paid_amount: 67000, outstanding: 0, status: 'paid' },
];

export const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
export const formatDate = (date: string) => new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
export const avatarColors = ['avatar-emerald', 'avatar-blue', 'avatar-amber', 'avatar-purple', 'avatar-orange'];
export const getAvatarColor = (id: number) => avatarColors[id % avatarColors.length];
