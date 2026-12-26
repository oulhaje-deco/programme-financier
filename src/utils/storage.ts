import {
  AppData,
  AppLanguage,
  AppSettings,
  CATEGORIES,
  CurrencyCode,
  DEFAULT_APP_SETTINGS,
  DEFAULT_SPLIT_RATIOS,
  DEFAULT_WALLETS,
  DEFAULT_WHATSAPP_SETTINGS,
  EMPTY_APP_DATA,
  SplitRatios,
  ThemeMode,
  WalletAccount,
  WalletTransfer,
} from '../types';
import {
  addDaysToISO,
  generateChallengeSquares,
  getCurrentMonthKey,
  getPreviousMonthKey,
  getTodayISO,
} from './finance';

function normalizeSplitRatios(input?: Partial<SplitRatios>): SplitRatios {
  if (!input || typeof input !== 'object') return { ...DEFAULT_SPLIT_RATIOS };
  const next = { ...DEFAULT_SPLIT_RATIOS };
  let sum = 0;
  for (const cat of CATEGORIES) {
    const raw = Number(input[cat.id]);
    if (!Number.isFinite(raw) || raw < 0 || raw > 100) {
      return { ...DEFAULT_SPLIT_RATIOS };
    }
    next[cat.id] = Math.round(raw * 100) / 100;
    sum += next[cat.id];
  }
  return Math.abs(sum - 100) <= 0.01 ? next : { ...DEFAULT_SPLIT_RATIOS };
}

function normalizeWallets(input?: unknown): WalletAccount[] {
  if (!Array.isArray(input) || input.length === 0) {
    return DEFAULT_WALLETS.map((w) => ({ ...w }));
  }
  const cleaned: WalletAccount[] = [];
  const seen = new Set<string>();
  for (const item of input) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Partial<WalletAccount>;
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : '';
    const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : '';
    if (!id || !name || seen.has(id)) continue;
    seen.add(id);
    const initialBalance = Number(raw.initialBalance);
    cleaned.push({
      id,
      name,
      initialBalance: Number.isFinite(initialBalance) ? initialBalance : 0,
      color: typeof raw.color === 'string' && raw.color.startsWith('#') ? raw.color : '#0F3D2E',
      isDefault: Boolean(raw.isDefault),
      createdAt:
        typeof raw.createdAt === 'string' && raw.createdAt
          ? raw.createdAt
          : '2025-01-01T00:00:00.000Z',
    });
  }
  return cleaned.length > 0 ? cleaned : DEFAULT_WALLETS.map((w) => ({ ...w }));
}

function normalizeTransfers(input?: unknown): WalletTransfer[] {
  if (!Array.isArray(input)) return [];
  const cleaned: WalletTransfer[] = [];
  for (const item of input) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Partial<WalletTransfer>;
    const amount = Number(raw.amount);
    if (
      typeof raw.id !== 'string' ||
      typeof raw.fromWalletId !== 'string' ||
      typeof raw.toWalletId !== 'string' ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      continue;
    }
    cleaned.push({
      id: raw.id,
      fromWalletId: raw.fromWalletId,
      toWalletId: raw.toWalletId,
      amount,
      date: typeof raw.date === 'string' && raw.date ? raw.date : getTodayISO(),
      note: typeof raw.note === 'string' ? raw.note : '',
      createdAt:
        typeof raw.createdAt === 'string' && raw.createdAt
          ? raw.createdAt
          : new Date().toISOString(),
    });
  }
  return cleaned;
}

const VALID_LANGUAGES: AppLanguage[] = ['ar-ma', 'ar', 'fr', 'en', 'es'];
const VALID_CURRENCIES: CurrencyCode[] = ['MAD', 'EUR', 'USD'];
const VALID_THEMES: ThemeMode[] = ['light', 'dark', 'auto'];

function normalizeSettings(input?: Partial<AppSettings>): AppSettings {
  const raw = input && typeof input === 'object' ? input : {};
  const language: AppLanguage =
    raw.language && VALID_LANGUAGES.includes(raw.language)
      ? raw.language
      : DEFAULT_APP_SETTINGS.language;
  const currency: CurrencyCode =
    raw.currency && VALID_CURRENCIES.includes(raw.currency)
      ? raw.currency
      : DEFAULT_APP_SETTINGS.currency;
  const theme: ThemeMode =
    raw.theme && VALID_THEMES.includes(raw.theme)
      ? raw.theme
      : DEFAULT_APP_SETTINGS.theme;

  const rawSchedule = raw.themeSchedule ?? ({} as Partial<AppSettings['themeSchedule']>);
  const rawNotif = raw.notifications ?? ({} as Partial<AppSettings['notifications']>);
  const threshold = Number(rawNotif.largeExpenseThreshold);
  const rawSec = raw.security ?? ({} as Partial<AppSettings['security']>);
  const rawBackup = raw.backup ?? ({} as Partial<AppSettings['backup']>);

  return {
    language,
    currency,
    theme,
    themeSchedule: {
      darkStart:
        typeof rawSchedule.darkStart === 'string' &&
        /^\d{2}:\d{2}$/.test(rawSchedule.darkStart)
          ? rawSchedule.darkStart
          : DEFAULT_APP_SETTINGS.themeSchedule.darkStart,
      darkEnd:
        typeof rawSchedule.darkEnd === 'string' &&
        /^\d{2}:\d{2}$/.test(rawSchedule.darkEnd)
          ? rawSchedule.darkEnd
          : DEFAULT_APP_SETTINGS.themeSchedule.darkEnd,
      followSystem: Boolean(rawSchedule.followSystem),
    },
    notifications: {
      enabled: Boolean(rawNotif.enabled),
      permissionPrompted: Boolean(rawNotif.permissionPrompted),
      onDailyExpenses:
        rawNotif.onDailyExpenses !== undefined
          ? Boolean(rawNotif.onDailyExpenses)
          : DEFAULT_APP_SETTINGS.notifications.onDailyExpenses,
      onBudget80:
        rawNotif.onBudget80 !== undefined
          ? Boolean(rawNotif.onBudget80)
          : DEFAULT_APP_SETTINGS.notifications.onBudget80,
      onGoalReached:
        rawNotif.onGoalReached !== undefined
          ? Boolean(rawNotif.onGoalReached)
          : DEFAULT_APP_SETTINGS.notifications.onGoalReached,
      onFridayBackup:
        rawNotif.onFridayBackup !== undefined
          ? Boolean(rawNotif.onFridayBackup)
          : DEFAULT_APP_SETTINGS.notifications.onFridayBackup,
      onNewIncome:
        rawNotif.onNewIncome !== undefined
          ? Boolean(rawNotif.onNewIncome)
          : DEFAULT_APP_SETTINGS.notifications.onNewIncome,
      onLargeExpense:
        rawNotif.onLargeExpense !== undefined
          ? Boolean(rawNotif.onLargeExpense)
          : DEFAULT_APP_SETTINGS.notifications.onLargeExpense,
      largeExpenseThreshold:
        Number.isFinite(threshold) && threshold > 0
          ? threshold
          : DEFAULT_APP_SETTINGS.notifications.largeExpenseThreshold,
      onMonthStart:
        rawNotif.onMonthStart !== undefined
          ? Boolean(rawNotif.onMonthStart)
          : DEFAULT_APP_SETTINGS.notifications.onMonthStart,
      reminderTime:
        typeof rawNotif.reminderTime === 'string' && /^\d{2}:\d{2}$/.test(rawNotif.reminderTime)
          ? rawNotif.reminderTime
          : DEFAULT_APP_SETTINGS.notifications.reminderTime,
      lastMonthReminderKey:
        typeof rawNotif.lastMonthReminderKey === 'string'
          ? rawNotif.lastMonthReminderKey
          : undefined,
      lastDailyReminderDate:
        typeof rawNotif.lastDailyReminderDate === 'string'
          ? rawNotif.lastDailyReminderDate
          : undefined,
      lastBudget80MonthKey:
        typeof rawNotif.lastBudget80MonthKey === 'string'
          ? rawNotif.lastBudget80MonthKey
          : undefined,
      lastFridayBackupDate:
        typeof rawNotif.lastFridayBackupDate === 'string'
          ? rawNotif.lastFridayBackupDate
          : undefined,
    },
    security: {
      pinEnabled: Boolean(rawSec.pinEnabled && rawSec.pinHash && rawSec.pinSalt),
      pinHash: typeof rawSec.pinHash === 'string' ? rawSec.pinHash : undefined,
      pinSalt: typeof rawSec.pinSalt === 'string' ? rawSec.pinSalt : undefined,
      biometricEnabled: Boolean(rawSec.biometricEnabled && rawSec.biometricCredentialId),
      biometricCredentialId:
        typeof rawSec.biometricCredentialId === 'string'
          ? rawSec.biometricCredentialId
          : undefined,
      hideAmounts: Boolean(rawSec.hideAmounts),
      autoLockOnLeave:
        rawSec.autoLockOnLeave !== undefined
          ? Boolean(rawSec.autoLockOnLeave)
          : DEFAULT_APP_SETTINGS.security.autoLockOnLeave,
    },
    backup: {
      weeklyAutoBackup: Boolean(rawBackup.weeklyAutoBackup),
      lastBackupAt:
        typeof rawBackup.lastBackupAt === 'string' ? rawBackup.lastBackupAt : null,
      lastWeeklySnapshotAt:
        typeof rawBackup.lastWeeklySnapshotAt === 'string'
          ? rawBackup.lastWeeklySnapshotAt
          : null,
    },
    waEvents: (() => {
      const rawWa = raw.waEvents ?? ({} as Partial<AppSettings['waEvents']>);
      const goalNum = Number(rawWa.financialGoalAmount);
      const dueAmt = Number(rawWa.paymentDueAmount);
      const lastGoal = Number(rawWa.lastGoalAlertAmount);
      return {
        challengeComplete:
          rawWa.challengeComplete !== undefined
            ? Boolean(rawWa.challengeComplete)
            : DEFAULT_APP_SETTINGS.waEvents.challengeComplete,
        newExpense: Boolean(rawWa.newExpense),
        newIncome: Boolean(rawWa.newIncome),
        paymentDue: Boolean(rawWa.paymentDue),
        financialGoal: Boolean(rawWa.financialGoal),
        dailyWeeklySummary: Boolean(rawWa.dailyWeeklySummary),
        paymentDueTitle:
          typeof rawWa.paymentDueTitle === 'string' ? rawWa.paymentDueTitle : '',
        paymentDueAmount: Number.isFinite(dueAmt) && dueAmt >= 0 ? dueAmt : 0,
        paymentDueDate:
          typeof rawWa.paymentDueDate === 'string' ? rawWa.paymentDueDate : '',
        financialGoalAmount: Number.isFinite(goalNum) && goalNum >= 0 ? goalNum : 0,
        lastPaymentAlertKey:
          typeof rawWa.lastPaymentAlertKey === 'string'
            ? rawWa.lastPaymentAlertKey
            : undefined,
        lastGoalAlertAmount:
          Number.isFinite(lastGoal) && lastGoal > 0 ? lastGoal : undefined,
        lastSummaryAlertKey:
          typeof rawWa.lastSummaryAlertKey === 'string'
            ? rawWa.lastSummaryAlertKey
            : undefined,
      };
    })(),
  };
}

const WEEKLY_SNAPSHOT_KEY = 'barnamaji_mali_weekly_snapshot_v1';

export function saveWeeklySnapshot(data: AppData): string | null {
  try {
    const timestamp = new Date().toISOString();
    window.localStorage.setItem(
      WEEKLY_SNAPSHOT_KEY,
      JSON.stringify({ savedAt: timestamp, data }),
    );
    return timestamp;
  } catch {
    return null;
  }
}

const STORAGE_KEY = 'barnamaji_mali_v1';

export function loadAppData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_APP_DATA;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      incomes: Array.isArray(parsed.incomes) ? parsed.incomes : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      wallets: normalizeWallets(parsed.wallets),
      transfers: normalizeTransfers(parsed.transfers),
      challenges: Array.isArray(parsed.challenges) ? parsed.challenges : [],
      reflections:
        parsed.reflections && typeof parsed.reflections === 'object'
          ? parsed.reflections
          : {},
      whatsapp: {
        ...DEFAULT_WHATSAPP_SETTINGS,
        ...(parsed.whatsapp ?? {}),
      },
      splitRatios: normalizeSplitRatios(parsed.splitRatios),
      activeChallengeId: parsed.activeChallengeId ?? null,
      settings: normalizeSettings(parsed.settings),
    };
  } catch {
    return EMPTY_APP_DATA;
  }
}

export function saveAppData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function exportBackupJson(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `barnamaji-mali-backup-${getTodayISO()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseBackupJson(rawText: string): AppData | null {
  try {
    const parsed = JSON.parse(rawText) as Partial<AppData>;
    if (!Array.isArray(parsed.incomes) || !Array.isArray(parsed.expenses)) {
      return null;
    }
    return {
      incomes: parsed.incomes,
      expenses: parsed.expenses,
      wallets: normalizeWallets(parsed.wallets),
      transfers: normalizeTransfers(parsed.transfers),
      challenges: Array.isArray(parsed.challenges) ? parsed.challenges : [],
      reflections:
        parsed.reflections && typeof parsed.reflections === 'object'
          ? parsed.reflections
          : {},
      whatsapp: {
        ...DEFAULT_WHATSAPP_SETTINGS,
        ...(parsed.whatsapp ?? {}),
      },
      splitRatios: normalizeSplitRatios(parsed.splitRatios),
      activeChallengeId: parsed.activeChallengeId ?? null,
      settings: normalizeSettings(parsed.settings),
    };
  } catch {
    return null;
  }
}

export function createSampleFreelanceData(): AppData {
  const today = getTodayISO();
  const thisMonth = getCurrentMonthKey();
  const prevMonth = getPreviousMonthKey(thisMonth);
  const twoMonthsAgo = getPreviousMonthKey(prevMonth);

  const squares = generateChallengeSquares(15000, 15000).map((sq, idx) => ({
    ...sq,
    saved: idx < 18,
    savedDate: idx < 18 ? today : undefined,
  }));

  return {
    incomes: [
      {
        id: 'inc-s1',
        date: today,
        amount: 300,
        source: 'daily',
        walletId: 'cash',
        note: 'مياوم - خدمة سريعة',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'inc-s2',
        date: `${thisMonth}-05`,
        amount: 1000,
        source: 'service',
        walletId: 'bank',
        note: 'تسليم خدمة للزبون',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'inc-s3',
        date: `${thisMonth}-12`,
        amount: 2700,
        source: 'project',
        walletId: 'bank',
        note: 'دفعة من مشروع',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'inc-s4',
        date: `${prevMonth}-18`,
        amount: 8000,
        source: 'project',
        walletId: 'bank',
        note: 'شهر طالع - مشروع كبير',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'inc-s5',
        date: `${twoMonthsAgo}-14`,
        amount: 3000,
        source: 'daily',
        walletId: 'cash',
        note: 'شهر هابط',
        createdAt: new Date().toISOString(),
      },
    ],
    expenses: [
      {
        id: 'exp-s1',
        date: today,
        title: 'تقدية والماكلة',
        amount: 120,
        category: 'essentials',
        walletId: 'cash',
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s2',
        date: `${thisMonth}-03`,
        title: 'كرا وفواتير الماء والضو',
        amount: 1850,
        category: 'essentials',
        walletId: 'bank',
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s3',
        date: `${thisMonth}-09`,
        title: 'انترنت ونقل',
        amount: 230,
        category: 'essentials',
        walletId: 'cash',
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s4',
        date: `${thisMonth}-10`,
        title: 'قهوة وخروج',
        amount: 180,
        category: 'luxuries',
        walletId: 'cash',
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s5',
        date: `${thisMonth}-15`,
        title: 'صدقة',
        amount: 200,
        category: 'charity',
        walletId: 'cash',
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s6',
        date: `${prevMonth}-20`,
        title: 'مصاريف أساسية',
        amount: 3600,
        category: 'essentials',
        walletId: 'bank',
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s7',
        date: `${twoMonthsAgo}-22`,
        title: 'مصاريف أساسية',
        amount: 1600,
        category: 'essentials',
        walletId: 'cash',
        note: '',
        createdAt: new Date().toISOString(),
      },
    ],
    wallets: DEFAULT_WALLETS.map((w) => ({
      ...w,
      initialBalance: w.id === 'cash' ? 400 : 1200,
    })),
    transfers: [
      {
        id: 'tr-s1',
        fromWalletId: 'bank',
        toWalletId: 'cash',
        amount: 500,
        date: `${thisMonth}-08`,
        note: 'سحب كاش للمصاريف',
        createdAt: new Date().toISOString(),
      },
    ],
    challenges: [
      {
        id: 'ch-15000',
        name: 'تحدي 15,000 درهم',
        targetAmount: 15000,
        durationDays: 100,
        startDate: today,
        endDate: addDaysToISO(today, 100),
        squares,
        createdAt: new Date().toISOString(),
      },
    ],
    reflections: {
      [thisMonth]: {
        monthKey: thisMonth,
        improvementNote: 'غادي ننقص شوية من مصاريف الكماليات ونلتزم بالحد ديال الأساسيات.',
        updatedAt: new Date().toISOString(),
      },
    },
    whatsapp: DEFAULT_WHATSAPP_SETTINGS,
    splitRatios: { ...DEFAULT_SPLIT_RATIOS },
    activeChallengeId: 'ch-15000',
    settings: normalizeSettings(DEFAULT_APP_SETTINGS),
  };
}
