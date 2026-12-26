import axios from 'axios';
import {
  mockDashboardStats,
  mockProducts,
  mockCustomers,
  mockSuppliers,
  mockSales,
  mockPurchases,
  mockPayments,
  mockExpenses,
  mockTransactions,
  mockShop,
} from '../data/mockData';

const API_BASE = 'http://127.0.0.1:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT Bearer token if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('fertilizer_jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const api = {
  // Authentication (Active Backend Function-Based JWT APIs)
  login: async (credentials: { username: string; password?: string }) => {
    const res = await apiClient.post('/auth/login/', credentials);
    return res.data;
  },

  logout: async () => {
    const res = await apiClient.post('/auth/logout/');
    return res.data;
  },

  verifyToken: async () => {
    const res = await apiClient.get('/auth/verify/');
    return res.data;
  },

  // Frontend Business Views (Data Store)
  getDashboardStats: async () => {
    return mockDashboardStats;
  },

  getProducts: async () => {
    return mockProducts;
  },

  createProduct: async (productData: any) => {
    return { id: Date.now(), ...productData };
  },

  getCustomers: async () => {
    return mockCustomers;
  },

  createCustomer: async (customerData: any) => {
    return { id: Date.now(), ...customerData };
  },

  getSuppliers: async () => {
    return mockSuppliers;
  },

  getSales: async () => {
    return mockSales;
  },

  createSale: async (saleData: any) => {
    return { id: Date.now(), ...saleData };
  },

  getPurchases: async () => {
    return mockPurchases;
  },

  getPayments: async () => {
    return mockPayments;
  },

  getExpenses: async () => {
    return mockExpenses;
  },

  getTransactions: async () => {
    return mockTransactions;
  },

  askAI: async (query: string) => {
    const lower = query.toLowerCase();
    if (lower.includes('urea')) {
      return `🌱 **Urea (46% N)**: Recommended dosage is 45-50 kg/acre for paddy and sugarcane during the tillering stage. Current stock is healthy.`;
    } else if (lower.includes('dap')) {
      return `🌾 **DAP (18-46-0)**: Di-Ammonium Phosphate is best applied at sowing/basal stage. Ideal when balanced with MOP.`;
    }
    return `🤖 I have analyzed ${mockShop.name} records: Total active SKUs: ${mockProducts.length}, Registered farmers: ${mockCustomers.length}, Monthly Sales: ₹9,50,000.`;
  },
};

export default api;
