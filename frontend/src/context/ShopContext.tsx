import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ShopDetails {
  name: string;
  tagline: string;
  location: string;
  phone: string;
  email: string;
  address: string;
  gstNumber: string;
  fertilizerLicense: string;
  pesticideLicense: string;
  fssaiNumber: string;
  currency: string;
  financialYear: string;
}

const DEFAULT_SHOP: ShopDetails = {
  name: 'Shree Sai Fertilizers',
  tagline: 'Agriculture & Agrochem Store',
  location: 'Ranna Belagali',
  phone: '0422-2345678',
  email: 'contact@shreesaifertilizers.com',
  address: 'Main Market Road, Ranna Belagali - 587313, Karnataka',
  gstNumber: '29AABCS1234D1Z5',
  fertilizerLicense: 'KA/BLG/FERT/2024/0089',
  pesticideLicense: 'KA/BLG/PEST/2024/0042',
  fssaiNumber: '12345678901234',
  currency: '₹ (INR)',
  financialYear: '2024-2025',
};

const STORAGE_KEY = 'fertilizer_shop_settings_v1';

interface ShopContextType {
  shop: ShopDetails;
  updateShop: (updates: Partial<ShopDetails>) => void;
  resetShop: () => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [shop, setShop] = useState<ShopDetails>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return { ...DEFAULT_SHOP, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error('Error reading shop details from localStorage:', e);
    }
    return DEFAULT_SHOP;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shop));
      // Update page title dynamically
      document.title = `${shop.name} | Fertilizer Management System`;
    } catch (e) {
      console.error('Error saving shop details to localStorage:', e);
    }
  }, [shop]);

  const updateShop = (updates: Partial<ShopDetails>) => {
    setShop((prev) => {
      const next = { ...prev, ...updates };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (e) {
        console.error('Error saving updated shop to localStorage:', e);
      }
      return next;
    });
  };

  const resetShop = () => {
    setShop(DEFAULT_SHOP);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SHOP));
    } catch (e) {
      console.error('Error resetting shop to localStorage:', e);
    }
  };

  return (
    <ShopContext.Provider value={{ shop, updateShop, resetShop }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = (): ShopContextType => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
