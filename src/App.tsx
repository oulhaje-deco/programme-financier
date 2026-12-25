import { useCallback, useEffect, useState } from 'react';
import {
  AppData,
  AppLanguage,
  AppSettings,
  EMPTY_APP_DATA,
  ExpenseEntry,
  IncomeEntry,
  PageId,
  SavingsChallenge,
  SplitRatios,
  WalletAccount,
  WalletTransfer,
  WhatsAppAlertSettings,
} from './types';
import {
  addDaysToISO,
  buildAllWhatsAppPreviews,
  formatMoney,
  generateChallengeSquares,
  getCurrentMonthKey,
  getTodayISO,
  setDisplayPrefs,
} from './utils/finance';
import { TRANSLATIONS, getLanguageDir } from './utils/i18n';
import { getSystemPrefersDark, resolveIsDarkTheme } from './utils/theme';
import { syncWhatsAppSchedule } from './utils/whatsappApi';
import {
  createSampleFreelanceData,
  loadAppData,
  saveAppData,
  saveWeeklySnapshot,
} from './utils/storage';
import { LayoutShell } from './components/LayoutShell';
import { IncomePage } from './components/IncomePage';
import { WalletsPage } from './components/WalletsPage';
import { SplitPage } from './components/SplitPage';
import { ExpensesPage } from './components/ExpensesPage';
import { ReportsPage } from './components/ReportsPage';
import { RealityPage } from './components/RealityPage';
import { SavingsPage } from './components/SavingsPage';
import { ChallengeGridPage } from './components/ChallengeGridPage';
import { WhatsAppAlertsPage } from './components/WhatsAppAlertsPage';
import { SettingsPage } from './components/SettingsPage';
import { PinLockScreen } from './components/PinLockScreen';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [activePage, setActivePage] = useState<PageId>('income');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthKey());
  const [openRatioEditorOnSplit, setOpenRatioEditorOnSplit] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    const initial = loadAppData();
    return Boolean(initial.settings.security.pinEnabled);
  });
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    getSystemPrefersDark(),
  );
  const [themeNowTick, setThemeNowTick] = useState<number>(() => Date.now());

  // Synchronously apply display preferences so formatMoney works globally on every page
  setDisplayPrefs({
    currency: data.settings.currency,
    hideAmounts: data.settings.security.hideAmounts,
    language: data.settings.language,
  });

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  // Listen to phone system dark/light preference changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    setSystemPrefersDark(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Periodically check clock when auto theme uses manual schedule
  useEffect(() => {
    if (data.settings.theme !== 'auto' || data.settings.themeSchedule.followSystem) {
      return;
    }
    setThemeNowTick(Date.now());
    const id = window.setInterval(() => setThemeNowTick(Date.now()), 30_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') setThemeNowTick(Date.now());
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [data.settings.theme, data.settings.themeSchedule.followSystem]);

  const isDarkTheme = resolveIsDarkTheme(
    data.settings,
    new Date(themeNowTick),
    systemPrefersDark,
  );

  // Sync language, direction, and resolved dark/light theme on <html>
  useEffect(() => {
    const lang = data.settings.language;
    document.documentElement.lang = lang;
    document.documentElement.dir = getLanguageDir(lang);
    document.documentElement.classList.toggle('dark-theme', isDarkTheme);
  }, [data.settings.language, isDarkTheme]);

  // Auto-lock when user leaves the app/tab
  useEffect(() => {
    const handleVisibility = () => {
      if (
        document.visibilityState === 'hidden' &&
        data.settings.security.pinEnabled &&
        data.settings.security.autoLockOnLeave
      ) {
        setIsLocked(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [data.settings.security.pinEnabled, data.settings.security.autoLockOnLeave]);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  const pushBrowserNotification = useCallback(
    (body: string) => {
      try {
        if (
          data.settings.notifications.enabled &&
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          new Notification(TRANSLATIONS[data.settings.language].appName, { body });
        }
      } catch {
        // Ignore notification errors in restricted contexts
      }
    },
    [data.settings.notifications.enabled, data.settings.language],
  );

  // Month-start split reminder
  useEffect(() => {
    const { notifications, language } = data.settings;
    if (!notifications.enabled || !notifications.onMonthStart) return;
    const today = getTodayISO();
    const dayOfMonth = Number(today.slice(8, 10));
    const monthKey = today.slice(0, 7);
    if (dayOfMonth <= 3 && notifications.lastMonthReminderKey !== monthKey) {
      const msg = TRANSLATIONS[language].settings.monthReminderAlert;
      notify(msg);
      pushBrowserNotification(msg);
      setData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          notifications: {
            ...prev.settings.notifications,
            lastMonthReminderKey: monthKey,
          },
        },
      }));
    }
  }, [data.settings, notify, pushBrowserNotification]);

  // Weekly automatic internal backup snapshot
  useEffect(() => {
    if (!data.settings.backup.weeklyAutoBackup) return;
    const last = data.settings.backup.lastWeeklySnapshotAt;
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const elapsed = last ? Date.now() - new Date(last).getTime() : weekMs + 1;
    if (elapsed >= weekMs) {
      const savedAt = saveWeeklySnapshot(data);
      if (savedAt) {
        setData((prev) => ({
          ...prev,
          settings: {
            ...prev.settings,
            backup: {
              ...prev.settings.backup,
              lastWeeklySnapshotAt: savedAt,
            },
          },
        }));
      }
    }
  }, [data.settings.backup.weeklyAutoBackup, data.settings.backup.lastWeeklySnapshotAt, data]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handleOfflineReady = () => {
      notify('التطبيق جاهز للعمل بدون انترنت');
    };
    window.addEventListener('pwa-offline-ready', handleOfflineReady);
    return () =>
      window.removeEventListener('pwa-offline-ready', handleOfflineReady);
  }, [notify]);

  // Silently sync selected WhatsApp alerts to backend scheduler when online
  useEffect(() => {
    if (!data.whatsapp.phoneNumber.trim()) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    const timer = window.setTimeout(() => {
      const previews = buildAllWhatsAppPreviews(
        data.incomes,
        data.expenses,
        data.challenges,
        data.splitRatios,
      );
      void syncWhatsAppSchedule({
        phoneNumber: data.whatsapp.phoneNumber,
        settings: data.whatsapp,
        previews,
      });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [data.incomes, data.expenses, data.challenges, data.splitRatios, data.whatsapp]);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddIncome = (entry: Omit<IncomeEntry, 'id' | 'createdAt'>) => {
    const newEntry: IncomeEntry = {
      ...entry,
      id: makeId('inc'),
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      incomes: [newEntry, ...prev.incomes],
    }));
    setSelectedMonth(entry.date.slice(0, 7));
    if (data.settings.notifications.enabled && data.settings.notifications.onNewIncome) {
      const msg = `${TRANSLATIONS[data.settings.language].settings.newIncomeAlert} ${formatMoney(entry.amount)}`;
      notify(msg);
      pushBrowserNotification(msg);
    } else {
      notify('تم تسجيل الدخل وتقسيمو أوتوماتيك');
    }
  };

  const handleDeleteIncome = (id: string) => {
    setData((prev) => ({
      ...prev,
      incomes: prev.incomes.filter((i) => i.id !== id),
    }));
    notify('تم حذف الدخلة');
  };

  const handleAddExpense = (entry: Omit<ExpenseEntry, 'id' | 'createdAt'>) => {
    const newEntry: ExpenseEntry = {
      ...entry,
      id: makeId('exp'),
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      expenses: [newEntry, ...prev.expenses],
    }));
    const { notifications, language } = data.settings;
    if (
      notifications.enabled &&
      notifications.onLargeExpense &&
      entry.amount >= notifications.largeExpenseThreshold
    ) {
      const msg = `${TRANSLATIONS[language].settings.largeExpenseAlert} ${entry.title} (${formatMoney(entry.amount)})`;
      notify(msg);
      pushBrowserNotification(msg);
    } else {
      notify('تم حفظ المصروف ونقص من القسم ديالو أوتوماتيك');
    }
  };

  const handleUpdateExpense = (
    id: string,
    updated: Omit<ExpenseEntry, 'id' | 'createdAt'>,
  ) => {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, ...updated } : e)),
    }));
    notify('تم تعديل المصروف وتحديث الرصيد والأقسام أوتوماتيك');
  };

  const handleDeleteExpense = (id: string) => {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
    notify('تم حذف المصروف');
  };

  const handleAddWallet = (input: {
    name: string;
    initialBalance: number;
    color: string;
  }) => {
    const newWallet: WalletAccount = {
      id: makeId('wal'),
      name: input.name,
      initialBalance: input.initialBalance,
      color: input.color,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      wallets: [...prev.wallets, newWallet],
    }));
    notify(`تم إضافة محفظة «${newWallet.name}» بنجاح`);
  };

  const handleUpdateWallet = (
    id: string,
    input: { name: string; color: string },
  ) => {
    setData((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.id === id ? { ...w, name: input.name, color: input.color } : w,
      ),
    }));
    notify('تم تحديث المحفظة بنجاح');
  };

  const handleDeleteWallet = (id: string) => {
    setData((prev) => ({
      ...prev,
      wallets: prev.wallets.filter((w) => w.id !== id),
    }));
    notify('تم مسح المحفظة');
  };

  const handleAddTransfer = (input: {
    fromWalletId: string;
    toWalletId: string;
    amount: number;
    date: string;
    note: string;
  }) => {
    const newTransfer: WalletTransfer = {
      id: makeId('tr'),
      ...input,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      transfers: [newTransfer, ...prev.transfers],
    }));
    notify('تم التحويل بين المحافظ بنجاح');
  };

  const handleDeleteTransfer = (id: string) => {
    setData((prev) => ({
      ...prev,
      transfers: prev.transfers.filter((t) => t.id !== id),
    }));
    notify('تم حذف التحويل');
  };

  const handleSaveReflection = (monthKey: string, note: string) => {
    setData((prev) => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [monthKey]: {
          monthKey,
          improvementNote: note,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
    notify('تم حفظ خطة الإصلاح للشهر الجاي');
  };

  const handleCreateChallenge = (input: {
    name: string;
    targetAmount: number;
    durationDays: number;
    startDate: string;
  }) => {
    const newChallenge: SavingsChallenge = {
      id: makeId('ch'),
      name: input.name,
      targetAmount: input.targetAmount,
      durationDays: input.durationDays,
      startDate: input.startDate,
      endDate: addDaysToISO(input.startDate, input.durationDays),
      squares: generateChallengeSquares(input.targetAmount, Date.now()),
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      challenges: [newChallenge, ...prev.challenges],
      activeChallengeId: newChallenge.id,
    }));
    handleNavigate('challenge');
    notify(`تم إنشاء ${newChallenge.name} بـ 100 مربع`);
  };

  const handleOpenChallenge = (challengeId: string) => {
    setData((prev) => ({ ...prev, activeChallengeId: challengeId }));
    handleNavigate('challenge');
  };

  const handleToggleSquare = (challengeId: string, squareIndex: number) => {
    const today = getTodayISO();
    const target = data.challenges.find((ch) => ch.id === challengeId);
    const wasCompleted = target ? target.squares.every((s) => s.saved) : false;
    const willComplete = target
      ? target.squares.every((s) => (s.index === squareIndex ? !s.saved : s.saved))
      : false;

    setData((prev) => {
      const updated = prev.challenges.map((ch) => {
        if (ch.id !== challengeId) return ch;
        const squares = ch.squares.map((sq) => {
          if (sq.index !== squareIndex) return sq;
          const nextSaved = !sq.saved;
          return {
            ...sq,
            saved: nextSaved,
            savedDate: nextSaved ? today : undefined,
          };
        });
        return { ...ch, squares };
      });
      return { ...prev, challenges: updated };
    });

    if (target && !wasCompleted && willComplete) {
      notify(`مبروك! ساليتي ${target.name}`);
    }
  };

  const handleDeleteChallenge = (challengeId: string) => {
    setData((prev) => ({
      ...prev,
      challenges: prev.challenges.filter((c) => c.id !== challengeId),
      activeChallengeId:
        prev.activeChallengeId === challengeId ? null : prev.activeChallengeId,
    }));
    handleNavigate('savings');
    notify('تم حذف التحدي');
  };

  const handleUpdateWhatsApp = (whatsapp: WhatsAppAlertSettings) => {
    setData((prev) => ({ ...prev, whatsapp }));
  };

  const handleSaveSplitRatios = (splitRatios: SplitRatios) => {
    setData((prev) => ({ ...prev, splitRatios }));
    notify('تم حفظ نسب التقسيم الجديدة بنجاح');
  };

  const handleLoadSampleData = () => {
    const sample = createSampleFreelanceData();
    setData((prev) => ({
      ...sample,
      whatsapp: prev.whatsapp.phoneNumber ? prev.whatsapp : sample.whatsapp,
      splitRatios: prev.splitRatios,
    }));
    setSelectedMonth(getCurrentMonthKey());
    notify('تم تحميل أمثلة جاهزة لتجربة البرنامج');
  };

  const handleImportData = (imported: AppData) => {
    setData(imported);
    notify('تم استرجاع النسخة الاحتياطية بنجاح');
  };

  const handleUpdateSettings = (updater: (prev: AppSettings) => AppSettings) => {
    setData((prev) => ({
      ...prev,
      settings: updater(prev.settings),
    }));
  };

  const handleChangeLanguage = (language: AppLanguage) => {
    handleUpdateSettings((prev) => ({ ...prev, language }));
  };

  const handleToggleHideAmounts = () => {
    handleUpdateSettings((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        hideAmounts: !prev.security.hideAmounts,
      },
    }));
  };

  const handleToggleTheme = () => {
    handleUpdateSettings((prev) => ({
      ...prev,
      theme: isDarkTheme ? 'light' : 'dark',
    }));
  };

  const handleResetAllData = () => {
    setData(EMPTY_APP_DATA);
    setIsLocked(false);
    setActivePage('income');
    notify('تم مسح جميع البيانات');
  };

  const activeChallenge =
    data.challenges.find((c) => c.id === data.activeChallengeId) ??
    data.challenges[0] ??
    null;

  if (isLocked && data.settings.security.pinEnabled) {
    return (
      <PinLockScreen
        language={data.settings.language}
        pinHash={data.settings.security.pinHash}
        pinSalt={data.settings.security.pinSalt}
        biometricEnabled={data.settings.security.biometricEnabled}
        biometricCredentialId={data.settings.security.biometricCredentialId}
        onUnlock={() => setIsLocked(false)}
      />
    );
  }

  return (
    <LayoutShell
      activePage={activePage}
      language={data.settings.language}
      hideAmounts={data.settings.security.hideAmounts}
      isDarkTheme={isDarkTheme}
      onChangeLanguage={handleChangeLanguage}
      onToggleHideAmounts={handleToggleHideAmounts}
      onToggleTheme={handleToggleTheme}
      onNavigate={handleNavigate}
      toast={toast}
      onDismissToast={() => setToast(null)}
    >
      {activePage === 'income' && (
        <IncomePage
          incomes={data.incomes}
          expenses={data.expenses}
          wallets={data.wallets}
          splitRatios={data.splitRatios}
          onAddIncome={handleAddIncome}
          onDeleteIncome={handleDeleteIncome}
          onNavigate={handleNavigate}
          onOpenRatioEditor={() => {
            setOpenRatioEditorOnSplit(true);
            handleNavigate('split');
          }}
          onLoadSampleData={handleLoadSampleData}
        />
      )}

      {activePage === 'wallets' && (
        <WalletsPage
          wallets={data.wallets}
          incomes={data.incomes}
          expenses={data.expenses}
          transfers={data.transfers}
          splitRatios={data.splitRatios}
          onAddWallet={handleAddWallet}
          onUpdateWallet={handleUpdateWallet}
          onDeleteWallet={handleDeleteWallet}
          onAddTransfer={handleAddTransfer}
          onDeleteTransfer={handleDeleteTransfer}
        />
      )}

      {activePage === 'split' && (
        <SplitPage
          incomes={data.incomes}
          expenses={data.expenses}
          splitRatios={data.splitRatios}
          onSaveSplitRatios={handleSaveSplitRatios}
          selectedMonth={selectedMonth}
          onSelectMonth={setSelectedMonth}
          autoOpenEditor={openRatioEditorOnSplit}
          onConsumeAutoOpenEditor={() => setOpenRatioEditorOnSplit(false)}
        />
      )}

      {activePage === 'expenses' && (
        <ExpensesPage
          incomes={data.incomes}
          expenses={data.expenses}
          wallets={data.wallets}
          splitRatios={data.splitRatios}
          onAddExpense={handleAddExpense}
          onUpdateExpense={handleUpdateExpense}
          onDeleteExpense={handleDeleteExpense}
        />
      )}

      {activePage === 'reports' && (
        <ReportsPage
          incomes={data.incomes}
          expenses={data.expenses}
          splitRatios={data.splitRatios}
          onNavigate={handleNavigate}
        />
      )}

      {activePage === 'reality' && (
        <RealityPage
          incomes={data.incomes}
          expenses={data.expenses}
          splitRatios={data.splitRatios}
          reflections={data.reflections}
          selectedMonth={selectedMonth}
          onSelectMonth={setSelectedMonth}
          onSaveReflection={handleSaveReflection}
        />
      )}

      {activePage === 'savings' && (
        <SavingsPage
          challenges={data.challenges}
          onCreateChallenge={handleCreateChallenge}
          onOpenChallenge={handleOpenChallenge}
        />
      )}

      {activePage === 'challenge' &&
        (activeChallenge ? (
          <ChallengeGridPage
            challenge={activeChallenge}
            onToggleSquare={handleToggleSquare}
            onDeleteChallenge={handleDeleteChallenge}
            onBack={() => handleNavigate('savings')}
          />
        ) : (
          <SavingsPage
            challenges={data.challenges}
            onCreateChallenge={handleCreateChallenge}
            onOpenChallenge={handleOpenChallenge}
          />
        ))}

      {activePage === 'alerts' && (
        <WhatsAppAlertsPage
          data={data}
          onUpdateWhatsApp={handleUpdateWhatsApp}
          onImportData={handleImportData}
          onLoadSampleData={handleLoadSampleData}
          onResetAllData={handleResetAllData}
          onNotify={notify}
        />
      )}

      {activePage === 'settings' && (
        <SettingsPage
          data={data}
          onUpdateSettings={handleUpdateSettings}
          onImportData={handleImportData}
          onResetAllData={handleResetAllData}
          onBack={() => handleNavigate('income')}
          onLockNow={() => setIsLocked(true)}
          onNotify={notify}
        />
      )}
    </LayoutShell>
  );
}
