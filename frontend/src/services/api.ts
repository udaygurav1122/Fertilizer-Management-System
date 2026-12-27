import axios from 'axios';
import { environment } from '../config/environment';

const apiClient = axios.create({
  baseURL: environment.apiUrl,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token') || localStorage.getItem('fertilizer_jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const unwrapList = (resData: any) => (Array.isArray(resData?.data) ? resData.data : Array.isArray(resData) ? resData : []);
const unwrapItem = (resData: any) => resData?.data ?? resData;

export const api = {
  // Authentication
  login: async (credentials: { username: string; password?: string }) => {
    const res = await apiClient.post('/auth/login/', credentials);
    return res.data;
  },

  logout: async () => {
    const res = await apiClient.post('/auth/logout/');
    return res.data;
  },

  // Shop & Dashboard
  getShop: async () => {
    const res = await apiClient.get('/shop/');
    return unwrapItem(res.data);
  },

  updateShop: async (shopData: Record<string, unknown>) => {
    const res = await apiClient.put('/shop/', shopData);
    return unwrapItem(res.data);
  },

  getDashboardStats: async () => {
    const res = await apiClient.get('/dashboard/stats/');
    return unwrapItem(res.data);
  },

  // Products
  getProducts: async (params?: Record<string, string | number>) => {
    const res = await apiClient.get('/products/', { params: { page_size: 200, ...params } });
    return unwrapList(res.data);
  },

  createProduct: async (productData: Record<string, unknown>) => {
    const res = await apiClient.post('/products/', productData);
    return unwrapItem(res.data);
  },

  updateProduct: async (id: number, productData: Record<string, unknown>) => {
    const res = await apiClient.put(`/products/${id}/`, productData);
    return unwrapItem(res.data);
  },

  deleteProduct: async (id: number) => {
    const res = await apiClient.delete(`/products/${id}/`);
    return res.data;
  },

  // Customers
  getCustomers: async (params?: Record<string, string | number>) => {
    const res = await apiClient.get('/customers/', { params: { page_size: 200, ...params } });
    return unwrapList(res.data);
  },

  createCustomer: async (customerData: Record<string, unknown>) => {
    const res = await apiClient.post('/customers/', customerData);
    return unwrapItem(res.data);
  },

  updateCustomer: async (id: number, customerData: Record<string, unknown>) => {
    const res = await apiClient.put(`/customers/${id}/`, customerData);
    return unwrapItem(res.data);
  },

  deleteCustomer: async (id: number) => {
    const res = await apiClient.delete(`/customers/${id}/`);
    return res.data;
  },

  // Suppliers
  getSuppliers: async (params?: Record<string, string | number>) => {
    const res = await apiClient.get('/suppliers/', { params: { page_size: 200, ...params } });
    return unwrapList(res.data);
  },

  createSupplier: async (supplierData: Record<string, unknown>) => {
    const res = await apiClient.post('/suppliers/', supplierData);
    return unwrapItem(res.data);
  },

  updateSupplier: async (id: number, supplierData: Record<string, unknown>) => {
    const res = await apiClient.put(`/suppliers/${id}/`, supplierData);
    return unwrapItem(res.data);
  },

  deleteSupplier: async (id: number) => {
    const res = await apiClient.delete(`/suppliers/${id}/`);
    return res.data;
  },

  // Inventory
  getInventory: async (params?: Record<string, string | number>) => {
    const res = await apiClient.get('/inventory/', { params: { page_size: 200, ...params } });
    return unwrapList(res.data);
  },

  updateInventory: async (id: number, data: Record<string, unknown>) => {
    const res = await apiClient.put(`/inventory/${id}/`, data);
    return unwrapItem(res.data);
  },

  // Purchases
  getPurchases: async (params?: Record<string, string | number>) => {
    const res = await apiClient.get('/purchases/', { params: { page_size: 200, ...params } });
    return unwrapList(res.data);
  },

  createPurchase: async (purchaseData: Record<string, unknown>) => {
    const res = await apiClient.post('/purchases/', purchaseData);
    return unwrapItem(res.data);
  },

  deletePurchase: async (id: number) => {
    const res = await apiClient.delete(`/purchases/${id}/`);
    return res.data;
  },

  // Sales
  getSales: async (params?: Record<string, string | number>) => {
    const res = await apiClient.get('/sales/', { params: { page_size: 200, ...params } });
    return unwrapList(res.data);
  },

  createSale: async (saleData: Record<string, unknown>) => {
    const res = await apiClient.post('/sales/', saleData);
    return unwrapItem(res.data);
  },

  deleteSale: async (id: number) => {
    const res = await apiClient.delete(`/sales/${id}/`);
    return res.data;
  },

  // Payments
  getPayments: async (params?: Record<string, string | number>) => {
    const res = await apiClient.get('/payments/', { params: { page_size: 200, ...params } });
    return unwrapList(res.data);
  },

  createPayment: async (paymentData: Record<string, unknown>) => {
    const res = await apiClient.post('/payments/', paymentData);
    return unwrapItem(res.data);
  },

  deletePayment: async (id: number) => {
    const res = await apiClient.delete(`/payments/${id}/`);
    return res.data;
  },

  // Expenses
  getExpenses: async (params?: Record<string, string | number>) => {
    const res = await apiClient.get('/expenses/', { params: { page_size: 200, ...params } });
    return unwrapList(res.data);
  },

  createExpense: async (expenseData: Record<string, unknown>) => {
    const res = await apiClient.post('/expenses/', expenseData);
    return unwrapItem(res.data);
  },

  deleteExpense: async (id: number) => {
    const res = await apiClient.delete(`/expenses/${id}/`);
    return res.data;
  },

  // Transactions
  getTransactions: async (params?: Record<string, string | number>) => {
    const res = await apiClient.get('/transactions/', { params: { page_size: 200, ...params } });
    return unwrapList(res.data);
  },

  // Messages
  getMessages: async (params?: Record<string, string | number>) => {
    const res = await apiClient.get('/messages/', { params: { page_size: 200, ...params } });
    return unwrapList(res.data);
  },

  createMessage: async (messageData: Record<string, unknown>) => {
    const res = await apiClient.post('/messages/', messageData);
    return unwrapItem(res.data);
  },

  // Master Data
  getMasterData: async (section?: string) => {
    const res = await apiClient.get('/master-data/', { params: { page_size: 200, ...(section ? { section } : {}) } });
    return unwrapList(res.data);
  },

  createMasterData: async (data: { section: string; value: string }) => {
    const res = await apiClient.post('/master-data/', data);
    return unwrapItem(res.data);
  },

  deleteMasterData: async (id: number) => {
    const res = await apiClient.delete(`/master-data/${id}/`);
    return res.data;
  },

  // AI Assistant
  askAI: async (query: string) => {
    const res = await apiClient.post('/ai/query/', { query });
    return res.data?.answer || 'No response';
  },
};

export default api;
