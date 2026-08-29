import React, { useState, useEffect } from 'react';
import { AppPage, Bill, DailyPriceRecord, LanguageCode, ProductItem, ShopSettings } from './types';
import {
  addBill,
  deleteBill,
  getTodayDailyPrices,
  getTodayDateString,
  loadBills,
  loadHotels,
  saveHotels,
  loadLanguage,
  loadProducts,
  loadSettings,
  saveLanguage,
  saveProducts,
  saveSettings,
  saveTodayDailyPrices,
} from './utils/storage';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { DailyPricePage } from './components/DailyPricePage';
import { BillingPage } from './components/BillingPage';
import { RegisterPage } from './components/RegisterPage';
import { TotalPage } from './components/TotalPage';
import { SettingsPage } from './components/SettingsPage';
import { ReceiptModal } from './components/ReceiptModal';

export default function App() {
  // App State with LocalStorage Initialization
  const [settings, setSettings] = useState<ShopSettings>(() => loadSettings());
  const [products, setProducts] = useState<ProductItem[]>(() => loadProducts());
  const [dailyPrices, setDailyPrices] = useState<DailyPriceRecord | null>(() => getTodayDailyPrices());
  const [bills, setBills] = useState<Bill[]>(() => loadBills());
  const [hotels, setHotels] = useState<string[]>(() => loadHotels());
  const [language, setLanguage] = useState<LanguageCode>(() => loadLanguage());

  // Determine initial page: if daily prices are not set for today, show Daily Price page, otherwise start on Billing or Daily Price
  const [currentPage, setCurrentPage] = useState<AppPage>(() => {
    const today = getTodayDateString();
    const todayPrices = getTodayDailyPrices();
    return todayPrices && todayPrices.date === today ? 'billing' : 'daily-price';
  });

  // Receipt Modal State
  const [activeReceiptBill, setActiveReceiptBill] = useState<Bill | null>(null);

  // Handlers
  const handleSavePrices = (prices: Record<string, number>) => {
    const record = saveTodayDailyPrices(prices);
    setDailyPrices(record);
  };

  const handleAddProduct = (name: string, price: number) => {
    const newProduct: ProductItem = {
      id: 'p_' + Date.now(),
      name,
      pricePerKg: price,
      isCustom: true,
    };
    const updated = [...products, newProduct];
    setProducts(updated);
    saveProducts(updated);

    // Also update today's daily prices if present
    if (dailyPrices) {
      const updatedPrices = { ...dailyPrices.prices, [newProduct.id]: price };
      handleSavePrices(updatedPrices);
    }
  };

  const handleDeleteProduct = (productId: string) => {
    const updated = products.filter((p) => p.id !== productId);
    setProducts(updated);
    saveProducts(updated);
  };

  const handleSaveBill = (newBill: Bill) => {
    const updated = addBill(newBill);
    setBills(updated);
  };

  const handleDeleteBill = (billId: string) => {
    const updated = deleteBill(billId);
    setBills(updated);
  };

  const handleSaveSettings = (newSettings: ShopSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleSaveHotels = (updatedHotels: string[]) => {
    setHotels(updatedHotels);
    saveHotels(updatedHotels);
  };

  const handleAddHotel = (newHotelName: string) => {
    const trimmed = newHotelName.trim();
    if (!trimmed) return;
    if (!hotels.includes(trimmed)) {
      const updated = [...hotels, trimmed];
      setHotels(updated);
      saveHotels(updated);
    }
  };

  const handleDataRestored = () => {
    setSettings(loadSettings());
    setProducts(loadProducts());
    setDailyPrices(getTodayDailyPrices());
    setBills(loadBills());
    setHotels(loadHotels());
    setLanguage(loadLanguage());
  };

  const handleLanguageChange = (newLang: LanguageCode) => {
    setLanguage(newLang);
    saveLanguage(newLang);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 flex flex-col font-sans select-none antialiased">
      {/* Centered Mobile Layout Container */}
      <div className="w-full max-w-md mx-auto min-h-screen flex flex-col bg-white shadow-xl relative">
        {/* Top Header - Every Page */}
        <AppHeader
          settings={settings}
          language={language}
          onLanguageChange={handleLanguageChange}
        />

        {/* Main 5 Pages Body */}
        <main className="flex-1 overflow-y-auto">
          {currentPage === 'daily-price' && (
            <DailyPricePage
              products={products}
              dailyPrices={dailyPrices}
              language={language}
              onSavePrices={handleSavePrices}
              onAddProduct={handleAddProduct}
              onDeleteProduct={handleDeleteProduct}
              onNavigateToBilling={() => setCurrentPage('billing')}
            />
          )}

          {currentPage === 'billing' && (
            <BillingPage
              products={products}
              dailyPrices={dailyPrices}
              hotels={hotels}
              settings={settings}
              language={language}
              onSaveBill={handleSaveBill}
              onOpenReceipt={(bill) => setActiveReceiptBill(bill)}
              onNavigateToDailyPrice={() => setCurrentPage('daily-price')}
              onAddHotel={handleAddHotel}
            />
          )}

          {currentPage === 'register' && (
            <RegisterPage
              bills={bills}
              settings={settings}
              language={language}
              onDeleteBill={handleDeleteBill}
              onReprintBill={(bill) => setActiveReceiptBill(bill)}
            />
          )}

          {currentPage === 'total' && (
            <TotalPage
              bills={bills}
              products={products}
              language={language}
            />
          )}

          {currentPage === 'settings' && (
            <SettingsPage
              settings={settings}
              bills={bills}
              hotels={hotels}
              language={language}
              onSaveSettings={handleSaveSettings}
              onSaveHotels={handleSaveHotels}
              onDataRestored={handleDataRestored}
            />
          )}
        </main>

        {/* Bottom Navigation - Every Page */}
        <BottomNav
          currentPage={currentPage}
          onPageChange={(page) => setCurrentPage(page)}
          language={language}
        />

        {/* Printable / Bluetooth Receipt Modal */}
        {activeReceiptBill && (
          <ReceiptModal
            bill={activeReceiptBill}
            settings={settings}
            language={language}
            onClose={() => setActiveReceiptBill(null)}
          />
        )}
      </div>
    </div>
  );
}
