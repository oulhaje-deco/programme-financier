export type PageId =
  | 'income'
  | 'wallets'
  | 'split'
  | 'expenses'
  | 'reports'
  | 'reality'
  | 'savings'
  | 'challenge'
  | 'alerts'
  | 'alert-settings'
  | 'settings';

export type IncomeSource = 'daily' | 'service' | 'project' | 'other';

export type CategoryId =
  | 'essentials'
  | 'savings'
  | 'emergency'
  | 'investment'
  | 'luxuries'
  | 'charity';

export interface CategoryConfig {
  id: CategoryId;
  label: string;
  ratio: number;
  percent: number;
  description: string;
  barColor: string;
  textColor: string;
  softBg: string;
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: 'essentials',
    label: 'الأساسيات',
    ratio: 0.5,
    percent: 50,
    description: 'ماكلة، كرا، ماء وضو، نقل، صحة، انترنت',
    barColor: '#0F3D2E',
    textColor: '#0F3D2E',
    softBg: '#E7EFEA',
  },
  {
    id: 'savings',
    label: 'الادخار',
    ratio: 0.25,
    percent: 25,
    description: 'فلوس المستقبل',
    barColor: '#C9A86A',
    textColor: '#8B6B2E',
    softBg: '#F6EEDF',
  },
  {
    id: 'emergency',
    label: 'الطوارئ',
    ratio: 0.1,
    percent: 10,
    description: 'فلوس مخبية للضرورة فقط',
    barColor: '#1E6B52',
    textColor: '#155440',
    softBg: '#E5F2ED',
  },
  {
    id: 'investment',
    label: 'الاستثمار',
    ratio: 0.05,
    percent: 5,
    description: 'تجارة، ذهب، مشروع، بلا ربا',
    barColor: '#9E7B3B',
    textColor: '#7C5E28',
    softBg: '#F3E9D4',
  },
  {
    id: 'luxuries',
    label: 'الكماليات',
    ratio: 0.05,
    percent: 5,
    description: 'خروج، قهوة، تسوق، ترفيه',
    barColor: '#7A6852',
    textColor: '#5F4F3C',
    softBg: '#EFEAE2',
  },
  {
    id: 'charity',
    label: 'الصدقة',
    ratio: 0.05,
    percent: 5,
    description: 'صدقة لله',
    barColor: '#2B5B47',
    textColor: '#1F4736',
    softBg: '#E9F1EC',
  },
];

export type SplitRatios = Record<CategoryId, number>;

export const DEFAULT_SPLIT_RATIOS: SplitRatios = {
  essentials: 50,
  savings: 25,
  emergency: 10,
  investment: 5,
  luxuries: 5,
  charity: 5,
};

export const CATEGORY_MAP: Record<CategoryId, CategoryConfig> = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<CategoryId, CategoryConfig>,
);

export const INCOME_SOURCES: { id: IncomeSource; label: string }[] = [
  { id: 'daily', label: 'مياوم' },
  { id: 'service', label: 'خدمة' },
  { id: 'project', label: 'مشروع' },
  { id: 'other', label: 'عمل آخر' },
];

export const INCOME_SOURCE_LABELS: Record<IncomeSource, string> = {
  daily: 'مياوم',
  service: 'خدمة',
  project: 'مشروع',
  other: 'عمل آخر',
};

export interface IncomeEntry {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  source: IncomeSource;
  walletId?: string;
  note: string;
  createdAt: string;
}

export interface ExpenseEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  amount: number;
  category: CategoryId;
  walletId?: string;
  note: string;
  createdAt: string;
}

export interface WalletAccount {
  id: string;
  name: string;
  initialBalance: number;
  color: string;
  isDefault?: boolean;
  createdAt: string;
}

export interface WalletTransfer {
  id: string;
  fromWalletId: string;
  toWalletId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: string;
}

export const WALLET_COLORS: { hex: string; label: string }[] = [
  { hex: '#0F3D2E', label: 'أخضر ملكي' },
  { hex: '#C9A86A', label: 'ذهبي' },
  { hex: '#1E6B52', label: 'زمردي' },
  { hex: '#9E7B3B', label: 'برونزي' },
  { hex: '#2B4C65', label: 'أزرق داكن' },
  { hex: '#7A3B46', label: 'عنابي' },
];

export const DEFAULT_WALLETS: WalletAccount[] = [
  {
    id: 'cash',
    name: 'الكاش',
    initialBalance: 0,
    color: '#0F3D2E',
    isDefault: true,
    createdAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'bank',
    name: 'الكونط / البنك',
    initialBalance: 0,
    color: '#C9A86A',
    isDefault: true,
    createdAt: '2025-01-01T00:00:00.000Z',
  },
];

export interface ChallengeSquare {
  index: number;
  amount: number;
  saved: boolean;
  savedDate?: string; // YYYY-MM-DD
}

export interface SavingsChallenge {
  id: string;
  presetId?: string;
  name: string;
  targetAmount: number;
  durationDays: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  squares: ChallengeSquare[];
  createdAt: string;
}

export interface MonthlyReflection {
  monthKey: string; // YYYY-MM
  improvementNote: string;
  updatedAt: string;
}

export interface WhatsAppAlertSettings {
  phoneNumber: string;
  dailyEnabled: boolean;
  weeklyEnabled: boolean;
  monthlyEnabled: boolean;
  yearlyEnabled: boolean;
  challengeEnabled: boolean;
  ratioEnabled: boolean;
  variableIncomeEnabled: boolean;
}

export type AppLanguage = 'ar-ma' | 'ar' | 'fr' | 'en' | 'es';
export type CurrencyCode = 'MAD' | 'EUR' | 'USD';
export type ThemeMode = 'light' | 'dark' | 'auto';

export interface ThemeScheduleSettings {
  darkStart: string; // HH:MM
  darkEnd: string; // HH:MM
  followSystem: boolean;
}

export interface NotificationSettings {
  enabled: boolean;
  permissionPrompted?: boolean;
  onDailyExpenses: boolean;
  onBudget80: boolean;
  onGoalReached: boolean;
  onFridayBackup: boolean;
  onNewIncome: boolean;
  onLargeExpense: boolean;
  largeExpenseThreshold: number;
  onMonthStart: boolean;
  reminderTime: string; // HH:MM
  lastMonthReminderKey?: string; // YYYY-MM
  lastDailyReminderDate?: string; // YYYY-MM-DD
  lastBudget80MonthKey?: string; // YYYY-MM
  lastFridayBackupDate?: string; // YYYY-MM-DD
}

export interface SecuritySettings {
  pinEnabled: boolean;
  pinHash?: string;
  pinSalt?: string;
  biometricEnabled: boolean;
  biometricCredentialId?: string;
  hideAmounts: boolean;
  autoLockOnLeave: boolean;
}

export interface BackupSettings {
  weeklyAutoBackup: boolean;
  lastBackupAt: string | null;
  lastWeeklySnapshotAt: string | null;
}

export type WaEventId =
  | 'challengeComplete'
  | 'newExpense'
  | 'newIncome'
  | 'paymentDue'
  | 'financialGoal'
  | 'dailyWeeklySummary';

export interface WaEventSettings {
  challengeComplete: boolean;
  newExpense: boolean;
  newIncome: boolean;
  paymentDue: boolean;
  financialGoal: boolean;
  dailyWeeklySummary: boolean;
  paymentDueTitle: string;
  paymentDueAmount: number;
  paymentDueDate: string; // YYYY-MM-DD
  financialGoalAmount: number;
  lastPaymentAlertKey?: string;
  lastGoalAlertAmount?: number;
  lastSummaryAlertKey?: string;
}

export interface AppSettings {
  language: AppLanguage;
  currency: CurrencyCode;
  theme: ThemeMode;
  themeSchedule: ThemeScheduleSettings;
  notifications: NotificationSettings;
  security: SecuritySettings;
  backup: BackupSettings;
  waEvents: WaEventSettings;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  language: 'ar-ma',
  currency: 'MAD',
  theme: 'light',
  themeSchedule: {
    darkStart: '19:00',
    darkEnd: '07:00',
    followSystem: false,
  },
  notifications: {
    enabled: false,
    permissionPrompted: false,
    onDailyExpenses: true,
    onBudget80: true,
    onGoalReached: true,
    onFridayBackup: true,
    onNewIncome: true,
    onLargeExpense: true,
    largeExpenseThreshold: 500,
    onMonthStart: true,
    reminderTime: '20:00',
  },
  security: {
    pinEnabled: false,
    biometricEnabled: false,
    hideAmounts: false,
    autoLockOnLeave: true,
  },
  backup: {
    weeklyAutoBackup: false,
    lastBackupAt: null,
    lastWeeklySnapshotAt: null,
  },
  waEvents: {
    challengeComplete: true,
    newExpense: false,
    newIncome: false,
    paymentDue: false,
    financialGoal: false,
    dailyWeeklySummary: false,
    paymentDueTitle: '',
    paymentDueAmount: 0,
    paymentDueDate: '',
    financialGoalAmount: 0,
  },
};

export interface AppData {
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  wallets: WalletAccount[];
  transfers: WalletTransfer[];
  challenges: SavingsChallenge[];
  reflections: Record<string, MonthlyReflection>;
  whatsapp: WhatsAppAlertSettings;
  splitRatios: SplitRatios;
  activeChallengeId: string | null;
  settings: AppSettings;
}

export const DEFAULT_WHATSAPP_SETTINGS: WhatsAppAlertSettings = {
  phoneNumber: '',
  dailyEnabled: true,
  weeklyEnabled: true,
  monthlyEnabled: true,
  yearlyEnabled: true,
  challengeEnabled: true,
  ratioEnabled: true,
  variableIncomeEnabled: true,
};

export const EMPTY_APP_DATA: AppData = {
  incomes: [],
  expenses: [],
  wallets: DEFAULT_WALLETS.map((w) => ({ ...w })),
  transfers: [],
  challenges: [],
  reflections: {},
  whatsapp: DEFAULT_WHATSAPP_SETTINGS,
  splitRatios: { ...DEFAULT_SPLIT_RATIOS },
  activeChallengeId: null,
  settings: {
    ...DEFAULT_APP_SETTINGS,
    themeSchedule: { ...DEFAULT_APP_SETTINGS.themeSchedule },
    notifications: { ...DEFAULT_APP_SETTINGS.notifications },
    security: { ...DEFAULT_APP_SETTINGS.security },
    backup: { ...DEFAULT_APP_SETTINGS.backup },
    waEvents: { ...DEFAULT_APP_SETTINGS.waEvents },
  },
};
