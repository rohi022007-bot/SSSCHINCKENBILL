import React, { useRef, useState } from 'react';
import {
  Settings,
  Save,
  Check,
  Store,
  Phone,
  FileText,
  MapPin,
  QrCode,
  HardDrive,
  Download,
  Upload,
  FileSpreadsheet,
  Smartphone,
  Building2,
  Plus,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import { Bill, LanguageCode, ShopSettings } from '../types';
import { DEFAULT_HOTELS, exportAllDataToFile, exportBillsToCSV, importDataFromFile } from '../utils/storage';
import { TRANSLATIONS } from '../utils/translations';

interface SettingsPageProps {
  settings: ShopSettings;
  bills: Bill[];
  hotels: string[];
  language: LanguageCode;
  onSaveSettings: (newSettings: ShopSettings) => void;
  onSaveHotels?: (hotels: string[]) => void;
  onDataRestored?: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  bills,
  hotels,
  language,
  onSaveSettings,
  onSaveHotels,
  onDataRestored,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<ShopSettings>({
    shopName: settings.shopName || '',
    phoneNumber: settings.phoneNumber || '',
    gstNumber: settings.gstNumber || '',
    address: settings.address || '',
    upiId: settings.upiId || '',
  });

  const [newHotelName, setNewHotelName] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [fileStatus, setFileStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleChange = (field: keyof ShopSettings, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddHotel = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newHotelName.trim();
    if (!trimmed) return;
    if (hotels.includes(trimmed)) {
      setFileStatus({ type: 'error', text: 'Hotel already exists in the list!' });
      setTimeout(() => setFileStatus(null), 3000);
      return;
    }
    const updated = [...hotels, trimmed];
    if (onSaveHotels) onSaveHotels(updated);
    setNewHotelName('');
    setFileStatus({ type: 'success', text: `Added "${trimmed}" to hotels!` });
    setTimeout(() => setFileStatus(null), 3000);
  };

  const handleDeleteHotel = (hotelName: string) => {
    if (hotels.length <= 1) {
      setFileStatus({ type: 'error', text: 'At least one hotel must remain in the list.' });
      setTimeout(() => setFileStatus(null), 3000);
      return;
    }
    const updated = hotels.filter((h) => h !== hotelName);
    if (onSaveHotels) onSaveHotels(updated);
    setFileStatus({ type: 'success', text: `Removed "${hotelName}"` });
    setTimeout(() => setFileStatus(null), 3000);
  };

  const handleResetDefaultHotels = () => {
    if (onSaveHotels) onSaveHotels(DEFAULT_HOTELS);
    setFileStatus({ type: 'success', text: 'Reset to standard 14 hotel names!' });
    setTimeout(() => setFileStatus(null), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 4000);
  };

  const handleExportBackup = () => {
    exportAllDataToFile();
    setFileStatus({
      type: 'success',
      text: 'Backup file saved directly to your phone storage (Downloads)!',
    });
    setTimeout(() => setFileStatus(null), 5000);
  };

  const handleExportCSV = () => {
    exportBillsToCSV(bills);
    setFileStatus({
      type: 'success',
      text: 'Sales report CSV file saved directly to your phone!',
    });
    setTimeout(() => setFileStatus(null), 5000);
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const result = await importDataFromFile(file);
    if (result.success) {
      setFileStatus({
        type: 'success',
        text: 'Backup restored successfully from phone file!',
      });
      if (onDataRestored) {
        onDataRestored();
      }
    } else {
      setFileStatus({
        type: 'error',
        text: result.message || 'Failed to restore file.',
      });
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setTimeout(() => setFileStatus(null), 6000);
  };

  return (
    <div id="page-settings" className="pb-24 pt-3 px-4 max-w-md mx-auto space-y-4">
      {/* Page Title */}
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-emerald-700" />
        <h2 className="text-base font-bold text-emerald-950">{t.settings}</h2>
      </div>

      {/* Success Notification */}
      {savedSuccess && (
        <div className="bg-emerald-600 text-white p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-md animate-in fade-in slide-in-from-top-2">
          <Check className="w-5 h-5 flex-shrink-0" />
          <span>Shop information saved successfully to phone local storage!</span>
        </div>
      )}

      {fileStatus && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-md animate-in fade-in slide-in-from-top-2 ${
            fileStatus.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
          }`}
        >
          <Check className="w-5 h-5 flex-shrink-0" />
          <span>{fileStatus.text}</span>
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

      {/* Hotel & Customer Names Management Card */}
      <div className="bg-white border border-emerald-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-emerald-100">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-700" />
            <h3 className="text-xs sm:text-sm font-bold text-emerald-950 uppercase tracking-wide">
              Hotels & Customers ({hotels.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={handleResetDefaultHotels}
            title="Reset to 14 standard hotels"
            className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset 14 Hotels</span>
          </button>
        </div>

        {/* Add New Hotel Form */}
        <form onSubmit={handleAddHotel} className="flex gap-2">
          <input
            type="text"
            value={newHotelName}
            onChange={(e) => setNewHotelName(e.target.value)}
            placeholder="Add new hotel name..."
            className="flex-1 px-3 py-2 bg-emerald-50/40 border border-emerald-300 focus:border-emerald-600 focus:bg-white rounded-xl text-xs font-semibold text-gray-900 outline-none"
          />
          <button
            type="submit"
            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all active:scale-95 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>

        {/* Hotel list chips / pills */}
        <div className="flex flex-wrap gap-1.5 pt-1 max-h-48 overflow-y-auto">
          {hotels.map((hotel) => (
            <div
              key={hotel}
              className="inline-flex items-center gap-1.5 bg-emerald-50/80 border border-emerald-200/80 px-2.5 py-1.5 rounded-xl text-xs font-bold text-emerald-950"
            >
              <span>{hotel}</span>
              <button
                type="button"
                onClick={() => handleDeleteHotel(hotel)}
                title={`Remove ${hotel}`}
                className="text-gray-400 hover:text-red-600 transition-colors p-0.5"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Local Phone Storage & File Backup Card */}
      <div className="bg-white border border-emerald-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-emerald-100">
          <Smartphone className="w-4 h-4 text-emerald-700" />
          <h3 className="text-xs sm:text-sm font-bold text-emerald-950 uppercase tracking-wide">
            Phone Local Storage & File Backup
          </h3>
        </div>

        <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3 text-xs text-emerald-900 space-y-1">
          <div className="flex items-center gap-1.5 font-bold">
            <HardDrive className="w-4 h-4 text-emerald-700" />
            <span>Device Storage Status: Active & Saved Locally</span>
          </div>
          <p className="text-[11px] text-emerald-800 leading-relaxed">
            All prices, bills, and settings are saved on this phone's local storage. No internet connection or cloud server required.
          </p>
        </div>

        {/* Action Buttons for Phone File Storage */}
        <div className="space-y-2 pt-1">
          {/* Export JSON Backup File */}
          <button
            id="btn-save-phone-backup-file"
            type="button"
            onClick={handleExportBackup}
            className="w-full py-2.5 px-3 bg-emerald-100/70 hover:bg-emerald-200/80 border border-emerald-300 text-emerald-900 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors active:scale-98"
          >
            <Download className="w-4 h-4 text-emerald-700" />
            <span>Save Backup File to Phone (.JSON)</span>
          </button>

          {/* Export CSV File */}
          <button
            id="btn-save-phone-csv-file"
            type="button"
            onClick={handleExportCSV}
            className="w-full py-2.5 px-3 bg-emerald-100/70 hover:bg-emerald-200/80 border border-emerald-300 text-emerald-900 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors active:scale-98"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Save Sales Report to Phone (.CSV)</span>
          </button>

          {/* Import JSON File */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileSelected}
              className="hidden"
              id="input-restore-phone-file"
            />
            <button
              id="btn-restore-phone-file"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 px-3 bg-white hover:bg-emerald-50 border-2 border-dashed border-emerald-300 text-emerald-800 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors active:scale-98"
            >
              <Upload className="w-4 h-4 text-emerald-700" />
              <span>Restore Data from Phone File</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
