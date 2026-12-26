import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ShopProvider } from './context/ShopContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AIAssistant from './pages/AIAssistant';
import Products from './pages/Products';
import Suppliers from './pages/Suppliers';
import Purchases from './pages/Purchases';
import Inventory from './pages/Inventory';
import Customers from './pages/Customers';
import Sales from './pages/Sales';
import Payments from './pages/Payments';
import Transactions from './pages/Transactions';
import Receivables from './pages/Receivables';
import Messages from './pages/Messages';
import Expenses from './pages/Expenses';
import Reports from './pages/Reports';
import MasterData from './pages/MasterData';
import Settings from './pages/Settings';
import Users from './pages/Users';

// Protected Route wrapper that redirects unauthenticated users to /login
const ProtectedAppRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Layout>{children}</Layout>;
};

// Login Route wrapper
const LoginRoute: React.FC = () => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <Login />;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Login Route */}
      <Route path="/login" element={<LoginRoute />} />

      {/* Protected Routes wrapped in Layout */}
      <Route path="/" element={<ProtectedAppRoute><Dashboard /></ProtectedAppRoute>} />
      <Route path="/ai-assistant" element={<ProtectedAppRoute><AIAssistant /></ProtectedAppRoute>} />
      <Route path="/products" element={<ProtectedAppRoute><Products /></ProtectedAppRoute>} />
      <Route path="/suppliers" element={<ProtectedAppRoute><Suppliers /></ProtectedAppRoute>} />
      <Route path="/purchases" element={<ProtectedAppRoute><Purchases /></ProtectedAppRoute>} />
      <Route path="/inventory" element={<ProtectedAppRoute><Inventory /></ProtectedAppRoute>} />
      <Route path="/customers" element={<ProtectedAppRoute><Customers /></ProtectedAppRoute>} />
      <Route path="/sales" element={<ProtectedAppRoute><Sales /></ProtectedAppRoute>} />
      <Route path="/payments" element={<ProtectedAppRoute><Payments /></ProtectedAppRoute>} />
      <Route path="/transactions" element={<ProtectedAppRoute><Transactions /></ProtectedAppRoute>} />
      <Route path="/receivables" element={<ProtectedAppRoute><Receivables /></ProtectedAppRoute>} />
      <Route path="/messages" element={<ProtectedAppRoute><Messages /></ProtectedAppRoute>} />
      <Route path="/expenses" element={<ProtectedAppRoute><Expenses /></ProtectedAppRoute>} />
      <Route path="/reports" element={<ProtectedAppRoute><Reports /></ProtectedAppRoute>} />
      <Route path="/users" element={<ProtectedAppRoute><Users /></ProtectedAppRoute>} />
      <Route path="/master-data" element={<ProtectedAppRoute><MasterData /></ProtectedAppRoute>} />
      <Route path="/settings" element={<ProtectedAppRoute><Settings /></ProtectedAppRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ShopProvider>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#0f172a',
                color: '#f8fafc',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#ffffff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#ffffff',
                },
              },
            }}
          />
          <AppRoutes />
        </AuthProvider>
      </ShopProvider>
    </BrowserRouter>
  );
};

export default App;
