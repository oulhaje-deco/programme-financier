import {
  AppLanguage,
  CATEGORIES,
  CategoryId,
  ChallengeSquare,
  CurrencyCode,
  DEFAULT_SPLIT_RATIOS,
  ExpenseEntry,
  IncomeEntry,
  SavingsChallenge,
  SplitRatios,
  WalletAccount,
  WalletTransfer,
} from '../types';
import { getCurrencySymbol } from './i18n';

let activeDisplayPrefs: {
  currency: CurrencyCode;
  hideAmounts: boolean;
  language: AppLanguage;
} = {
  currency: 'MAD',
  hideAmounts: false,
  language: 'ar-ma',
};

export function setDisplayPrefs(prefs: {
  currency: CurrencyCode;
  hideAmounts: boolean;
  language: AppLanguage;
}): void {
  activeDisplayPrefs = prefs;
}

export const MOROCCAN_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'ماي',
  'يونيو',
  'يوليوز',
  'غشت',
  'شتنبر',
  'أكتوبر',
  'نونبر',
  'دجنبر',
];

export function formatMoney(amount: number, showDecimals = false): string {
  const symbol = getCurrencySymbol(activeDisplayPrefs.currency, activeDisplayPrefs.language);
  if (activeDisplayPrefs.hideAmounts) {
    return `**** ${symbol}`;
  }
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : safe % 1 === 0 ? 0 : 2,
  }).format(safe);
  return `${formatted} ${symbol}`;
}

export function formatNumber(amount: number): string {
  if (activeDisplayPrefs.hideAmounts) {
    return '****';
  }
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: safe % 1 === 0 ? 0 : 2,
  }).format(safe);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function getCurrentMonthKey(): string {
  return getTodayISO().slice(0, 7);
}

export function getYearFromDate(isoDate: string): number {
  return Number(isoDate.slice(0, 4));
}

export function formatDateDisplay(isoDate: string): string {
  if (!isoDate || isoDate.length < 10) return isoDate;
  const [y, m, d] = isoDate.split('-');
  return `${d} / ${m} / ${y}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-');
  const monthIndex = Number(m) - 1;
  const name = MOROCCAN_MONTHS[monthIndex] ?? m;
  return `${name} ${y}`;
}

export function addDaysToISO(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const ny = date.getFullYear();
  const nm = String(date.getMonth() + 1).padStart(2, '0');
  const nd = String(date.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function diffDaysISO(fromISO: string, toISO: string): number {
  const [fy, fm, fd] = fromISO.split('-').map(Number);
  const [ty, tm, td] = toISO.split('-').map(Number);
  const from = new Date(fy, fm - 1, fd).getTime();
  const to = new Date(ty, tm - 1, td).getTime();
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

export function getDaysInMonth(monthKey: string): number {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export function getPreviousMonthKey(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (m === 1) return `${y - 1}-12`;
  return `${y}-${String(m - 1).padStart(2, '0')}`;
}

export function isInCurrentWeek(isoDate: string, referenceISO = getTodayISO()): boolean {
  const [ry, rm, rd] = referenceISO.split('-').map(Number);
  const ref = new Date(ry, rm - 1, rd);
  // Week starts Monday (1) and ends Sunday (0 -> 7)
  const dayOfWeek = ref.getDay() === 0 ? 7 : ref.getDay();
  const start = new Date(ref);
  start.setDate(ref.getDate() - (dayOfWeek - 1));
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  const [ty, tm, td] = isoDate.split('-').map(Number);
  const target = new Date(ty, tm - 1, td, 12, 0, 0);
  return target >= start && target <= end;
}

export function sumIncome(entries: IncomeEntry[]): number {
  return entries.reduce((sum, item) => sum + item.amount, 0);
}

export function sumExpenses(entries: ExpenseEntry[]): number {
  return entries.reduce((sum, item) => sum + item.amount, 0);
}

export function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

export interface WalletBalanceSummary {
  wallet: WalletAccount;
  balance: number;
  incomeTotal: number;
  expenseTotal: number;
  transferIn: number;
  transferOut: number;
  transactionCount: number;
  percentOfTotal: number;
}

export function calculateWalletBalances(
  wallets: WalletAccount[],
  incomes: IncomeEntry[],
  expenses: ExpenseEntry[],
  transfers: WalletTransfer[],
): {
  items: WalletBalanceSummary[];
  totalBalance: number;
  unlinkedIncomeTotal: number;
  unlinkedExpenseTotal: number;
} {
  const walletIds = new Set(wallets.map((w) => w.id));

  const rawItems = wallets.map((wallet) => {
    const walletIncomes = incomes.filter((i) => i.walletId === wallet.id);
    const walletExpenses = expenses.filter((e) => e.walletId === wallet.id);
    const walletTransfersIn = transfers.filter((t) => t.toWalletId === wallet.id);
    const walletTransfersOut = transfers.filter((t) => t.fromWalletId === wallet.id);

    const incomeTotal = round2(sumIncome(walletIncomes));
    const expenseTotal = round2(sumExpenses(walletExpenses));
    const transferIn = round2(walletTransfersIn.reduce((s, t) => s + t.amount, 0));
    const transferOut = round2(walletTransfersOut.reduce((s, t) => s + t.amount, 0));
    const balance = round2(
      wallet.initialBalance + incomeTotal - expenseTotal + transferIn - transferOut,
    );
    const transactionCount =
      walletIncomes.length +
      walletExpenses.length +
      walletTransfersIn.length +
      walletTransfersOut.length;

    return {
      wallet,
      balance,
      incomeTotal,
      expenseTotal,
      transferIn,
      transferOut,
      transactionCount,
    };
  });

  const totalBalance = round2(rawItems.reduce((sum, item) => sum + item.balance, 0));
  const positiveSum = rawItems.reduce((sum, item) => sum + Math.max(0, item.balance), 0);

  const items: WalletBalanceSummary[] = rawItems.map((item) => ({
    ...item,
    percentOfTotal:
      positiveSum > 0 && item.balance > 0
        ? round2((item.balance / positiveSum) * 100)
        : 0,
  }));

  const unlinkedIncomeTotal = round2(
    sumIncome(incomes.filter((i) => !i.walletId || !walletIds.has(i.walletId))),
  );
  const unlinkedExpenseTotal = round2(
    sumExpenses(expenses.filter((e) => !e.walletId || !walletIds.has(e.walletId))),
  );

  return {
    items,
    totalBalance,
    unlinkedIncomeTotal,
    unlinkedExpenseTotal,
  };
}

export interface CategorySummary {
  id: CategoryId;
  label: string;
  plannedPercent: number;
  plannedAmount: number;
  spentAmount: number;
  actualPercent: number;
  remainingAmount: number;
  diffAmount: number; // spent - planned
  status: 'good' | 'over' | 'under' | 'neutral';
}

export function calculateCategoryBreakdown(
  monthIncome: number,
  monthExpenses: ExpenseEntry[],
  splitRatios: SplitRatios = DEFAULT_SPLIT_RATIOS,
): CategorySummary[] {
  return CATEGORIES.map((cat) => {
    const plannedPercent = splitRatios[cat.id] ?? cat.percent;
    const plannedAmount = round2(monthIncome * (plannedPercent / 100));
    const spentAmount = round2(
      monthExpenses
        .filter((e) => e.category === cat.id)
        .reduce((sum, e) => sum + e.amount, 0),
    );
    const actualPercent = monthIncome > 0 ? round2((spentAmount / monthIncome) * 100) : 0;
    const remainingAmount = round2(plannedAmount - spentAmount);
    const diffAmount = round2(spentAmount - plannedAmount);

    let status: CategorySummary['status'] = 'neutral';
    if (monthIncome > 0) {
      if (spentAmount === 0) {
        status = 'under';
      } else if (diffAmount > 0.01) {
        status = 'over';
      } else if (Math.abs(diffAmount) <= 0.01) {
        status = 'good';
      } else {
        status = 'under';
      }
    } else if (spentAmount > 0) {
      status = 'over';
    }

    return {
      id: cat.id,
      label: cat.label,
      plannedPercent,
      plannedAmount,
      spentAmount,
      actualPercent,
      remainingAmount,
      diffAmount,
      status,
    };
  });
}

export function calculateRespectedPercent(
  monthIncome: number,
  breakdown: CategorySummary[],
): number {
  if (monthIncome <= 0) return 0;
  const totalOverage = breakdown.reduce(
    (sum, c) => sum + Math.max(0, c.spentAmount - c.plannedAmount),
    0,
  );
  const score = Math.max(0, 100 - (totalOverage / monthIncome) * 100);
  return Math.round(score);
}

export function getVariableIncomeAdvice(
  monthIncome: number,
  prevMonthIncome: number,
): {
  trend: 'up' | 'down' | 'neutral';
  title: string;
  message: string;
} {
  if (monthIncome <= 0) {
    return {
      trend: 'neutral',
      title: 'سجل دخلك ديال هاد الشهر',
      message: 'ملي تدخل أول مبلغ، البرنامج غادي يقسمو أوتوماتيك ويعطيك نصيحة على حساب الدخل ديالك.',
    };
  }

  const baseline = prevMonthIncome > 0 ? prevMonthIncome : 4000;
  if (monthIncome >= baseline * 1.15) {
    return {
      trend: 'up',
      title: 'الدخل ديالك طالع هاد الشهر',
      message: 'هاد الشهر الدخل طالع، زيد فـ الادخار والاستثمار، فرصة مزيانة',
    };
  }
  if (monthIncome < Math.min(baseline * 0.85, 3500) || monthIncome <= 3000) {
    return {
      trend: 'down',
      title: 'الدخل هابط هاد الشهر',
      message: 'هاد الشهر الدخل هابط، حافظ على الأساسيات والادخار ونقص من الكماليات',
    };
  }
  return {
    trend: 'neutral',
    title: 'دخل متوازن هاد الشهر',
    message: 'الدخل ديالك مستقر نسبياً، حافظ على النسب ديالك وكمل بهاد الوتيرة.',
  };
}

// Deterministic seeded shuffle so 100-square grids stay nicely mixed and consistent
function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const EXACT_15000_DISTRIBUTION: [number, number][] = [
  [5, 5],
  [15, 5],
  [20, 5],
  [30, 5],
  [50, 12],
  [100, 9],
  [150, 15],
  [200, 15],
  [250, 16],
  [300, 13],
];

const BASE_WEIGHTS = [
  5, 5, 5, 5, 5,
  15, 15, 15, 15, 15,
  20, 20, 20, 20, 20,
  30, 30, 30, 30, 30,
  50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50,
  100, 100, 100, 100, 100, 100, 100, 100, 100,
  150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150,
  200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200,
  250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250, 250,
  300, 300, 300, 300, 300, 300, 300, 300, 300, 300, 300, 300, 300,
];

function snapStep(value: number): number {
  if (value >= 1000) return Math.round(value / 50) * 50;
  if (value >= 250) return Math.round(value / 25) * 25;
  if (value >= 100) return Math.round(value / 10) * 10;
  if (value >= 10) return Math.round(value / 5) * 5;
  return Math.max(1, Math.round(value));
}

export function generateChallengeSquares(
  targetAmountRaw: number,
  seed = Date.now(),
): ChallengeSquare[] {
  const targetAmount = Math.max(100, Math.round(targetAmountRaw));

  let amounts: number[] = [];

  if (targetAmount === 15000) {
    for (const [value, count] of EXACT_15000_DISTRIBUTION) {
      for (let i = 0; i < count; i++) {
        amounts.push(value);
      }
    }
  } else {
    const scale = targetAmount / 15000;
    const minVal = targetAmount >= 1000 ? 5 : 1;
    amounts = BASE_WEIGHTS.map((w) => Math.max(minVal, snapStep(w * scale)));

    let diff = targetAmount - amounts.reduce((a, b) => a + b, 0);

    // Adjust smoothly in chunks of 5 first for clean numbers, then 1 if needed
    const chunkStep = targetAmount >= 500 ? 5 : 1;
    let safety = 0;
    while (Math.abs(diff) >= chunkStep && safety < 20000) {
      const idx = safety % amounts.length;
      if (diff > 0) {
        // Favor medium/large buckets when adding
        const targetIdx = (idx + 50) % amounts.length;
        amounts[targetIdx] += chunkStep;
        diff -= chunkStep;
      } else {
        // Favor larger buckets when subtracting so small squares stay positive
        const targetIdx = amounts.length - 1 - idx;
        if (amounts[targetIdx] - chunkStep >= minVal) {
          amounts[targetIdx] -= chunkStep;
          diff += chunkStep;
        }
      }
      safety++;
    }

    if (diff !== 0) {
      // Final exact 1-dirham reconciliation
      for (let i = amounts.length - 1; i >= 0 && diff !== 0; i--) {
        if (diff > 0) {
          amounts[i] += diff;
          diff = 0;
        } else if (amounts[i] + diff >= 1) {
          amounts[i] += diff;
          diff = 0;
        }
      }
    }
  }

  const shuffled = seededShuffle(amounts, seed);
  return shuffled.map((amount, index) => ({
    index: index + 1,
    amount,
    saved: false,
  }));
}

export function getChallengeStats(challenge: SavingsChallenge) {
  const today = getTodayISO();
  const savedSquares = challenge.squares.filter((s) => s.saved);
  const savedAmount = savedSquares.reduce((sum, s) => sum + s.amount, 0);
  const remainingAmount = Math.max(0, challenge.targetAmount - savedAmount);
  const progressPercent =
    challenge.targetAmount > 0
      ? Math.min(100, Math.round((savedAmount / challenge.targetAmount) * 100))
      : 0;
  const daysLeft = Math.max(0, diffDaysISO(today, challenge.endDate));
  const savedToday = savedSquares.some((s) => s.savedDate === today);
  const completed = savedSquares.length === challenge.squares.length || remainingAmount === 0;

  return {
    savedCount: savedSquares.length,
    totalCount: challenge.squares.length,
    savedAmount,
    remainingAmount,
    progressPercent,
    daysLeft,
    savedToday,
    completed,
  };
}
