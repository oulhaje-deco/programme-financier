import React from 'react';
import {
  BarChart3,
  Bell,
  BellRing,
  Eye,
  EyeOff,
  Globe,
  Landmark,
  Moon,
  PieChart,
  PiggyBank,
  Receipt,
  Scale,
  Settings,
  Sun,
  Wallet,
} from 'lucide-react';
import { AppLanguage, PageId } from '../types';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  getLanguageDir,
} from '../utils/i18n';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';

interface LayoutShellProps {
  activePage: PageId;
  language: AppLanguage;
  hideAmounts: boolean;
  isDarkTheme: boolean;
  onChangeLanguage: (lang: AppLanguage) => void;
  onToggleHideAmounts: () => void;
  onToggleTheme: () => void;
  onNavigate: (page: PageId) => void;
  toast: string | null;
  onDismissToast: () => void;
  children: React.ReactNode;
}

export const LayoutShell: React.FC<LayoutShellProps> = ({
  activePage,
  language,
  hideAmounts,
  isDarkTheme,
  onChangeLanguage,
  onToggleHideAmounts,
  onToggleTheme,
  onNavigate,
  toast,
  onDismissToast,
  children,
}) => {
  const t = TRANSLATIONS[language];
  const isRtl = getLanguageDir(language) === 'rtl';

  const sidebarItems: {
    id: PageId;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'income', label: t.sidebar.income, subtitle: t.sidebar.incomeSub, icon: Wallet },
    { id: 'wallets', label: t.sidebar.wallets, subtitle: t.sidebar.walletsSub, icon: Landmark },
    { id: 'split', label: t.sidebar.split, subtitle: t.sidebar.splitSub, icon: PieChart },
    { id: 'expenses', label: t.sidebar.expenses, subtitle: t.sidebar.expensesSub, icon: Receipt },
    { id: 'reports', label: t.sidebar.reports, subtitle: t.sidebar.reportsSub, icon: BarChart3 },
    { id: 'reality', label: t.sidebar.reality, subtitle: t.sidebar.realitySub, icon: Scale },
    { id: 'savings', label: t.sidebar.savings, subtitle: t.sidebar.savingsSub, icon: PiggyBank },
    { id: 'alerts', label: t.sidebar.alerts, subtitle: t.sidebar.alertsSub, icon: Bell },
    { id: 'alert-settings', label: t.sidebar.alertSettings, subtitle: t.sidebar.alertSettingsSub, icon: BellRing },
    { id: 'settings', label: t.sidebar.settings, subtitle: t.sidebar.settingsSub, icon: Settings },
  ];

  const mobileTabs: {
    id: PageId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    matchPages?: PageId[];
  }[] = [
    { id: 'income', label: t.mobileTabs.income, icon: Wallet },
    { id: 'split', label: t.mobileTabs.split, icon: PieChart },
    { id: 'expenses', label: t.mobileTabs.expenses, icon: Receipt },
    { id: 'reports', label: t.mobileTabs.reports, icon: BarChart3, matchPages: ['reports', 'reality'] },
    { id: 'savings', label: t.mobileTabs.savings, icon: PiggyBank, matchPages: ['savings', 'challenge'] },
  ];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#F9F4EB] text-[#132A22] flex flex-col lg:flex-row"
    >
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#0F3D2E] text-[#F9F4EB] border-[#C9A86A]/60 sticky top-0 h-screen ${
          isRtl ? 'border-l' : 'border-r'
        }`}
      >
        <div className="px-6 py-6 border-b border-[#C9A86A]/35">
          <button
            type="button"
            onClick={() => onNavigate('income')}
            className={`flex items-center gap-3 w-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] rounded-lg ${
              isRtl ? 'text-right' : 'text-left'
            }`}
          >
            <div className="w-10 h-10 rounded-xl border border-[#C9A86A] bg-[#0A2B20] flex items-center justify-center text-[#C9A86A] shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 3L20 12L12 21L4 12L12 3Z" />
                <path d="M12 7L16 12L12 17L8 12L12 7Z" />
              </svg>
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-[#F9F4EB] truncate">
              {t.appName}
            </span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activePage === item.id ||
              (item.id === 'savings' && activePage === 'challenge');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] ${
                  isRtl ? 'text-right' : 'text-left'
                } ${
                  isActive
                    ? 'bg-[#C9A86A] text-[#0F3D2E] font-bold'
                    : 'text-[#F9F4EB]/85 hover:bg-[#17523E] hover:text-[#FFFDF9]'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-tight whitespace-nowrap truncate">
                    {item.label}
                  </span>
                  <span
                    className={`block text-[11px] leading-tight mt-0.5 truncate ${
                      isActive ? 'text-[#0F3D2E]/80 font-medium' : 'text-[#E8D8B5]/65'
                    }`}
                  >
                    {item.subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-[#C9A86A]/30 space-y-2.5">
          <PWAInstallButton variant="sidebar" />
          <p className="text-xs text-[#E8D8B5]/80 text-center">{t.appTagline}</p>
        </div>
      </aside>

      {/* Mobile Compact Sticky Top Bar (48px) */}
      <header className="lg:hidden sticky top-0 z-30 h-12 bg-[#0F3D2E] text-[#F9F4EB] border-b border-[#C9A86A]/70 px-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigate('income')}
          className="font-display text-sm sm:text-base font-bold tracking-tight whitespace-nowrap truncate min-w-0 text-[#F9F4EB]"
        >
          {t.appName}
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <PWAInstallButton variant="header" />
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={t.settings.themeToggleQuick}
            title={t.settings.themeToggleQuick}
            className="min-h-[34px] px-2 rounded-lg flex items-center justify-center border border-[#C9A86A]/65 text-[#F5ECDA] hover:bg-[#17523E] transition-colors shrink-0"
          >
            {isDarkTheme ? (
              <Sun className="w-3.5 h-3.5 shrink-0 text-[#C9A86A]" />
            ) : (
              <Moon className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            aria-label={t.navAlertsBtn}
            className={`min-h-[34px] px-2 rounded-lg flex items-center gap-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activePage === 'alerts'
                ? 'bg-[#C9A86A] text-[#0F3D2E]'
                : 'border border-[#C9A86A]/65 text-[#F5ECDA] hover:bg-[#17523E]'
            }`}
          >
            <Bell className="w-3.5 h-3.5 shrink-0" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label={t.navSettings}
            className={`min-h-[34px] px-2 rounded-lg flex items-center gap-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activePage === 'settings'
                ? 'bg-[#C9A86A] text-[#0F3D2E]'
                : 'border border-[#C9A86A]/65 text-[#F5ECDA] hover:bg-[#17523E]'
            }`}
          >
            <Settings className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </header>

      {/* Main Content Area with Thin Gold Frame on Every Page */}
      <main className="flex-1 min-w-0 p-3 sm:p-5 lg:p-7 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto gold-frame rounded-2xl bg-[#F9F4EB] p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-8rem)] lg:min-h-[calc(100vh-3.5rem)] relative">
          {/* Top App Controls Row: Page Switcher + Language + Privacy + Settings */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Switcher between المداخيل and شحال عندي؟ */}
            <div
              role="tablist"
              aria-label={`${t.navIncomeTab} / ${t.navWalletsTab}`}
              className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#EFE2C6]/65 border border-[#C9A86A]/55 sm:max-w-sm w-full sm:w-auto sm:min-w-[270px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activePage === 'income'}
                onClick={() => onNavigate('income')}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                  activePage === 'income'
                    ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]'
                    : 'text-[#0F3D2E] hover:bg-[#FFFDF9]/80'
                }`}
              >
                <Wallet className="w-4 h-4 shrink-0" />
                <span>{t.navIncomeTab}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activePage === 'wallets'}
                onClick={() => onNavigate('wallets')}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                  activePage === 'wallets'
                    ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]'
                    : 'text-[#0F3D2E] hover:bg-[#FFFDF9]/80'
                }`}
              >
                <Landmark className="w-4 h-4 shrink-0" />
                <span>{t.navWalletsTab}</span>
              </button>
            </div>

            {/* Global Language Switcher, Hide Amounts Toggle, and Settings Icon */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
              <label className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#FFFDF9] border border-[#C9A86A]/65 text-[#0F3D2E] text-xs font-semibold">
                <Globe className="w-4 h-4 text-[#9E7B3B] shrink-0" />
                <select
                  aria-label={t.settings.languageTitle}
                  value={language}
                  onChange={(e) => onChangeLanguage(e.target.value as AppLanguage)}
                  className="bg-transparent text-xs font-bold text-[#0F3D2E] focus:outline-none cursor-pointer"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={t.settings.themeToggleQuick}
                  title={t.settings.themeToggleQuick}
                  className={`min-h-[40px] w-10 rounded-xl border inline-flex items-center justify-center transition-colors shrink-0 ${
                    isDarkTheme
                      ? 'bg-[#0F3D2E] text-[#C9A86A] border-[#C9A86A]'
                      : 'bg-[#FFFDF9] text-[#0F3D2E] border-[#C9A86A]/65 hover:bg-[#EFE2C6]/65'
                  }`}
                >
                  {isDarkTheme ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onToggleHideAmounts}
                  aria-label={hideAmounts ? t.showAmounts : t.hideAmounts}
                  title={hideAmounts ? t.showAmounts : t.hideAmounts}
                  className={`min-h-[40px] w-10 rounded-xl border inline-flex items-center justify-center transition-colors shrink-0 ${
                    hideAmounts
                      ? 'bg-[#0F3D2E] text-[#C9A86A] border-[#C9A86A]'
                      : 'bg-[#FFFDF9] text-[#0F3D2E] border-[#C9A86A]/65 hover:bg-[#EFE2C6]/65'
                  }`}
                >
                  {hideAmounts ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  aria-label={t.navSettings}
                  title={t.navSettings}
                  className={`min-h-[40px] px-3 rounded-xl border inline-flex items-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    activePage === 'settings'
                      ? 'bg-[#0F3D2E] text-[#F9F4EB] border-[#C9A86A]'
                      : 'bg-[#FFFDF9] text-[#0F3D2E] border-[#C9A86A]/65 hover:bg-[#EFE2C6]/65'
                  }`}
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">{t.navSettings}</span>
                </button>
              </div>
            </div>
          </div>

          {children}
        </div>
      </main>

      {/* Mobile Fixed Bottom Tab Bar (60px) */}
      <nav
        aria-label={t.appName}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] pb-safe bg-[#0F3D2E] border-t border-[#C9A86A]/70 grid grid-cols-5 items-center"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.matchPages
            ? tab.matchPages.includes(activePage)
            : activePage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive ? 'text-[#C9A86A]' : 'text-[#F9F4EB]/75 hover:text-[#F9F4EB]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A] px-5 py-2.5 rounded-xl shadow-lg text-sm font-medium flex items-center gap-3 max-w-[92vw]"
        >
          <span className="truncate">{toast}</span>
          <button
            type="button"
            onClick={onDismissToast}
            className="text-[#C9A86A] text-xs font-bold whitespace-nowrap shrink-0 hover:underline"
          >
            {t.close}
          </button>
        </div>
      )}
      <OfflineIndicator />
    </div>
  );
};
