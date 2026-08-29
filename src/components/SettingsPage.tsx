import React, { useState } from 'react';
import { Settings, Save, Check, Store, Phone, FileText, MapPin, QrCode } from 'lucide-react';
import { LanguageCode, ShopSettings } from '../types';
import { TRANSLATIONS } from '../utils/translations';

interface SettingsPageProps {
  settings: ShopSettings;
  language: LanguageCode;
  onSaveSettings: (newSettings: ShopSettings) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  language,
  onSaveSettings,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const [formData, setFormData] = useState<ShopSettings>({
    shopName: settings.shopName || '',
    phoneNumber: settings.phoneNumber || '',
    gstNumber: settings.gstNumber || '',
    address: settings.address || '',
    upiId: settings.upiId || '',
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleChange = (field: keyof ShopSettings, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 4000);
  };

  return (
    <div id="page-settings" className="pb-24 pt-3 px-4 max-w-md mx-auto">
      {/* Page Title */}
      <div className="flex items-center gap-2 mb-3">
        <Settings className="w-5 h-5 text-emerald-700" />
        <h2 className="text-base font-bold text-emerald-950">{t.settings}</h2>
      </div>

      {/* Success Notification */}
      {savedSuccess && (
        <div className="mb-4 bg-emerald-600 text-white p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-md animate-in fade-in slide-in-from-top-2">
          <Check className="w-5 h-5 flex-shrink-0" />
          <span>Shop information saved successfully to local storage!</span>
        </div>
      )}

      {/* Settings Form Card */}
      <form onSubmit={handleSubmit} className="bg-white border border-emerald-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-4">
        {/* 1. Shop Name */}
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
            <Store className="w-3.5 h-3.5 text-emerald-700" />
            <span>1. {t.shopName}</span>
          </label>
          <input
            id="setting-input-shop-name"
            type="text"
            value={formData.shopName}
            onChange={(e) => handleChange('shopName', e.target.value)}
            placeholder="e.g. GREEN FARMS CHICKEN"
            required
            className="w-full px-3.5 py-2.5 bg-emerald-50/40 border border-emerald-300 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 rounded-xl text-xs sm:text-sm font-bold text-gray-900 outline-none transition-all"
          />
          <span className="text-[10px] text-gray-400 mt-1 block">
            This name appears at the top header and on printed bills.
          </span>
        </div>

        {/* 2. Phone Number */}
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-emerald-700" />
            <span>2. {t.phoneNumber}</span>
          </label>
          <input
            id="setting-input-phone"
            type="tel"
            value={formData.phoneNumber}
            onChange={(e) => handleChange('phoneNumber', e.target.value)}
            placeholder="e.g. 9876543210"
            className="w-full px-3.5 py-2.5 bg-emerald-50/40 border border-emerald-300 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 rounded-xl text-xs sm:text-sm font-semibold text-gray-900 outline-none transition-all"
          />
        </div>

        {/* 3. GST Number */}
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-emerald-700" />
            <span>3. {t.gstNumber}</span>
          </label>
          <input
            id="setting-input-gst"
            type="text"
            value={formData.gstNumber}
            onChange={(e) => handleChange('gstNumber', e.target.value)}
            placeholder="e.g. 33AAAAA0000A1Z5"
            className="w-full px-3.5 py-2.5 bg-emerald-50/40 border border-emerald-300 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 rounded-xl text-xs sm:text-sm font-semibold text-gray-900 outline-none transition-all uppercase"
          />
        </div>

        {/* 4. Address */}
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-700" />
            <span>4. {t.address}</span>
          </label>
          <textarea
            id="setting-input-address"
            rows={2}
            value={formData.address}
            onChange={(e) => handleChange('address', e.target.value)}
            placeholder="e.g. No. 12, Market Main Road, Chicken Market"
            className="w-full px-3.5 py-2 bg-emerald-50/40 border border-emerald-300 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 rounded-xl text-xs sm:text-sm font-medium text-gray-900 outline-none transition-all resize-none"
          />
        </div>

        {/* 5. UPI ID */}
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
            <QrCode className="w-3.5 h-3.5 text-emerald-700" />
            <span>5. {t.upiId}</span>
          </label>
          <input
            id="setting-input-upi"
            type="text"
            value={formData.upiId}
            onChange={(e) => handleChange('upiId', e.target.value)}
            placeholder="e.g. greenchicken@upi"
            className="w-full px-3.5 py-2.5 bg-emerald-50/40 border border-emerald-300 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 rounded-xl text-xs sm:text-sm font-semibold text-gray-900 outline-none transition-all"
          />
        </div>

        {/* Save Button */}
        <div className="pt-2">
          <button
            id="btn-save-settings"
            type="submit"
            className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-lg shadow-emerald-700/25 flex items-center justify-center gap-2 transition-all active:scale-98"
          >
            <Save className="w-5 h-5" />
            <span>{t.save}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
