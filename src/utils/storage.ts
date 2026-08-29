import { Bill, DailyPriceRecord, DEFAULT_PRODUCTS, DEFAULT_SETTINGS, LanguageCode, ProductItem, ShopSettings } from '../types';

const STORAGE_KEYS = {
  SETTINGS: 'chicken_app_settings',
  PRODUCTS: 'chicken_app_products',
  DAILY_PRICES: 'chicken_app_daily_prices',
  BILLS: 'chicken_app_bills',
  HOTELS: 'chicken_app_hotels',
  LANGUAGE: 'chicken_app_language',
  LAST_BILL_NUMBER: 'chicken_app_last_bill_no',
};

// Format date helper: YYYY-MM-DD
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  if (!year || !month || !day) return dateStr;
  const d = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// 1. Settings
export function loadSettings(): ShopSettings {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (data) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    }
  } catch (e) {
    console.error('Error loading settings:', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: ShopSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving settings:', e);
  }
}

// 2. Products
export function loadProducts(): ProductItem[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error loading products:', e);
  }
  return DEFAULT_PRODUCTS;
}

export function saveProducts(products: ProductItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  } catch (e) {
    console.error('Error saving products:', e);
  }
}

// 3. Daily Prices
// Keyed by date: { [dateStr]: DailyPriceRecord }
export function loadAllDailyPrices(): Record<string, DailyPriceRecord> {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.DAILY_PRICES);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error loading daily prices:', e);
  }
  return {};
}

export function getTodayDailyPrices(): DailyPriceRecord | null {
  const today = getTodayDateString();
  const all = loadAllDailyPrices();
  return all[today] || null;
}

export function saveTodayDailyPrices(prices: Record<string, number>): DailyPriceRecord {
  const today = getTodayDateString();
  const all = loadAllDailyPrices();
  const record: DailyPriceRecord = {
    date: today,
    savedAt: new Date().toISOString(),
    prices,
  };
  all[today] = record;
  try {
    localStorage.setItem(STORAGE_KEYS.DAILY_PRICES, JSON.stringify(all));
  } catch (e) {
    console.error('Error saving daily prices:', e);
  }
  return record;
}

// 4. Bills
export function loadBills(): Bill[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.BILLS);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error loading bills:', e);
  }
  return [];
}

export function saveBills(bills: Bill[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
  } catch (e) {
    console.error('Error saving bills:', e);
  }
}

export function getNextBillNumber(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.LAST_BILL_NUMBER);
    let nextNum = stored ? parseInt(stored, 10) + 1 : 1001;
    if (isNaN(nextNum)) nextNum = 1001;
    return String(nextNum);
  } catch {
    return '1001';
  }
}

export function incrementBillNumber(): void {
  try {
    const current = getNextBillNumber();
    localStorage.setItem(STORAGE_KEYS.LAST_BILL_NUMBER, current);
  } catch (e) {
    console.error('Error incrementing bill number:', e);
  }
}

export function addBill(bill: Bill): Bill[] {
  const bills = loadBills();
  const updated = [bill, ...bills];
  saveBills(updated);
  incrementBillNumber();
  return updated;
}

export function deleteBill(billId: string): Bill[] {
  const bills = loadBills();
  const updated = bills.filter((b) => b.id !== billId);
  saveBills(updated);
  return updated;
}

// 5. Hotels
export const DEFAULT_HOTELS = [
  'Aromake Restaurant',
  'Aromake Fast Food',
  'Aromake Biriyani Center',
  'Grand Palace Hotel',
  'Hotel Annapoorna',
  'Royal Biriyani House',
  'City Fast Food',
  'Star Restaurant',
];

export function loadHotels(): string[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.HOTELS);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error loading hotels:', e);
  }
  return DEFAULT_HOTELS;
}

export function saveHotels(hotels: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.HOTELS, JSON.stringify(hotels));
  } catch (e) {
    console.error('Error saving hotels:', e);
  }
}

// 6. Language
export function loadLanguage(): LanguageCode {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.LANGUAGE) as LanguageCode;
    if (data === 'en' || data === 'ta' || data === 'hi') {
      return data;
    }
  } catch {
    // fallback
  }
  return 'en';
}

export function saveLanguage(lang: LanguageCode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
  } catch (e) {
    console.error('Error saving language:', e);
  }
}
