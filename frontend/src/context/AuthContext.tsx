import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthService } from '../services/authService';

export type UserRole = string;

export interface RoleDefinition {
  id: string;
  name: string;
  desc: string;
  icon: string;
  permissions: string[];
}

export interface StaffMember {
  id: number;
  name: string;
  username: string;
  role: string;
  phone: string;
  status: 'active' | 'inactive';
}

export interface User {
  username: string;
  name: string;
  role: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  roles: RoleDefinition[];
  staffList: StaffMember[];
  login: (username: string, password?: string, customRole?: string) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: string) => void;
  createRole: (newRole: { name: string; desc: string; icon?: string; permissions?: string[] }) => void;
  addStaff: (newStaff: { name: string; username: string; role: string; phone: string }) => void;
  updateStaffRole: (staffId: number, newRole: string) => void;
}

const DEFAULT_ROLES: RoleDefinition[] = [
  {
    id: 'admin',
    name: 'Administrator',
    desc: 'Full system access: Billing, Purchases, P&L Reports, Statutory Licenses, Settings',
    icon: '👑',
    permissions: ['all'],
  },
  {
    id: 'manager',
    name: 'Manager',
    desc: 'Store supervision, farmer credit approvals, godown stock control, purchase orders',
    icon: '💼',
    permissions: ['billing', 'inventory', 'customers', 'suppliers', 'purchases', 'reports'],
  },
  {
    id: 'accountant',
    name: 'Accountant',
    desc: 'Double-entry ledger, farmer collections, operating expenses, GST tax filing',
    icon: '📊',
    permissions: ['billing', 'payments', 'expenses', 'reports', 'ledger'],
  },
  {
    id: 'cashier',
    name: 'Cashier',
    desc: 'Counter sales, instant GST tax receipts, cash & UPI collection register',
    icon: '🧾',
    permissions: ['billing', 'payments', 'customers'],
  },
  {
    id: 'store_keeper',
    name: 'Store Keeper',
    desc: 'Consignment inward, batch lot verification, godown dispatch, safety stock tracking',
    icon: '📦',
    permissions: ['inventory', 'purchases'],
  },
  {
    id: 'labour',
    name: 'Labour',
    desc: 'Physical bag loading/unloading, rake dispatch handling, warehouse stock counting',
    icon: '🛠️',
    permissions: ['inventory_view'],
  },
  {
    id: 'worker',
    name: 'Worker',
    desc: 'General farm shop assistance, fertiliser bag movement, sorting, loading and deliveries',
    icon: '👷',
    permissions: ['inventory_view'],
  },
];

const DEFAULT_STAFF: StaffMember[] = [
  { id: 1, name: 'R. K. Sharma', username: 'admin', role: 'Administrator', phone: '9876543210', status: 'active' },
  { id: 2, name: 'S. Patil', username: 'manager', role: 'Manager', phone: '9876543211', status: 'active' },
  { id: 3, name: 'G. Kulkarni', username: 'accountant', role: 'Accountant', phone: '9876543212', status: 'active' },
  { id: 4, name: 'V. Murugan', username: 'cashier', role: 'Cashier', phone: '9876543213', status: 'active' },
  { id: 5, name: 'Anand Kumar', username: 'storekeeper', role: 'Store Keeper', phone: '9876543214', status: 'active' },
  { id: 6, name: 'Ramesh Naik', username: 'labour', role: 'Labour', phone: '9876543215', status: 'active' },
  { id: 7, name: 'Suresh Gowda', username: 'worker', role: 'Worker', phone: '9876543216', status: 'active' },
];

const AUTH_STORAGE_KEY = 'fertilizer_auth_session';
const TOKEN_STORAGE_KEY = 'fertilizer_jwt_token';
const ROLES_STORAGE_KEY = 'fertilizer_roles_config';
const STAFF_STORAGE_KEY = 'fertilizer_staff_config';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // STRICT AUTH: Do not log in by default unless a valid session exists in localStorage
  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error loading auth from localStorage:', e);
    }
    // Returning null ensures unauthenticated users land directly on the Login page
    return null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || null;
  });

  const [roles, setRoles] = useState<RoleDefinition[]>(() => {
    try {
      const stored = localStorage.getItem(ROLES_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error reading roles:', e);
    }
    return DEFAULT_ROLES;
  });

  const [staffList, setStaffList] = useState<StaffMember[]>(() => {
    try {
      const stored = localStorage.getItem(STAFF_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error reading staff:', e);
    }
    return DEFAULT_STAFF;
  });

  const isAuthenticated = !!user;

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Error writing auth to localStorage:', e);
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }, [token]);

  useEffect(() => {
    try {
      localStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify(roles));
    } catch (e) {
      console.error('Error saving roles:', e);
    }
  }, [roles]);

  useEffect(() => {
    try {
      localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(staffList));
    } catch (e) {
      console.error('Error saving staff:', e);
    }
  }, [staffList]);

  const login = async (username: string, password?: string, customRole?: string): Promise<boolean> => {
    const trimmedUser = username.trim();
    const cleanPassword = password || '';

    if (!trimmedUser || !cleanPassword) {
      throw new Error('Please enter both username and password');
    }

    // Strictly authenticate via AuthService against Django backend JWT API
    const data = await AuthService.login({
      username: trimmedUser,
      password: cleanPassword,
    });

    if (data && data.success && data.access) {
      const userRole = customRole || data.role || (data.roles && data.roles[0]) || (data.is_admin ? 'Administrator' : 'Staff');
      const loggedUser: User = {
        username: data.username || trimmedUser,
        name: data.full_name || trimmedUser,
        role: userRole,
        email: `${trimmedUser}@fertilizerpro.com`,
      };
      setToken(data.access);
      setUser(loggedUser);
      return true;
    }

    throw new Error(data?.message || 'Invalid credentials');
  };

  const logout = () => {
    AuthService.logout();
    setUser(null);
    setToken(null);
  };


  const switchRole = (newRole: string) => {
    if (user) {
      setUser({ ...user, role: newRole });
    }
  };

  const createRole = (newRole: { name: string; desc: string; icon?: string; permissions?: string[] }) => {
    const id = newRole.name.toLowerCase().replace(/\s+/g, '_');
    const created: RoleDefinition = {
      id: id,
      name: newRole.name,
      desc: newRole.desc || 'Custom assigned store role permissions',
      icon: newRole.icon || '🛡️',
      permissions: newRole.permissions || ['billing'],
    };
    setRoles((prev) => [...prev, created]);
  };

  const addStaff = (newStaff: { name: string; username: string; role: string; phone: string }) => {
    const created: StaffMember = {
      id: Date.now(),
      name: newStaff.name,
      username: newStaff.username,
      role: newStaff.role,
      phone: newStaff.phone,
      status: 'active',
    };
    setStaffList((prev) => [...prev, created]);
  };

  const updateStaffRole = (staffId: number, newRole: string) => {
    setStaffList((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, role: newRole } : s))
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        roles,
        staffList,
        login,
        logout,
        switchRole,
        createRole,
        addStaff,
        updateStaffRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
