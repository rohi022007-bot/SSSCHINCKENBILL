import React, { useState } from 'react';
import { Bluetooth, Printer, X, Check, AlertCircle, Download } from 'lucide-react';
import { Bill, LanguageCode, ShopSettings } from '../types';
import { printViaBluetooth } from '../utils/bluetoothPrinter';
import { formatDisplayDate, saveReceiptAsTextFile } from '../utils/storage';
import { TRANSLATIONS } from '../utils/translations';

interface ReceiptModalProps {
  bill: Bill | null;
  settings: ShopSettings;
  language: LanguageCode;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  bill,
  settings,
  language,
  onClose,
}) => {
  const [isPrinting, setIsPrinting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  if (!bill) return null;

  const handleBluetoothPrint = async () => {
    setIsPrinting(true);
    setStatusMessage({ type: 'info', text: 'Connecting to Bluetooth Printer...' });
    try {
      const result = await printViaBluetooth(bill, settings);
      if (result.success) {
        setStatusMessage({ type: 'success', text: result.message });
      } else {
        setStatusMessage({ type: 'error', text: result.message });
      }
    } catch (e: any) {
      setStatusMessage({ type: 'error', text: e.message || 'Printing failed' });
    } finally {
      setIsPrinting(false);
    }
  };

  const handleBrowserPrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-emerald-100">
        {/* Modal Top Bar */}
        <div className="bg-emerald-700 text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5" />
            <h3 className="font-bold text-base tracking-wide">
              {t.printReceipt} - #{bill.billNumber}
            </h3>
          </div>
          <button
            id="close-receipt-modal-btn"
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Toast inside Modal */}
        {statusMessage && (
          <div
            className={`mx-4 mt-3 p-3 rounded-2xl text-xs font-medium flex items-center gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : statusMessage.type === 'error'
                ? 'bg-amber-50 text-amber-900 border border-amber-200'
                : 'bg-emerald-100/70 text-emerald-900 border border-emerald-200'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            )}
            <span className="flex-1">{statusMessage.text}</span>
          </div>
        )}

        {/* Receipt Content Area (Scrollable & Printable) */}
        <div className="p-4 overflow-y-auto flex-1">
          <div
            id="printable-thermal-receipt"
            className="bg-white border-2 border-dashed border-emerald-300 rounded-2xl p-4 font-mono text-xs text-gray-900 shadow-inner"
          >
            {/* Header */}
            <div className="text-center pb-3 border-b border-gray-300">
              <h2 className="font-extrabold text-sm sm:text-base uppercase tracking-wider text-emerald-900 font-sans">
                {settings.shopName || 'CHICKEN CENTER'}
              </h2>
              {settings.address && (
                <p className="text-[11px] text-gray-600 mt-0.5">{settings.address}</p>
              )}
              {settings.phoneNumber && (
                <p className="text-[11px] text-gray-600">Ph: {settings.phoneNumber}</p>
              )}
              {settings.gstNumber && (
                <p className="text-[10px] text-gray-500">GST: {settings.gstNumber}</p>
              )}
            </div>

            {/* Bill Details */}
            <div className="py-2.5 border-b border-gray-300 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="font-semibold text-gray-700">Bill No:</span>
                <span className="font-bold text-emerald-800">#{bill.billNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span>{formatDisplayDate(bill.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Hotel:</span>
                <span className="font-bold text-gray-900 truncate max-w-[170px]">{bill.hotelName}</span>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="py-2 border-b border-gray-300">
              <div className="grid grid-cols-12 text-[10px] font-bold text-emerald-900 pb-1 border-b border-gray-200 uppercase">
                <div className="col-span-5">Item</div>
                <div className="col-span-2 text-right">Kg</div>
                <div className="col-span-2 text-right">Rate</div>
                <div className="col-span-3 text-right">Amt (₹)</div>
              </div>
              <div className="divide-y divide-gray-100 py-1">
                {bill.items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 text-[11px] py-1 items-center">
                    <div className="col-span-5 truncate font-medium text-gray-800">
                      {item.productName}
                    </div>
                    <div className="col-span-2 text-right text-gray-600">
                      {item.kg.toFixed(2)}
                    </div>
                    <div className="col-span-2 text-right text-gray-500">
                      {Math.round(item.pricePerKg)}
                    </div>
                    <div className="col-span-3 text-right font-semibold text-gray-900">
                      ₹{Math.round(item.amount)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary Totals */}
            <div className="pt-2.5 pb-2 space-y-1.5 border-b border-gray-300">
              <div className="flex justify-between text-xs font-semibold text-gray-700">
                <span>Total Quantity:</span>
                <span>{bill.totalKg.toFixed(2)} KG</span>
              </div>
              <div className="flex justify-between text-sm sm:text-base font-bold text-emerald-800 pt-1">
                <span>GRAND TOTAL:</span>
                <span>₹{Math.round(bill.totalAmount).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-3 text-center space-y-1 text-[10px] text-gray-600">
              {settings.upiId && (
                <p className="font-semibold text-emerald-800">UPI: {settings.upiId}</p>
              )}
              <p className="italic">Thank you! Visit again.</p>
            </div>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="p-4 bg-emerald-50/50 border-t border-emerald-100 flex flex-col gap-2">
          {/* Bluetooth Print Button */}
          <button
            id="modal-bluetooth-print-btn"
            type="button"
            onClick={handleBluetoothPrint}
            disabled={isPrinting}
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-md transition-all touch-manipulation"
          >
            <Bluetooth className="w-5 h-5" />
            <span>{isPrinting ? 'Printing...' : t.bluetoothPrint}</span>
          </button>

          {/* Browser / Thermal System Print & Save File */}
          <div className="grid grid-cols-2 gap-2">
            <button
              id="modal-system-print-btn"
              type="button"
              onClick={handleBrowserPrint}
              className="py-2.5 px-3 bg-white hover:bg-emerald-50 border-2 border-emerald-600 text-emerald-700 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
            >
              <Printer className="w-4 h-4" />
              <span>{t.printReceipt}</span>
            </button>

            <button
              id="modal-save-file-btn"
              type="button"
              onClick={() => {
                saveReceiptAsTextFile(bill, settings);
                setStatusMessage({ type: 'success', text: `Saved bill file to phone: Bill_${bill.billNumber}_${bill.date}.txt` });
              }}
              className="py-2.5 px-3 bg-white hover:bg-emerald-50 border-2 border-emerald-600 text-emerald-700 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
            >
              <Download className="w-4 h-4" />
              <span>Save File</span>
            </button>
          </div>

          <button
            id="modal-close-action-btn"
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-2xl font-bold text-xs flex items-center justify-center transition-colors touch-manipulation"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
