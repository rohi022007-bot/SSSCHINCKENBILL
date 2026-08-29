import React, { useState, useMemo } from 'react';
import { Bluetooth, Calculator, Check, Plus, RefreshCw, Sparkles, Building2, ShoppingBag, X } from 'lucide-react';
import { Bill, BillItem, DailyPriceRecord, LanguageCode, ProductItem, ShopSettings } from '../types';
import { getNextBillNumber, getTodayDateString } from '../utils/storage';
import { TRANSLATIONS } from '../utils/translations';

interface BillingPageProps {
  products: ProductItem[];
  dailyPrices: DailyPriceRecord | null;
  hotels: string[];
  settings: ShopSettings;
  language: LanguageCode;
  onSaveBill: (bill: Bill) => void;
  onOpenReceipt: (bill: Bill) => void;
  onNavigateToDailyPrice: () => void;
}

interface ProductBillingState {
  productId: string;
  kgInput: string;
  priceInput: string;
  isCustomManual?: boolean;
}

export const BillingPage: React.FC<BillingPageProps> = ({
  products,
  dailyPrices,
  hotels,
  settings,
  language,
  onSaveBill,
  onOpenReceipt,
  onNavigateToDailyPrice,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const todayStr = getTodayDateString();

  // Hotel Selection State
  const [selectedHotel, setSelectedHotel] = useState<string>(hotels[0] || 'Aromake Restaurant');
  const [customHotelInput, setCustomHotelInput] = useState<string>('');
  const [isCustomHotel, setIsCustomHotel] = useState<boolean>(false);

  // Billing items input state: map of productId -> { kgInput, priceInput }
  const [billingInputs, setBillingInputs] = useState<Record<string, ProductBillingState>>({});

  // Active quick filter / search
  const [searchTerm, setSearchTerm] = useState('');

  // Active rate helper
  const getProductRate = (product: ProductItem): number => {
    if (dailyPrices && dailyPrices.prices[product.id] !== undefined) {
      return dailyPrices.prices[product.id];
    }
    return product.pricePerKg || 0;
  };

  // Synchronized inputs handler
  const handleKgChange = (productId: string, value: string) => {
    // Only numbers and optional decimal
    if (value !== '' && !/^\d*\.?\d*$/.test(value)) return;

    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const rate = getProductRate(product);

    let calcPrice = '';
    if (value !== '' && !isNaN(parseFloat(value)) && rate > 0) {
      const calculated = parseFloat(value) * rate;
      calcPrice = Math.round(calculated).toString();
    }

    setBillingInputs((prev) => ({
      ...prev,
      [productId]: {
        productId,
        kgInput: value,
        priceInput: calcPrice,
      },
    }));
  };

  const handlePriceChange = (productId: string, value: string) => {
    // Only numbers and optional decimal
    if (value !== '' && !/^\d*\.?\d*$/.test(value)) return;

    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const rate = getProductRate(product);

    let calcKg = '';
    if (value !== '' && !isNaN(parseFloat(value)) && rate > 0) {
      const calculated = parseFloat(value) / rate;
      calcKg = calculated.toFixed(2);
    }

    setBillingInputs((prev) => ({
      ...prev,
      [productId]: {
        productId,
        kgInput: calcKg,
        priceInput: value,
      },
    }));
  };

  // Quick weight addition helper
  const handleQuickWeightAdd = (productId: string, addedKg: number) => {
    const current = billingInputs[productId]?.kgInput || '0';
    const currentKg = parseFloat(current) || 0;
    const newKg = Math.max(0, currentKg + addedKg);
    handleKgChange(productId, newKg === 0 ? '' : newKg.toFixed(2));
  };

  const handleClearItem = (productId: string) => {
    setBillingInputs((prev) => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
  };

  // Calculate bill items
  const activeBillItems: BillItem[] = useMemo(() => {
    const items: BillItem[] = [];
    products.forEach((product) => {
      const state = billingInputs[product.id];
      if (!state) return;
      const kg = parseFloat(state.kgInput || '0');
      const amount = parseFloat(state.priceInput || '0');
      const rate = getProductRate(product);

      if (kg > 0 && amount > 0) {
        items.push({
          productId: product.id,
          productName: product.name,
          pricePerKg: rate,
          kg,
          amount,
        });
      }
    });
    return items;
  }, [billingInputs, products, dailyPrices]);

  const totalKg = useMemo(() => {
    return activeBillItems.reduce((sum, item) => sum + item.kg, 0);
  }, [activeBillItems]);

  const totalAmount = useMemo(() => {
    return activeBillItems.reduce((sum, item) => sum + item.amount, 0);
  }, [activeBillItems]);

  // Handle Complete Bill Creation
  const handleCreateBill = (triggerBluetooth = false) => {
    if (activeBillItems.length === 0) {
      alert('Please enter weight (KG) or price for at least one chicken product.');
      return;
    }

    const currentHotel = isCustomHotel
      ? customHotelInput.trim() || 'Aromake Hotel'
      : selectedHotel;

    const newBill: Bill = {
      id: 'bill_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      billNumber: getNextBillNumber(),
      date: todayStr,
      createdAt: new Date().toISOString(),
      hotelName: currentHotel,
      items: activeBillItems,
      totalKg,
      totalAmount,
    };

    // Save locally
    onSaveBill(newBill);

    // Reset current form inputs
    setBillingInputs({});

    // Open receipt modal / bluetooth print
    onOpenReceipt(newBill);
  };

  const handleClearAll = () => {
    setBillingInputs({});
  };

  const filteredProducts = useMemo(() => {
    if (!searchTerm.trim()) return products;
    return products.filter((p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  return (
    <div id="page-billing" className="pb-28 pt-2 px-4 max-w-md mx-auto">
      {/* Missing Daily Prices Banner */}
      {!dailyPrices && (
        <div className="mb-3 bg-amber-50 border border-amber-300 rounded-2xl p-3 flex items-center justify-between gap-2 shadow-xs">
          <div className="text-xs text-amber-900">
            <span className="font-bold">Notice:</span> Daily rates not set for today.
          </div>
          <button
            type="button"
            onClick={onNavigateToDailyPrice}
            className="text-xs font-bold text-emerald-800 bg-white border border-emerald-300 hover:bg-emerald-50 px-2.5 py-1 rounded-xl shadow-xs"
          >
            Set Daily Price
          </button>
        </div>
      )}

      {/* Hotel Selection Section (Aromake Functionality) */}
      <div className="bg-white border border-emerald-200 rounded-3xl p-3.5 shadow-xs mb-3.5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-950 uppercase tracking-wide">
            <Building2 className="w-4 h-4 text-emerald-700" />
            <span>{t.selectHotel}</span>
          </div>

          {/* Quick "Aromake" preset button */}
          <button
            id="quick-aromake-select-btn"
            type="button"
            onClick={() => {
              setIsCustomHotel(false);
              setSelectedHotel('Aromake Restaurant');
            }}
            className="px-2.5 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 rounded-xl text-xs font-extrabold flex items-center gap-1 transition-all active:scale-95 shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>{t.aromake}</span>
          </button>
        </div>

        {/* Quick Hotel chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-none">
          {hotels.map((hotel) => {
            const isSelected = !isCustomHotel && selectedHotel === hotel;
            return (
              <button
                key={hotel}
                type="button"
                onClick={() => {
                  setIsCustomHotel(false);
                  setSelectedHotel(hotel);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-emerald-700 text-white shadow-xs scale-102'
                    : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100/80 border border-emerald-200/60'
                }`}
              >
                {hotel}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setIsCustomHotel(true)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              isCustomHotel
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
            }`}
          >
            + Other Hotel
          </button>
        </div>

        {/* Custom Hotel Input if selected */}
        {isCustomHotel && (
          <div className="mt-2.5 pt-2 border-t border-emerald-100">
            <input
              id="custom-hotel-text-input"
              type="text"
              value={customHotelInput}
              onChange={(e) => setCustomHotelInput(e.target.value)}
              placeholder="Enter customer / hotel name (e.g. Aromake Biriyani)"
              className="w-full px-3.5 py-2 bg-emerald-50/50 border border-emerald-300 rounded-xl text-xs font-bold text-gray-900 outline-none focus:border-emerald-600 focus:bg-white"
              autoFocus
            />
          </div>
        )}
      </div>

      {/* Products Section Header */}
      <div className="flex items-center justify-between mb-2.5 px-1">
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-950 uppercase tracking-wide">
          <ShoppingBag className="w-4 h-4 text-emerald-700" />
          <span>Chicken Products ({products.length})</span>
        </div>

        {activeBillItems.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="text-[11px] font-bold text-gray-500 hover:text-red-600 flex items-center gap-1 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Product Billing Cards with Synchronized KG & Price Inputs */}
      <div className="space-y-2.5">
        {filteredProducts.map((product) => {
          const rate = getProductRate(product);
          const currentKg = billingInputs[product.id]?.kgInput || '';
          const currentPrice = billingInputs[product.id]?.priceInput || '';
          const isItemActive = parseFloat(currentKg) > 0 || parseFloat(currentPrice) > 0;

          return (
            <div
              key={product.id}
              id={`billing-card-${product.id}`}
              className={`bg-white rounded-2xl p-3 transition-all border ${
                isItemActive
                  ? 'border-emerald-500 shadow-sm ring-1 ring-emerald-500/20 bg-emerald-50/20'
                  : 'border-emerald-200/80 hover:border-emerald-300 shadow-xs'
              }`}
            >
              {/* Product Title and Rate Badge */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                    {product.name}
                  </h4>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-extrabold flex-shrink-0">
                    ₹{rate}/kg
                  </span>
                </div>

                {isItemActive && (
                  <button
                    type="button"
                    onClick={() => handleClearItem(product.id)}
                    className="text-gray-400 hover:text-red-500 p-1 rounded-lg"
                    title="Clear item"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Automatic Calculation Input Fields: KG and PRICE */}
              <div className="grid grid-cols-2 gap-2 mb-2">
                {/* KG Input */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase mb-0.5">
                    {t.kg}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id={`input-kg-${product.id}`}
                      type="text"
                      inputMode="decimal"
                      value={currentKg}
                      onChange={(e) => handleKgChange(product.id, e.target.value)}
                      placeholder="0.00"
                      className="w-full px-3 py-2 bg-white border border-gray-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 rounded-xl text-xs sm:text-sm font-bold text-gray-900 outline-none transition-all shadow-inner"
                    />
                    <span className="absolute right-2 text-[10px] font-bold text-gray-400">
                      KG
                    </span>
                  </div>
                </div>

                {/* Price Input */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase mb-0.5">
                    {t.price}
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-2.5 text-xs font-bold text-emerald-700">
                      ₹
                    </span>
                    <input
                      id={`input-price-${product.id}`}
                      type="text"
                      inputMode="decimal"
                      value={currentPrice}
                      onChange={(e) => handlePriceChange(product.id, e.target.value)}
                      placeholder="0"
                      className="w-full pl-6 pr-2 py-2 bg-white border border-gray-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 rounded-xl text-xs sm:text-sm font-bold text-gray-900 outline-none transition-all shadow-inner text-right"
                    />
                  </div>
                </div>
              </div>

              {/* Touch-Friendly Quick Weight Stepper Buttons */}
              <div className="flex items-center gap-1.5 pt-1 border-t border-gray-100 overflow-x-auto scrollbar-none">
                <span className="text-[10px] font-medium text-gray-400 pl-0.5">Quick:</span>
                {[0.5, 1, 2, 5].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => handleQuickWeightAdd(product.id, w)}
                    className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-lg transition-colors active:scale-95 border border-emerald-200/50"
                  >
                    +{w}kg
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Fixed Bottom Total & Actions Bar */}
      <div className="mt-4 sticky bottom-20 z-20 bg-white/95 backdrop-blur-md border border-emerald-300 rounded-3xl p-3.5 shadow-xl">
        {/* Bill Summary */}
        <div className="flex items-center justify-between mb-3 px-1">
          <div>
            <span className="text-[11px] font-bold uppercase text-gray-500 block">
              {t.totalKg}
            </span>
            <span className="text-base sm:text-lg font-extrabold text-emerald-950">
              {totalKg.toFixed(2)} KG
            </span>
          </div>

          <div className="text-right">
            <span className="text-[11px] font-bold uppercase text-gray-500 block">
              {t.totalAmount}
            </span>
            <span className="text-lg sm:text-xl font-extrabold text-emerald-700">
              ₹{Math.round(totalAmount).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Action Buttons: Create Bill and Bluetooth Print */}
        <div className="grid grid-cols-2 gap-2">
          {/* Create & Save Bill */}
          <button
            id="btn-create-bill"
            type="button"
            onClick={() => handleCreateBill(false)}
            disabled={activeBillItems.length === 0}
            className="py-3 px-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md flex items-center justify-center gap-1.5 transition-all active:scale-98"
          >
            <Check className="w-4 h-4" />
            <span>{t.createBill}</span>
          </button>

          {/* Bluetooth Print Button */}
          <button
            id="btn-bluetooth-billing-print"
            type="button"
            onClick={() => handleCreateBill(true)}
            disabled={activeBillItems.length === 0}
            className="py-3 px-3 bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md flex items-center justify-center gap-1.5 transition-all active:scale-98"
          >
            <Bluetooth className="w-4 h-4" />
            <span>{t.bluetoothPrint}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
