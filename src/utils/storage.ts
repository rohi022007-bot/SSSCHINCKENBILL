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
  'K.N. Hotel',
  'DJ Hotel',
  'Babu Biriyani',
  'S.S.S. Biriyani',
  'Kadhar Hotel',
  'Rahmath Hotel',
  'Dhaba',
  'Santhosh Fast Food',
  'Savitha',
  'Ibrahim Biriyani',
  'HOPE',
  'Murugan Vada',
  'Saravana Hotel',
  'Muniyandi',
];

export function loadHotels(): string[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.HOTELS);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // If stored list still had old mock hotels, migrate to user's list
        if (parsed.includes('Aromake Restaurant') || parsed.includes('Grand Palace Hotel')) {
          saveHotels(DEFAULT_HOTELS);
          return DEFAULT_HOTELS;
        }
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error loading hotels:', e);
  }
  saveHotels(DEFAULT_HOTELS);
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

// ==========================================
// 7. FILE STORAGE ON PHONE (EXPORT / SAVE / IMPORT)
// ==========================================

export interface AppBackupData {
  version: number;
  exportedAt: string;
  settings: ShopSettings;
  products: ProductItem[];
  dailyPrices: Record<string, DailyPriceRecord>;
  bills: Bill[];
  hotels: string[];
  language: LanguageCode;
}

// Save complete local database as a JSON file to the phone's file storage
export function exportAllDataToFile(): void {
  try {
    const backup: AppBackupData = {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: loadSettings(),
      products: loadProducts(),
      dailyPrices: loadAllDailyPrices(),
      bills: loadBills(),
      hotels: loadHotels(),
      language: loadLanguage(),
    };

    const jsonStr = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const today = getTodayDateString();
    a.href = url;
    a.download = `chicken_billing_data_${today}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error('Failed to export file to phone storage:', e);
  }
}

// Restore data from a JSON file selected from phone storage
export async function importDataFromFile(file: File): Promise<{ success: boolean; message: string }> {
  try {
    const text = await file.text();
    const data = JSON.parse(text) as Partial<AppBackupData>;

    if (data.settings) saveSettings(data.settings);
    if (data.products && Array.isArray(data.products)) saveProducts(data.products);
    if (data.bills && Array.isArray(data.bills)) {
      localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(data.bills));
    }
    if (data.dailyPrices && typeof data.dailyPrices === 'object') {
      localStorage.setItem(STORAGE_KEYS.DAILY_PRICES, JSON.stringify(data.dailyPrices));
    }
    if (data.hotels && Array.isArray(data.hotels)) saveHotels(data.hotels);
    if (data.language) saveLanguage(data.language);

    return { success: true, message: 'Data restored successfully!' };
  } catch (e: any) {
    console.error('Failed to import file:', e);
    return { success: false, message: e.message || 'Invalid backup file format' };
  }
}

// Save Bills Sales Report as a CSV file to phone storage
export function exportBillsToCSV(bills: Bill[]): void {
  try {
    const headers = ['Bill No', 'Date', 'Hotel', 'Item', 'Kg', 'Rate (Rs/Kg)', 'Amount (Rs)', 'Total Bill Amount'];
    const rows: string[][] = [];

    bills.forEach((bill) => {
      bill.items.forEach((item, index) => {
        rows.push([
          `#${bill.billNumber}`,
          bill.date,
          `"${bill.hotelName.replace(/"/g, '""')}"`,
          `"${item.productName.replace(/"/g, '""')}"`,
          item.kg.toFixed(2),
          item.pricePerKg.toFixed(2),
          item.amount.toFixed(2),
          index === 0 ? bill.totalAmount.toFixed(2) : '',
        ]);
      });
    });

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const today = getTodayDateString();
    a.href = url;
    a.download = `chicken_sales_report_${today}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error('Failed to export CSV file to phone:', e);
  }
}

// Save individual bill receipt as a .txt file on the phone
export function saveReceiptAsTextFile(bill: Bill, settings: ShopSettings): void {
  try {
    const lines: string[] = [];
    lines.push('================================');
    lines.push((settings.shopName || 'CHICKEN BILLING').toUpperCase());
    if (settings.address) lines.push(settings.address);
    if (settings.phoneNumber) lines.push(`Ph: ${settings.phoneNumber}`);
    if (settings.gstNumber) lines.push(`GST: ${settings.gstNumber}`);
    lines.push('================================');
    lines.push(`Bill No: #${bill.billNumber}`);
    lines.push(`Date: ${formatDisplayDate(bill.date)}`);
    lines.push(`Hotel: ${bill.hotelName}`);
    lines.push('--------------------------------');
    lines.push('Item              Kg   Rate   Amt');
    lines.push('--------------------------------');
    bill.items.forEach((it) => {
      const name = it.productName.padEnd(16).slice(0, 16);
      const kg = it.kg.toFixed(2).padStart(5);
      const rate = Math.round(it.pricePerKg).toString().padStart(6);
      const amt = Math.round(it.amount).toString().padStart(5);
      lines.push(`${name} ${kg} ${rate} ${amt}`);
    });
    lines.push('--------------------------------');
    lines.push(`Total Quantity: ${bill.totalKg.toFixed(2)} KG`);
    lines.push(`GRAND TOTAL: Rs. ${Math.round(bill.totalAmount)}`);
    lines.push('================================');
    if (settings.upiId) lines.push(`UPI: ${settings.upiId}`);
    lines.push('Thank you! Visit again.');
    lines.push('================================');

    const content = lines.join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bill_${bill.billNumber}_${bill.date}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error('Failed to save receipt file to phone:', e);
  }
}
