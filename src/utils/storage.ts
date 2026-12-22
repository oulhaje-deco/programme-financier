import {
  AppData,
  CATEGORIES,
  DEFAULT_SPLIT_RATIOS,
  DEFAULT_WHATSAPP_SETTINGS,
  EMPTY_APP_DATA,
  SplitRatios,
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

const STORAGE_KEY = 'barnamaji_mali_v1';

export function loadAppData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_APP_DATA;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      incomes: Array.isArray(parsed.incomes) ? parsed.incomes : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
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
        note: 'مياوم - خدمة سريعة',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'inc-s2',
        date: `${thisMonth}-05`,
        amount: 1000,
        source: 'service',
        note: 'تسليم خدمة للزبون',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'inc-s3',
        date: `${thisMonth}-12`,
        amount: 2700,
        source: 'project',
        note: 'دفعة من مشروع',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'inc-s4',
        date: `${prevMonth}-18`,
        amount: 8000,
        source: 'project',
        note: 'شهر طالع - مشروع كبير',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'inc-s5',
        date: `${twoMonthsAgo}-14`,
        amount: 3000,
        source: 'daily',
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
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s2',
        date: `${thisMonth}-03`,
        title: 'كرا وفواتير الماء والضو',
        amount: 1850,
        category: 'essentials',
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s3',
        date: `${thisMonth}-09`,
        title: 'انترنت ونقل',
        amount: 230,
        category: 'essentials',
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s4',
        date: `${thisMonth}-10`,
        title: 'قهوة وخروج',
        amount: 180,
        category: 'luxuries',
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s5',
        date: `${thisMonth}-15`,
        title: 'صدقة',
        amount: 200,
        category: 'charity',
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s6',
        date: `${prevMonth}-20`,
        title: 'مصاريف أساسية',
        amount: 3600,
        category: 'essentials',
        note: '',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'exp-s7',
        date: `${twoMonthsAgo}-22`,
        title: 'مصاريف أساسية',
        amount: 1600,
        category: 'essentials',
        note: '',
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
  };
}
