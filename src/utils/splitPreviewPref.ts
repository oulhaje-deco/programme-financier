import { round2 } from './finance';

export type IncomePreviewMode = 'all' | 'month' | 'week' | 'custom';

export interface SplitPreviewPref {
  mode: 'all' | 'partial';
  amount: string;
  incomeMode: IncomePreviewMode;
}

export const WALLET_SPLIT_PREF_KEY = 'barnamaji_mali_wallet_split_v1';

const DEFAULT_PREF: SplitPreviewPref = {
  mode: 'all',
  amount: '',
  incomeMode: 'all',
};

function isIncomePreviewMode(value: unknown): value is IncomePreviewMode {
  return value === 'all' || value === 'month' || value === 'week' || value === 'custom';
}

export function loadSplitPreviewPref(): SplitPreviewPref {
  try {
    const raw = window.localStorage.getItem(WALLET_SPLIT_PREF_KEY);
    if (!raw) return DEFAULT_PREF;
    const parsed = JSON.parse(raw) as {
      mode?: unknown;
      amount?: unknown;
      incomeMode?: unknown;
    };
    const mode = parsed.mode === 'partial' ? 'partial' : 'all';
    const amount = typeof parsed.amount === 'string' ? parsed.amount : '';
    const incomeMode: IncomePreviewMode =
      mode === 'partial'
        ? 'custom'
        : isIncomePreviewMode(parsed.incomeMode)
        ? parsed.incomeMode
        : 'all';
    return { mode, amount, incomeMode };
  } catch {
    return DEFAULT_PREF;
  }
}

export function saveSplitPreviewPref(pref: SplitPreviewPref): void {
  try {
    window.localStorage.setItem(WALLET_SPLIT_PREF_KEY, JSON.stringify(pref));
  } catch {
    // Ignore storage errors gracefully
  }
}

const ARABIC_INDIC_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

export function parseLocalizedAmount(raw: string): number {
  if (!raw) return 0;

  let normalized = raw
    .trim()
    .replace(/[٠-٩۰-۹]/g, (digit) => ARABIC_INDIC_MAP[digit] ?? digit)
    .replace(/٫/g, '.')
    .replace(/٬/g, '')
    .replace(/[\s\u00A0\u200F\u200E]/g, '')
    .replace(/درهم|DH|MAD|€|\$/gi, '');

  if (!normalized) return 0;

  if (normalized.includes(',') && normalized.includes('.')) {
    if (normalized.lastIndexOf(',') > normalized.lastIndexOf('.')) {
      normalized = normalized.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = normalized.replace(/,/g, '');
    }
  } else if (normalized.includes(',')) {
    // Treat comma followed by groups of exactly 3 digits as thousands separator
    if (/^\d{1,3}(,\d{3})+$/.test(normalized)) {
      normalized = normalized.replace(/,/g, '');
    } else {
      normalized = normalized.replace(',', '.');
    }
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return round2(parsed);
}
