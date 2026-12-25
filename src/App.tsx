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
  WaEventId,
  WalletAccount,
  WalletTransfer,
  WhatsAppAlertSettings,
} from './types';
import {
  addDaysToISO,
  calculateWalletBalances,
  formatDateDisplay,
  formatMoney,
  generateChallengeSquares,
  getCurrentMonthKey,
  getTodayISO,
  isInCurrentWeek,
  round2,
  setDisplayPrefs,
  sumExpenses,
  sumIncome,
} from './utils/finance';
import { TRANSLATIONS, getLanguageDir } from './utils/i18n';
import {
  getLocalizedCategory,
  getLocalizedIncomeSource,
  getPageStrings,
  getWalletDisplayName,
} from './utils/locales';
import { getSystemPrefersDark, resolveIsDarkTheme } from './utils/theme';
import {
  WaEventMessageContext,
  buildWaEventMessage,
  buildWaMeUrl,
  normalizeWaPhone,
  openWaMeLink,
} from './utils/waLinks';
import {
  createSampleFreelanceData,
  loadAppData,
  saveAppData,
  saveWeeklySnapshot,
} from './utils/storage';
import { WALLET_SPLIT_PREF_KEY } from './utils/splitPreviewPref';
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
import { AlertSettingsPage } from './components/AlertSettingsPage';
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
  const [pendingWaLink, setPendingWaLink] = useState<{
    title: string;
    message: string;
    url: string;
  } | null>(null);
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

  const pageStrings = getPageStrings(data.settings.language);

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
      notify(pageStrings.toasts.offlineReady);
    };
    window.addEventListener('pwa-offline-ready', handleOfflineReady);
    return () =>
      window.removeEventListener('pwa-offline-ready', handleOfflineReady);
  }, [notify, pageStrings.toasts.offlineReady]);

  const triggerWaEvent = useCallback(
    (
      eventId: WaEventId,
      ctx: WaEventMessageContext,
      label: string,
      options?: {autoOpen?: boolean; phoneOverride?: string; waEventsOverride?: AppSettings['waEvents']},
    ) => {
      const waCfg = options?.waEventsOverride ?? data.settings.waEvents;
      if (!waCfg[eventId]) return;
      const rawPhone = options?.phoneOverride ?? data.whatsapp.phoneNumber;
      const cleanPhone = normalizeWaPhone(rawPhone);
      if (cleanPhone.length < 9) return;
      const message = buildWaEventMessage(eventId, ctx, data.settings.language);
      const url = buildWaMeUrl(cleanPhone, message);
      if (options?.autoOpen !== false) {
        openWaMeLink(url);
      }
      setPendingWaLink({ title: label, message, url });
    },
    [data.settings.waEvents, data.settings.language, data.whatsapp.phoneNumber],
  );

  // Payment due reminder check (fires once per day if enabled, valid phone exists & due in 0..3 days)
  useEffect(() => {
    const waCfg = data.settings.waEvents;
    if (!waCfg.paymentDue || !waCfg.paymentDueDate) return;
    if (normalizeWaPhone(data.whatsapp.phoneNumber).length < 9) return;
    const today = getTodayISO();
    const key = `${today}:${waCfg.paymentDueDate}`;
    if (waCfg.lastPaymentAlertKey === key) return;
    const diffDays = Math.round(
      (new Date(`${waCfg.paymentDueDate}T00:00:00`).getTime() -
        new Date(`${today}T00:00:00`).getTime()) /
        (24 * 60 * 60 * 1000),
    );
    if (diffDays >= 0 && diffDays <= 3) {
      triggerWaEvent(
        'paymentDue',
        {
          paymentTitle: waCfg.paymentDueTitle || pageStrings.alertSettings.events.paymentDue.title,
          paymentAmount:
            waCfg.paymentDueAmount > 0 ? formatMoney(waCfg.paymentDueAmount) : '',
          paymentDate: formatDateDisplay(waCfg.paymentDueDate),
        },
        pageStrings.toasts.waPaymentDue,
        { autoOpen: false },
      );
      setData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          waEvents: {
            ...prev.settings.waEvents,
            lastPaymentAlertKey: key,
          },
        },
      }));
    }
  }, [
    data.settings.waEvents,
    data.whatsapp.phoneNumber,
    triggerWaEvent,
    pageStrings.alertSettings.events.paymentDue.title,
    pageStrings.toasts.waPaymentDue,
  ]);

  // Daily summary prompt (fires once per day if enabled & valid phone exists)
  useEffect(() => {
    const waCfg = data.settings.waEvents;
    if (!waCfg.dailyWeeklySummary) return;
    if (normalizeWaPhone(data.whatsapp.phoneNumber).length < 9) return;
    const today = getTodayISO();
    if (waCfg.lastSummaryAlertKey === today) return;
    const todayInc = sumIncome(data.incomes.filter((i) => i.date === today));
    const todayExp = sumExpenses(data.expenses.filter((e) => e.date === today));
    const weekInc = sumIncome(data.incomes.filter((i) => isInCurrentWeek(i.date, today)));
    const weekExp = sumExpenses(data.expenses.filter((e) => isInCurrentWeek(e.date, today)));
    const isWeeklyDay = new Date().getDay() === 0;
    triggerWaEvent(
      'dailyWeeklySummary',
      {
        summaryPeriod: isWeeklyDay ? 'weekly' : 'daily',
        summaryIncome: formatMoney(isWeeklyDay ? weekInc : todayInc),
        summaryExpenses: formatMoney(isWeeklyDay ? weekExp : todayExp),
        summaryNet: formatMoney(round2((isWeeklyDay ? weekInc - weekExp : todayInc - todayExp))),
      },
      isWeeklyDay ? pageStrings.toasts.waSummaryWeekly : pageStrings.toasts.waSummaryDaily,
      { autoOpen: false },
    );
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        waEvents: {
          ...prev.settings.waEvents,
          lastSummaryAlertKey: today,
        },
      },
    }));
  }, [
    data.settings.waEvents,
    data.whatsapp.phoneNumber,
    data.incomes,
    data.expenses,
    triggerWaEvent,
    pageStrings.toasts.waSummaryWeekly,
    pageStrings.toasts.waSummaryDaily,
  ]);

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

    // Check financial goal crossing
    const goal = data.settings.waEvents.financialGoalAmount;
    const prevTotal = calculateWalletBalances(
      data.wallets,
      data.incomes,
      data.expenses,
      data.transfers,
    ).totalBalance;
    const nextTotal = round2(prevTotal + entry.amount);
    if (
      data.settings.waEvents.financialGoal &&
      goal > 0 &&
      nextTotal >= goal &&
      data.settings.waEvents.lastGoalAlertAmount !== goal
    ) {
      triggerWaEvent(
        'financialGoal',
        {
          goalAmount: formatMoney(goal),
          currentTotal: formatMoney(nextTotal),
        },
        pageStrings.toasts.waGoalReached,
      );
      setData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          waEvents: {
            ...prev.settings.waEvents,
            lastGoalAlertAmount: goal,
          },
        },
      }));
    } else {
      triggerWaEvent(
        'newIncome',
        {
          incomeAmount: formatMoney(entry.amount),
          incomeSource: getLocalizedIncomeSource(data.settings.language, entry.source),
          incomeDate: formatDateDisplay(entry.date),
          incomeNote: entry.note,
        },
        pageStrings.toasts.waNewIncome,
      );
    }

    if (data.settings.notifications.enabled && data.settings.notifications.onNewIncome) {
      const msg = `${TRANSLATIONS[data.settings.language].settings.newIncomeAlert} ${formatMoney(entry.amount)}`;
      notify(msg);
      pushBrowserNotification(msg);
    } else {
      notify(pageStrings.toasts.incomeAdded);
    }
  };

  const handleDeleteIncome = (id: string) => {
    setData((prev) => ({
      ...prev,
      incomes: prev.incomes.filter((i) => i.id !== id),
    }));
    notify(pageStrings.toasts.incomeDeleted);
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

    const foundWallet = data.wallets.find((w) => w.id === entry.walletId);
    const walletName = foundWallet
      ? getWalletDisplayName(foundWallet, data.settings.language)
      : '';
    triggerWaEvent(
      'newExpense',
      {
        expenseTitle: entry.title,
        expenseAmount: formatMoney(entry.amount),
        expenseCategory: getLocalizedCategory(data.settings.language, entry.category).label,
        expenseWallet: walletName,
        expenseDate: formatDateDisplay(entry.date),
      },
      pageStrings.toasts.waNewExpense,
    );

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
      notify(pageStrings.toasts.expenseAdded);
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
    notify(pageStrings.toasts.expenseUpdated);
  };

  const handleDeleteExpense = (id: string) => {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
    notify(pageStrings.toasts.expenseDeleted);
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
    notify(`${pageStrings.toasts.walletAdded} (${newWallet.name})`);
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
    notify(pageStrings.toasts.walletUpdated);
  };

  const handleDeleteWallet = (id: string) => {
    setData((prev) => ({
      ...prev,
      wallets: prev.wallets.filter((w) => w.id !== id),
    }));
    notify(pageStrings.toasts.walletDeleted);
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
    notify(pageStrings.toasts.transferAdded);
  };

  const handleDeleteTransfer = (id: string) => {
    setData((prev) => ({
      ...prev,
      transfers: prev.transfers.filter((t) => t.id !== id),
    }));
    notify(pageStrings.toasts.transferDeleted);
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
    notify(pageStrings.toasts.reflectionSaved);
  };

  const handleCreateChallenge = (input: {
    name: string;
    targetAmount: number;
    durationDays: number;
    startDate: string;
    presetId?: string;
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
      ...(input.presetId ? { presetId: input.presetId } : {}),
    };
    setData((prev) => ({
      ...prev,
      challenges: [newChallenge, ...prev.challenges],
      activeChallengeId: newChallenge.id,
    }));
    handleNavigate('challenge');
    notify(`${pageStrings.toasts.challengeCreated}: ${newChallenge.name}`);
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
      triggerWaEvent(
        'challengeComplete',
        {
          challengeName: target.name,
          challengeTarget: formatMoney(target.targetAmount),
        },
        `${pageStrings.toasts.challengeCompleted} ${target.name}`,
      );
      notify(`${pageStrings.toasts.challengeCompleted} ${target.name}`);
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
    notify(pageStrings.toasts.challengeDeleted);
  };

  const handleUpdateWhatsApp = (whatsapp: WhatsAppAlertSettings) => {
    setData((prev) => ({ ...prev, whatsapp }));
  };

  const handleSaveSplitRatios = (splitRatios: SplitRatios) => {
    setData((prev) => ({ ...prev, splitRatios }));
    notify(pageStrings.toasts.ratiosSaved);
  };

  const handleLoadSampleData = () => {
    const sample = createSampleFreelanceData();
    setData((prev) => ({
      ...sample,
      whatsapp: prev.whatsapp.phoneNumber ? prev.whatsapp : sample.whatsapp,
      splitRatios: prev.splitRatios,
    }));
    setSelectedMonth(getCurrentMonthKey());
    notify(pageStrings.toasts.sampleLoaded);
  };

  const handleImportData = (imported: AppData) => {
    setData(imported);
    notify(pageStrings.toasts.backupImported);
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
    try {
      window.localStorage.removeItem(WALLET_SPLIT_PREF_KEY);
    } catch {
      // Ignore storage errors gracefully
    }
    setData(EMPTY_APP_DATA);
    setIsLocked(false);
    setActivePage('income');
    notify(pageStrings.toasts.allReset);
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
          language={data.settings.language}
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
          language={data.settings.language}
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
          language={data.settings.language}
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
          language={data.settings.language}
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
          language={data.settings.language}
          incomes={data.incomes}
          expenses={data.expenses}
          splitRatios={data.splitRatios}
          onNavigate={handleNavigate}
        />
      )}

      {activePage === 'reality' && (
        <RealityPage
          language={data.settings.language}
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
          language={data.settings.language}
          challenges={data.challenges}
          onCreateChallenge={handleCreateChallenge}
          onOpenChallenge={handleOpenChallenge}
        />
      )}

      {activePage === 'challenge' &&
        (activeChallenge ? (
          <ChallengeGridPage
            language={data.settings.language}
            challenge={activeChallenge}
            onToggleSquare={handleToggleSquare}
            onDeleteChallenge={handleDeleteChallenge}
            onBack={() => handleNavigate('savings')}
          />
        ) : (
          <SavingsPage
            language={data.settings.language}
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

      {activePage === 'alert-settings' && (
        <AlertSettingsPage
          data={data}
          onUpdateSettings={handleUpdateSettings}
          onOpenSettings={() => handleNavigate('settings')}
          onBack={() => handleNavigate('income')}
          onNotify={notify}
        />
      )}

      {activePage === 'settings' && (
        <SettingsPage
          data={data}
          onUpdateSettings={handleUpdateSettings}
          onUpdateWhatsAppNumber={(phoneNumber) =>
            handleUpdateWhatsApp({
              ...data.whatsapp,
              phoneNumber,
            })
          }
          onOpenAlertSettings={() => handleNavigate('alert-settings')}
          onImportData={handleImportData}
          onResetAllData={handleResetAllData}
          onBack={() => handleNavigate('income')}
          onLockNow={() => setIsLocked(true)}
          onNotify={notify}
        />
      )}

      {/* Ready-to-send WhatsApp link banner (fallback when browser blocks auto tab) */}
      {pendingWaLink && (
        <div
          role="dialog"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[94vw] max-w-md rounded-2xl bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A] shadow-xl p-4 space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#C9A86A]">{pendingWaLink.title}</p>
              <p className="text-xs text-[#F9F4EB]/85 mt-1 line-clamp-2 whitespace-pre-line">
                {pendingWaLink.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPendingWaLink(null)}
              className="text-xs font-semibold text-[#E8D8B5] hover:text-white shrink-0"
            >
              {pageStrings.common.close}
            </button>
          </div>
          <a
            href={pendingWaLink.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setPendingWaLink(null)}
            className="w-full min-h-[42px] rounded-xl gold-button inline-flex items-center justify-center gap-2 text-sm"
          >
            <span>{pageStrings.common.waBannerOpenBtn}</span>
          </a>
        </div>
      )}
    </LayoutShell>
  );
}
