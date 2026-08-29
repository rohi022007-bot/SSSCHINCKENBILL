export interface ShopSettings {
  shopName: string;
  phoneNumber: string;
  gstNumber: string;
  address: string;
  upiId: string;
}

export interface ProductItem {
  id: string;
  name: string;
  pricePerKg: number;
  isCustom?: boolean;
}

export interface DailyPriceRecord {
  date: string; // YYYY-MM-DD
  savedAt: string;
  prices: Record<string, number>; // productId -> pricePerKg
}

export interface BillItem {
  productId: string;
  productName: string;
  pricePerKg: number;
  kg: number;
  amount: number;
}

export interface Bill {
  id: string;
  billNumber: string;
  date: string; // YYYY-MM-DD
  createdAt: string; // ISO string
  hotelName: string;
  items: BillItem[];
  totalKg: number;
  totalAmount: number;
}

export type AppPage = 'daily-price' | 'billing' | 'register' | 'total' | 'settings';

export type LanguageCode = 'en' | 'ta' | 'hi';

export const DEFAULT_PRODUCTS: ProductItem[] = [
  { id: 'p1', name: 'Biriyani piece', pricePerKg: 240 },
  { id: 'p2', name: '65 piece', pricePerKg: 260 },
  { id: 'p3', name: 'Boneless', pricePerKg: 320 },
  { id: 'p4', name: 'Wings', pricePerKg: 200 },
  { id: 'p5', name: 'Lever', pricePerKg: 160 },
  { id: 'p6', name: 'Leg boneless', pricePerKg: 340 },
  { id: 'p7', name: 'Leg Skinless chicken', pricePerKg: 250 },
  { id: 'p8', name: 'Skin chicken', pricePerKg: 190 },
  { id: 'p9', name: 'Bone', pricePerKg: 120 },
  { id: 'p10', name: 'Grave piece', pricePerKg: 220 },
  { id: 'p11', name: 'Fry piece', pricePerKg: 230 },
];

export const DEFAULT_SETTINGS: ShopSettings = {
  shopName: 'GREEN FARMS CHICKEN',
  phoneNumber: '9876543210',
  gstNumber: '33AAAAA0000A1Z5',
  address: 'No. 12, Market Main Road, Chicken Market',
  upiId: 'greenchicken@upi',
};
