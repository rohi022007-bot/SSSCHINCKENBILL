import React, { useState } from 'react';
import { Calendar, Globe, Store } from 'lucide-react';
import { LanguageCode, ShopSettings } from '../types';
import { formatDisplayDate, getTodayDateString } from '../utils/storage';
import { TRANSLATIONS } from '../utils/translations';

interface AppHeaderProps {
  settings: ShopSettings;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  settings,
  language,
  onLanguageChange,
}) => {
  const [showLangMenu, setShowLangMenu] = useState(false);
  const todayStr = getTodayDateString();
  const displayDate = formatDisplayDate(todayStr);
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const languages: { code: LanguageCode; label: string; native: string }[] = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  ];

  const currentLangObj = languages.find((l) => l.code === language) || languages[0];

  return (
    <header id="app-header" className="relative bg-emerald-700 text-white shadow-md rounded-b-3xl px-4 pt-3.5 pb-4.5 z-30">
      <div className="flex items-center justify-between gap-2">
        {/* Company Name */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
            <Store className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-white truncate uppercase drop-shadow-xs">
              {settings.shopName || 'CHICKEN BILLING'}
            </h1>
            <p className="text-xs text-emerald-100 font-medium truncate">
              {settings.address ? settings.address : 'Poultry & Meat Supply'}
            </p>
          </div>
        </div>

        {/* Language & Date Actions */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Language Selector */}
          <div className="relative">
            <button
              id="language-selector-btn"
              type="button"
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center gap-1 bg-white/15 hover:bg-white/25 active:scale-95 text-white px-2.5 py-1.5 rounded-xl text-xs font-semibold backdrop-blur-xs transition-all border border-white/20"
              title={t.language}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{currentLangObj.native}</span>
            </button>

            {showLangMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowLangMenu(false)}
                />
                <div className="absolute right-0 mt-1.5 w-36 bg-white rounded-2xl shadow-xl border border-emerald-100 py-1.5 z-50 text-gray-800">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 border-b border-emerald-50">
                    {t.language}
                  </div>
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        onLanguageChange(lang.code);
                        setShowLangMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between transition-colors ${
                        language === lang.code
                          ? 'bg-emerald-50 text-emerald-700 font-bold'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <span>{lang.native}</span>
                      <span className="text-[10px] text-gray-400">({lang.label})</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Date Badge */}
          <div
            id="header-date-badge"
            className="flex items-center gap-1 bg-emerald-800/60 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-white border border-emerald-600/60 shadow-inner"
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-200" />
            <span className="whitespace-nowrap">{displayDate}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
