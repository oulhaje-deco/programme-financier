import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppData,
  AppLanguage,
  AppSettings,
  DEFAULT_SPLIT_RATIOS,
  EMPTY_APP_DATA,
  ExpenseEntry,
  IncomeEntry,
  PageId,
  SavingsChallenge,
  SplitRatios,
  WalletAccount,
  WalletTransfer,
} from './types';
import {
  addDaysToISO,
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
import { getLanguageDir } from './utils/i18n';
import {
  getLocalizedCategory,
  getLocalizedIncomeSource,
  getPageStrings,
} from './utils/locales';
import { getSystemPrefersDark, resolveIsDarkTheme } from './utils/theme';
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
import { SettingsPage } from './components/SettingsPage';
import { PinLockScreen } from './components/PinLockScreen';
import { NotificationPermissionModal } from './components/NotificationPermissionModal';
import {
  PUSH_STRINGS,
  getNotificationPermission,
  parsePageParam,
  requestNotificationPermission,
  showNativeNotification,
} from './utils/pushNotifications';
import { initFirebaseAnalytics } from './firebase';
import { listenForegroundFcmMessages, registerFcmToken } from './utils/fcm';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const EXIT_PRESS_AGAIN_MSG: Record<AppLanguage, string> = {
  'ar-ma': 'ورك مرة أخرى باش تخرج',
  ar: 'اضغط مرة أخرى للخروج',
  fr: 'Appuyez encore une fois pour quitter',
  en: 'Press back again to exit',
  es: 'Pulsa atrás de nuevo para salir',
};

function buildPageUrl(page: PageId): string {
  const path = window.location.pathname || '/';
  const hash = window.location.hash || '';
  return page === 'income' ? `${path}${hash}` : `${path}?page=${encodeURIComponent(page)}${hash}`;
}

interface AppHistoryState {
  appGuard?: boolean;
  appPage?: boolean;
  page: PageId;
  depth: number;
}

export default function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [activePage, setActivePage] = useState<PageId>(() => {
    try {
      const fromUrl = parsePageParam(new URLSearchParams(window.location.search).get('page'));
      return fromUrl ?? 'income';
    } catch {
      return 'income';
    }
  });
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
  const [forcePromptModal, setForcePromptModal] = useState(false);
  const [pendingNotif, setPendingNotif] = useState<{
    id: string;
    title: string;
    body: string;
    page: PageId;
    tag: string;
  } | null>(null);

  // Synchronously apply display preferences so formatMoney works globally on every page
  setDisplayPrefs({
    currency: data.settings.currency,
    hideAmounts: data.settings.security.hideAmounts,
    language: data.settings.language,
  });

  const pageStrings = getPageStrings(data.settings.language);
  const pushStrings = PUSH_STRINGS[data.settings.language] ?? PUSH_STRINGS['ar-ma'];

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

  const historyInitializedRef = useRef(false);
  const activePageRef = useRef<PageId>(activePage);
  const lastBackPressAtRef = useRef(0);
  const allowingExitRef = useRef(false);
  const exitMsgRef = useRef(EXIT_PRESS_AGAIN_MSG[data.settings.language]);

  useEffect(() => {
    activePageRef.current = activePage;
  }, [activePage]);

  useEffect(() => {
    exitMsgRef.current = EXIT_PRESS_AGAIN_MSG[data.settings.language];
  }, [data.settings.language]);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  const handleNavigate = useCallback((page: PageId) => {
    lastBackPressAtRef.current = 0;
    if (page === activePageRef.current) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const currentState = window.history.state as AppHistoryState | null;
    const nextDepth =
      currentState && typeof currentState.depth === 'number'
        ? currentState.depth + 1
        : 2;
    try {
      const nextState: AppHistoryState = {
        appPage: true,
        page,
        depth: nextDepth,
      };
      window.history.pushState(nextState, '', buildPageUrl(page));
    } catch {
      // Ignore history API errors in restricted environments
    }
    activePageRef.current = page;
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBackOrFallback = useCallback(
    (fallback: PageId) => {
      const currentState = window.history.state as AppHistoryState | null;
      if (currentState && typeof currentState.depth === 'number' && currentState.depth > 1) {
        window.history.back();
        return;
      }
      handleNavigate(fallback);
    },
    [handleNavigate],
  );

  // Initialize Firebase Analytics once on startup
  useEffect(() => {
    initFirebaseAnalytics();
  }, []);

  // Register FCM token & listen for foreground push notifications when enabled
  useEffect(() => {
    if (!data.settings.notifications.enabled) return;
    if (getNotificationPermission() !== 'granted') return;

    void registerFcmToken();
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    void listenForegroundFcmMessages((msg) => {
      notify(msg.body ? `${msg.title} — ${msg.body}` : msg.title);
      void showNativeNotification({
        title: msg.title,
        body: msg.body,
        page: msg.page,
        tag: msg.tag,
        onFallbackNavigate: handleNavigate,
      });
    }).then((unsub) => {
      if (cancelled) {
        unsub();
      } else {
        cleanup = unsub;
      }
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [data.settings.notifications.enabled, notify, handleNavigate]);

  // Listen to Service Worker notification clicks so tapping jumps to the right page
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const onSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'NOTIFICATION_NAVIGATE') {
        const target = parsePageParam(event.data.page);
        if (target) handleNavigate(target);
      }
    };
    navigator.serviceWorker.addEventListener('message', onSwMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onSwMessage);
  }, [handleNavigate]);

  // History API setup: back navigates inside app, double-back within 2s exits on home page
  useEffect(() => {
    if (!historyInitializedRef.current) {
      historyInitializedRef.current = true;
      const initialPage = activePageRef.current;
      try {
        const guardState: AppHistoryState = {
          appGuard: true,
          page: 'income',
          depth: 0,
        };
        window.history.replaceState(guardState, '', buildPageUrl('income'));

        const homeState: AppHistoryState = {
          appPage: true,
          page: 'income',
          depth: 1,
        };
        window.history.pushState(homeState, '', buildPageUrl('income'));

        if (initialPage !== 'income') {
          const deepState: AppHistoryState = {
            appPage: true,
            page: initialPage,
            depth: 2,
          };
          window.history.pushState(deepState, '', buildPageUrl(initialPage));
        }
      } catch {
        // Ignore history errors in restricted environments
      }
    }

    const onPopState = (event: PopStateEvent) => {
      if (allowingExitRef.current) return;

      const state = event.state as AppHistoryState | null;
      if (state?.appGuard) {
        const now = Date.now();
        if (now - lastBackPressAtRef.current < 2000) {
          allowingExitRef.current = true;
          window.history.back();
          return;
        }
        lastBackPressAtRef.current = now;
        notify(exitMsgRef.current);
        try {
          const homeState: AppHistoryState = {
            appPage: true,
            page: 'income',
            depth: 1,
          };
          window.history.pushState(homeState, '', buildPageUrl('income'));
        } catch {
          // Ignore history errors
        }
        activePageRef.current = 'income';
        setActivePage('income');
        return;
      }

      lastBackPressAtRef.current = 0;
      const targetPage =
        state?.appPage && parsePageParam(state.page)
          ? state.page
          : parsePageParam(new URLSearchParams(window.location.search).get('page')) ??
            'income';
      activePageRef.current = targetPage;
      setActivePage(targetPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [notify]);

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

  // Scheduled notifications: daily night reminder, weekly summary & monthly summary
  useEffect(() => {
    const { notifications } = data.settings;
    if (!notifications.enabled) return;
    if (
      !notifications.onDailyReminder &&
      !notifications.onWeeklySummary &&
      !notifications.onMonthlySummary
    ) {
      return;
    }
    if (getNotificationPermission() !== 'granted') return;

    const DAILY_KEY = 'barnamaji_mali_last_daily_notif_v1';
    const WEEKLY_KEY = 'barnamaji_mali_last_weekly_notif_v1';
    const MONTHLY_KEY = 'barnamaji_mali_last_monthly_notif_v1';

    const checkScheduledAlerts = () => {
      if (getNotificationPermission() !== 'granted') return;
      const now = new Date();
      const today = getTodayISO();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes(),
      ).padStart(2, '0')}`;

      if (notifications.onDailyReminder) {
        const targetTime = notifications.dailyReminderTime || '21:00';
        try {
          const lastDaily = window.localStorage.getItem(DAILY_KEY);
          if (hhmm >= targetTime && lastDaily !== today) {
            window.localStorage.setItem(DAILY_KEY, today);
            notify(
              `${pushStrings.dailyReminderNotifTitle}: ${pushStrings.dailyReminderNotifBody}`,
            );
            void showNativeNotification({
              title: pushStrings.dailyReminderNotifTitle,
              body: pushStrings.dailyReminderNotifBody,
              page: 'expenses',
              tag: `daily-reminder-${today}`,
              onFallbackNavigate: handleNavigate,
            });
          }
        } catch {
          // Ignore storage issues
        }
      }

      if (notifications.onWeeklySummary) {
        const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay();
        const monday = new Date(now);
        monday.setDate(now.getDate() - (dayOfWeek - 1));
        const weekKey = `${monday.getFullYear()}-${String(
          monday.getMonth() + 1,
        ).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;

        if (now.getDay() === 0 && hhmm >= '18:00') {
          try {
            const lastWeekly = window.localStorage.getItem(WEEKLY_KEY);
            if (lastWeekly !== weekKey) {
              window.localStorage.setItem(WEEKLY_KEY, weekKey);
              const weekIncome = round2(
                sumIncome(data.incomes.filter((i) => isInCurrentWeek(i.date, today))),
              );
              const weekExpense = round2(
                sumExpenses(data.expenses.filter((e) => isInCurrentWeek(e.date, today))),
              );
              const body = pushStrings.weeklySummaryNotifBody(
                formatMoney(weekExpense),
                formatMoney(weekIncome),
              );
              notify(`${pushStrings.weeklySummaryNotifTitle}: ${body}`);
              void showNativeNotification({
                title: pushStrings.weeklySummaryNotifTitle,
                body,
                page: 'reports',
                tag: `weekly-summary-${weekKey}`,
                onFallbackNavigate: handleNavigate,
              });
            }
          } catch {
            // Ignore storage issues
          }
        }
      }

      if (notifications.onMonthlySummary) {
        const monthKey = today.slice(0, 7);
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const isLastDayEvening = now.getDate() === daysInMonth && hhmm >= '18:00';
        if (isLastDayEvening) {
          try {
            const lastMonthly = window.localStorage.getItem(MONTHLY_KEY);
            if (lastMonthly !== monthKey) {
              window.localStorage.setItem(MONTHLY_KEY, monthKey);
              const monthIncome = round2(
                sumIncome(data.incomes.filter((i) => i.date.slice(0, 7) === monthKey)),
              );
              const monthExpense = round2(
                sumExpenses(data.expenses.filter((e) => e.date.slice(0, 7) === monthKey)),
              );
              const body = pushStrings.monthlySummaryNotifBody(
                formatMoney(monthExpense),
                formatMoney(monthIncome),
              );
              notify(`${pushStrings.monthlySummaryNotifTitle}: ${body}`);
              void showNativeNotification({
                title: pushStrings.monthlySummaryNotifTitle,
                body,
                page: 'reports',
                tag: `monthly-summary-${monthKey}`,
                onFallbackNavigate: handleNavigate,
              });
            }
          } catch {
            // Ignore storage issues
          }
        }
      }
    };

    checkScheduledAlerts();
    const interval = window.setInterval(checkScheduledAlerts, 30_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') checkScheduledAlerts();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [
    data.settings,
    data.incomes,
    data.expenses,
    pushStrings,
    handleNavigate,
    notify,
  ]);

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

    const { notifications, language } = data.settings;
    const perm = getNotificationPermission();
    const sourceLabel = getLocalizedIncomeSource(language, entry.source);
    const body = `${sourceLabel} — ${formatMoney(entry.amount)}${
      entry.note ? ` (${entry.note})` : ''
    }`;

    if (perm === 'granted' && notifications.enabled && notifications.onNewIncome) {
      notify(`${pushStrings.newIncomeNotifTitle}: ${body}`);
      void showNativeNotification({
        title: pushStrings.newIncomeNotifTitle,
        body,
        page: 'income',
        tag: `new-income-${newEntry.id}`,
        onFallbackNavigate: handleNavigate,
      });
      void registerFcmToken();
    } else if (perm === 'default' && notifications.onNewIncome) {
      setPendingNotif({
        id: newEntry.id,
        title: pushStrings.newIncomeNotifTitle,
        body,
        page: 'income',
        tag: `new-income-${newEntry.id}`,
      });
      setForcePromptModal(true);
      notify(`${pushStrings.newIncomeNotifTitle}: ${body}`);
    } else {
      notify(pageStrings.toasts.incomeAdded);
    }
  };

  const handleDeleteIncome = (id: string) => {
    const target = data.incomes.find((i) => i.id === id);
    setData((prev) => ({
      ...prev,
      incomes: prev.incomes.filter((i) => i.id !== id),
    }));
    const { notifications, language } = data.settings;
    if (notifications.enabled && notifications.onDeleteEntry && target) {
      const sourceLabel = getLocalizedIncomeSource(language, target.source);
      const body = `${sourceLabel} — ${formatMoney(target.amount)}`;
      notify(`${pushStrings.deleteIncomeNotifTitle}: ${body}`);
      void showNativeNotification({
        title: pushStrings.deleteIncomeNotifTitle,
        body,
        page: 'income',
        tag: `del-income-${id}`,
        onFallbackNavigate: handleNavigate,
      });
    } else {
      notify(pageStrings.toasts.incomeDeleted);
    }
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
    const perm = getNotificationPermission();
    const catLabel = getLocalizedCategory(language, entry.category).label;
    const body = `${entry.title} — ${formatMoney(entry.amount)} (${catLabel})`;

    // Check category budget status transition (edge-triggered: near 80% / exceeded >100%)
    const monthKey = entry.date.slice(0, 7);
    const monthIncome = round2(
      sumIncome(data.incomes.filter((i) => i.date.slice(0, 7) === monthKey)),
    );
    const plannedPercent =
      data.splitRatios[entry.category] ?? DEFAULT_SPLIT_RATIOS[entry.category];
    const plannedAmount = round2(monthIncome * (plannedPercent / 100));
    const prevSpent = round2(
      sumExpenses(
        data.expenses.filter(
          (e) => e.date.slice(0, 7) === monthKey && e.category === entry.category,
        ),
      ),
    );
    const nextSpent = round2(prevSpent + entry.amount);

    const budgetAlert: { title: string; body: string; tag: string } | null = (() => {
      if (monthIncome <= 0 || plannedAmount <= 0) return null;
      if (
        notifications.onBudgetExceeded &&
        prevSpent <= plannedAmount &&
        nextSpent > plannedAmount
      ) {
        return {
          title: pushStrings.budgetExceededNotifTitle,
          body: pushStrings.budgetExceededNotifBody(
            catLabel,
            formatMoney(nextSpent),
            formatMoney(plannedAmount),
          ),
          tag: `budget-over-${monthKey}-${entry.category}`,
        };
      }
      const prevRatio = prevSpent / plannedAmount;
      const nextRatio = nextSpent / plannedAmount;
      if (
        notifications.onBudgetNear &&
        prevRatio < 0.8 &&
        nextRatio >= 0.8 &&
        nextRatio <= 1
      ) {
        return {
          title: pushStrings.budgetNearNotifTitle,
          body: pushStrings.budgetNearNotifBody(
            catLabel,
            Math.round(nextRatio * 100),
            formatMoney(nextSpent),
            formatMoney(plannedAmount),
          ),
          tag: `budget-near-${monthKey}-${entry.category}`,
        };
      }
      return null;
    })();

    const largeThreshold =
      Number.isFinite(notifications.largeExpenseThreshold) &&
      notifications.largeExpenseThreshold > 0
        ? notifications.largeExpenseThreshold
        : 500;
    const isLarge = notifications.onLargeExpense && entry.amount >= largeThreshold;

    if (perm === 'granted' && notifications.enabled) {
      let toastMessage = pageStrings.toasts.expenseAdded;
      if (notifications.onNewExpense) {
        toastMessage = `${pushStrings.newExpenseNotifTitle}: ${body}`;
        void showNativeNotification({
          title: pushStrings.newExpenseNotifTitle,
          body,
          page: 'expenses',
          tag: `new-expense-${newEntry.id}`,
          onFallbackNavigate: handleNavigate,
        });
      }
      if (isLarge) {
        const largeBody = pushStrings.largeExpenseNotifBody(
          entry.title,
          formatMoney(entry.amount),
          formatMoney(largeThreshold),
        );
        toastMessage = `${pushStrings.largeExpenseNotifTitle}: ${largeBody}`;
        void showNativeNotification({
          title: pushStrings.largeExpenseNotifTitle,
          body: largeBody,
          page: 'expenses',
          tag: `large-expense-${newEntry.id}`,
          onFallbackNavigate: handleNavigate,
        });
      }
      if (budgetAlert) {
        toastMessage = `${budgetAlert.title}: ${budgetAlert.body}`;
        void showNativeNotification({
          title: budgetAlert.title,
          body: budgetAlert.body,
          page: 'reports',
          tag: budgetAlert.tag,
          onFallbackNavigate: handleNavigate,
        });
      }
      if (notifications.onNewExpense || isLarge || budgetAlert) {
        void registerFcmToken();
      }
      notify(toastMessage);
    } else if (
      perm === 'default' &&
      (notifications.onNewExpense || isLarge || budgetAlert)
    ) {
      const queued = notifications.onNewExpense
        ? {
            id: newEntry.id,
            title: pushStrings.newExpenseNotifTitle,
            body,
            page: 'expenses' as PageId,
            tag: `new-expense-${newEntry.id}`,
          }
        : isLarge
        ? {
            id: newEntry.id,
            title: pushStrings.largeExpenseNotifTitle,
            body: pushStrings.largeExpenseNotifBody(
              entry.title,
              formatMoney(entry.amount),
              formatMoney(largeThreshold),
            ),
            page: 'expenses' as PageId,
            tag: `large-expense-${newEntry.id}`,
          }
        : {
            id: newEntry.id,
            title: budgetAlert!.title,
            body: budgetAlert!.body,
            page: 'reports' as PageId,
            tag: budgetAlert!.tag,
          };
      setPendingNotif(queued);
      setForcePromptModal(true);
      notify(`${queued.title}: ${queued.body}`);
    } else if (perm === 'denied' && notifications.enabled && budgetAlert) {
      notify(`${budgetAlert.title}: ${budgetAlert.body}`);
    } else if (perm === 'denied' && notifications.enabled && isLarge) {
      notify(
        `${pushStrings.largeExpenseNotifTitle}: ${pushStrings.largeExpenseNotifBody(
          entry.title,
          formatMoney(entry.amount),
          formatMoney(largeThreshold),
        )}`,
      );
    } else if (perm === 'denied' && notifications.enabled && notifications.onNewExpense) {
      notify(`${pushStrings.newExpenseNotifTitle}: ${body}`);
    } else {
      notify(pageStrings.toasts.expenseAdded);
    }
  };

  const handleUpdateExpense = (
    id: string,
    updated: Omit<ExpenseEntry, 'id' | 'createdAt'>,
  ) => {
    const oldEntry = data.expenses.find((e) => e.id === id);
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, ...updated } : e)),
    }));
    const { notifications, language } = data.settings;
    const catLabel = getLocalizedCategory(language, updated.category).label;
    const body = `${updated.title} — ${formatMoney(updated.amount)} (${catLabel})`;
    if (notifications.enabled && notifications.onEditEntry) {
      notify(`${pushStrings.editExpenseNotifTitle}: ${body}`);
      void showNativeNotification({
        title: pushStrings.editExpenseNotifTitle,
        body,
        page: 'expenses',
        tag: `edit-expense-${id}-${Date.now()}`,
        onFallbackNavigate: handleNavigate,
      });
    } else {
      notify(pageStrings.toasts.expenseUpdated);
    }

    // Check large expense / budget thresholds if the expense changed upward
    if (oldEntry && notifications.enabled && getNotificationPermission() === 'granted') {
      const largeThreshold =
        Number.isFinite(notifications.largeExpenseThreshold) &&
        notifications.largeExpenseThreshold > 0
          ? notifications.largeExpenseThreshold
          : 500;
      if (
        notifications.onLargeExpense &&
        updated.amount >= largeThreshold &&
        oldEntry.amount < largeThreshold
      ) {
        const largeBody = pushStrings.largeExpenseNotifBody(
          updated.title,
          formatMoney(updated.amount),
          formatMoney(largeThreshold),
        );
        notify(`${pushStrings.largeExpenseNotifTitle}: ${largeBody}`);
        void showNativeNotification({
          title: pushStrings.largeExpenseNotifTitle,
          body: largeBody,
          page: 'expenses',
          tag: `large-expense-${id}-${Date.now()}`,
          onFallbackNavigate: handleNavigate,
        });
      }
      const monthKey = updated.date.slice(0, 7);
      const monthIncome = round2(
        sumIncome(data.incomes.filter((i) => i.date.slice(0, 7) === monthKey)),
      );
      const plannedPercent =
        data.splitRatios[updated.category] ?? DEFAULT_SPLIT_RATIOS[updated.category];
      const plannedAmount = round2(monthIncome * (plannedPercent / 100));
      if (monthIncome > 0 && plannedAmount > 0) {
        const prevSpent = round2(
          sumExpenses(
            data.expenses.filter(
              (e) =>
                e.date.slice(0, 7) === monthKey && e.category === updated.category,
            ),
          ),
        );
        const withoutOld =
          oldEntry.date.slice(0, 7) === monthKey &&
          oldEntry.category === updated.category
            ? round2(prevSpent - oldEntry.amount)
            : prevSpent;
        const nextSpent = round2(withoutOld + updated.amount);
        if (
          notifications.onBudgetExceeded &&
          prevSpent <= plannedAmount &&
          nextSpent > plannedAmount
        ) {
          const bBody = pushStrings.budgetExceededNotifBody(
            catLabel,
            formatMoney(nextSpent),
            formatMoney(plannedAmount),
          );
          notify(`${pushStrings.budgetExceededNotifTitle}: ${bBody}`);
          void showNativeNotification({
            title: pushStrings.budgetExceededNotifTitle,
            body: bBody,
            page: 'reports',
            tag: `budget-over-${monthKey}-${updated.category}`,
            onFallbackNavigate: handleNavigate,
          });
        } else if (
          notifications.onBudgetNear &&
          prevSpent / plannedAmount < 0.8 &&
          nextSpent / plannedAmount >= 0.8 &&
          nextSpent <= plannedAmount
        ) {
          const bBody = pushStrings.budgetNearNotifBody(
            catLabel,
            Math.round((nextSpent / plannedAmount) * 100),
            formatMoney(nextSpent),
            formatMoney(plannedAmount),
          );
          notify(`${pushStrings.budgetNearNotifTitle}: ${bBody}`);
          void showNativeNotification({
            title: pushStrings.budgetNearNotifTitle,
            body: bBody,
            page: 'reports',
            tag: `budget-near-${monthKey}-${updated.category}`,
            onFallbackNavigate: handleNavigate,
          });
        }
      }
    }
  };

  const handleDeleteExpense = (id: string) => {
    const target = data.expenses.find((e) => e.id === id);
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
    const { notifications } = data.settings;
    if (notifications.enabled && notifications.onDeleteEntry && target) {
      const body = `${target.title} — ${formatMoney(target.amount)}`;
      notify(`${pushStrings.deleteExpenseNotifTitle}: ${body}`);
      void showNativeNotification({
        title: pushStrings.deleteExpenseNotifTitle,
        body,
        page: 'expenses',
        tag: `del-expense-${id}`,
        onFallbackNavigate: handleNavigate,
      });
    } else {
      notify(pageStrings.toasts.expenseDeleted);
    }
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

    if (target) {
      const prevSaved = target.squares
        .filter((s) => s.saved)
        .reduce((sum, s) => sum + s.amount, 0);
      const toggledSq = target.squares.find((s) => s.index === squareIndex);
      const nextSaved = toggledSq
        ? round2(prevSaved + (toggledSq.saved ? -toggledSq.amount : toggledSq.amount))
        : prevSaved;
      const totalTarget = target.targetAmount || 1;
      const prevRatio = prevSaved / totalTarget;
      const nextRatio = nextSaved / totalTarget;
      const { notifications } = data.settings;

      if (!wasCompleted && willComplete) {
        const body = pushStrings.goalReachedNotifBody(target.name);
        notify(`${pushStrings.goalReachedNotifTitle}: ${body}`);
        if (notifications.enabled && notifications.onGoalReached) {
          void showNativeNotification({
            title: pushStrings.goalReachedNotifTitle,
            body,
            page: 'challenge',
            tag: `goal-reached-${target.id}`,
            onFallbackNavigate: handleNavigate,
          });
        }
      } else if (
        prevRatio < 0.8 &&
        nextRatio >= 0.8 &&
        nextRatio < 1 &&
        notifications.enabled &&
        notifications.onGoalNear
      ) {
        const body = pushStrings.goalNearNotifBody(
          target.name,
          Math.min(99, Math.round(nextRatio * 100)),
        );
        notify(`${pushStrings.goalNearNotifTitle}: ${body}`);
        void showNativeNotification({
          title: pushStrings.goalNearNotifTitle,
          body,
          page: 'challenge',
          tag: `goal-near-${target.id}`,
          onFallbackNavigate: handleNavigate,
        });
      }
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

  const handleSaveSplitRatios = (splitRatios: SplitRatios) => {
    setData((prev) => ({ ...prev, splitRatios }));
    notify(pageStrings.toasts.ratiosSaved);
  };

  const handleLoadSampleData = () => {
    const sample = createSampleFreelanceData();
    setData((prev) => ({
      ...sample,
      splitRatios: prev.splitRatios,
      settings: prev.settings,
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
    handleNavigate('income');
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
            onBack={() => handleBackOrFallback('savings')}
          />
        ) : (
          <SavingsPage
            language={data.settings.language}
            challenges={data.challenges}
            onCreateChallenge={handleCreateChallenge}
            onOpenChallenge={handleOpenChallenge}
          />
        ))}

      {activePage === 'settings' && (
        <SettingsPage
          data={data}
          onUpdateSettings={handleUpdateSettings}
          onImportData={handleImportData}
          onResetAllData={handleResetAllData}
          onBack={() => handleBackOrFallback('income')}
          onNavigate={handleNavigate}
          onLockNow={() => setIsLocked(true)}
          onPinChanged={() => {
            const { notifications } = data.settings;
            if (notifications.enabled && notifications.onPinChanged) {
              notify(
                `${pushStrings.pinChangedNotifTitle}: ${pushStrings.pinChangedNotifBody}`,
              );
              void showNativeNotification({
                title: pushStrings.pinChangedNotifTitle,
                body: pushStrings.pinChangedNotifBody,
                page: 'settings',
                tag: `pin-changed-${Date.now()}`,
                onFallbackNavigate: handleNavigate,
              });
            } else {
              notify(pushStrings.pinChangedNotifTitle);
            }
          }}
          onNotify={notify}
        />
      )}

      {/* Notification permission prompt (first open or when adding an entry without permission) */}
      {(forcePromptModal ||
        (!data.settings.notifications.permissionPrompted &&
          getNotificationPermission() === 'default')) && (
        <NotificationPermissionModal
          language={data.settings.language}
          onAllow={() => {
            const queued = pendingNotif;
            setForcePromptModal(false);
            setPendingNotif(null);
            void (async () => {
              const perm = await requestNotificationPermission();
              handleUpdateSettings((prev) => ({
                ...prev,
                notifications: {
                  ...prev.notifications,
                  enabled: perm === 'granted',
                  permissionPrompted: true,
                },
              }));
              if (perm === 'granted') {
                void registerFcmToken();
                notify(pushStrings.promptGrantedToast);
                if (queued) {
                  void showNativeNotification({
                    title: queued.title,
                    body: queued.body,
                    page: queued.page,
                    tag: queued.tag,
                    onFallbackNavigate: handleNavigate,
                  });
                } else {
                  void showNativeNotification({
                    title: pushStrings.testTitle,
                    body: pushStrings.testBody,
                    page: 'expenses',
                    tag: 'welcome-notif',
                    onFallbackNavigate: handleNavigate,
                  });
                }
              } else if (perm === 'denied') {
                notify(pushStrings.promptBlockedToast);
              } else {
                notify(pushStrings.promptUnsupportedToast);
              }
            })();
          }}
          onLater={() => {
            setForcePromptModal(false);
            setPendingNotif(null);
            handleUpdateSettings((prev) => ({
              ...prev,
              notifications: {
                ...prev.notifications,
                permissionPrompted: true,
              },
            }));
          }}
        />
      )}
    </LayoutShell>
  );
}
