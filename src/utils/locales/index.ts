import {
  AppLanguage,
  CategoryId,
  ExpenseEntry,
  IncomeEntry,
  IncomeSource,
  SavingsChallenge,
  SplitRatios,
  WalletAccount,
  WhatsAppAlertSettings,
} from '../../types';
import {
  calculateCategoryBreakdown,
  calculateRespectedPercent,
  formatMoney,
  getChallengeStats,
  getCurrentMonthKey,
  getDaysInMonth,
  getMonthKey,
  getPreviousMonthKey,
  getTodayISO,
  getYearFromDate,
  isInCurrentWeek,
  round2,
  sumExpenses,
  sumIncome,
} from '../finance';
import { PageStrings } from './types';
import { AR_MA_STRINGS } from './arMa';
import { AR_STRINGS } from './ar';
import { FR_STRINGS } from './fr';
import { EN_STRINGS } from './en';
import { ES_STRINGS } from './es';

export type { PageStrings, ReadyChallengeLabels } from './types';

export const PAGE_STRINGS_MAP: Record<AppLanguage, PageStrings> = {
  'ar-ma': AR_MA_STRINGS,
  ar: AR_STRINGS,
  fr: FR_STRINGS,
  en: EN_STRINGS,
  es: ES_STRINGS,
};

export function getPageStrings(language: AppLanguage): PageStrings {
  return PAGE_STRINGS_MAP[language] ?? AR_MA_STRINGS;
}

export function getLocalizedCategory(language: AppLanguage, categoryId: CategoryId) {
  return getPageStrings(language).common.categories[categoryId];
}

export function getLocalizedIncomeSource(language: AppLanguage, source: IncomeSource): string {
  return getPageStrings(language).common.incomeSources[source];
}

export function getLocalizedMonthLabel(language: AppLanguage, monthKey: string): string {
  const [year, month] = monthKey.split('-');
  const idx = Number(month) - 1;
  const monthName = getPageStrings(language).common.months[idx] ?? month;
  return `${monthName} ${year}`;
}

export function getWalletDisplayName(
  wallet: Pick<WalletAccount, 'id' | 'name'> | undefined,
  language: AppLanguage,
): string {
  if (!wallet) return getPageStrings(language).wallets.deletedWallet;
  const defaults = getPageStrings(language).common.defaultWallets;
  if (
    wallet.id === 'cash' &&
    ['الكاش', 'النقد', 'Cash', 'Espèces', 'Efectivo'].includes(wallet.name)
  ) {
    return defaults.cash;
  }
  if (
    wallet.id === 'bank' &&
    ['الكونط / البنك', 'الحساب / البنك', 'Compte / Banque', 'Bank Account', 'Cuenta / Banco'].includes(wallet.name)
  ) {
    return defaults.bank;
  }
  return wallet.name;
}

export function getLocalizedVariableAdvice(
  language: AppLanguage,
  currentIncome: number,
  previousIncome: number,
): { title: string; message: string; tone: 'up' | 'down' | 'neutral' } {
  const s = getPageStrings(language).split;
  if (currentIncome <= 0) {
    return { title: s.adviceNoDataTitle, message: s.adviceNoDataMsg, tone: 'neutral' };
  }
  if (previousIncome <= 0) {
    return { title: s.adviceFirstTitle, message: s.adviceFirstMsg, tone: 'neutral' };
  }
  const diff = (currentIncome - previousIncome) / previousIncome;
  if (diff >= 0.15) {
    return { title: s.adviceUpTitle, message: s.adviceUpMsg, tone: 'up' };
  }
  if (diff <= -0.15) {
    return { title: s.adviceDownTitle, message: s.adviceDownMsg, tone: 'down' };
  }
  return { title: s.adviceSteadyTitle, message: s.adviceSteadyMsg, tone: 'neutral' };
}

export interface LocalizedWaPreviewItem {
  id: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'challenge' | 'ratio' | 'variable';
  key: keyof WhatsAppAlertSettings;
  title: string;
  schedule: string;
  message: string;
}

export function buildLocalizedWaPreviews(
  language: AppLanguage,
  incomes: IncomeEntry[],
  expenses: ExpenseEntry[],
  challenges: SavingsChallenge[],
  splitRatios: SplitRatios,
): LocalizedWaPreviewItem[] {
  const p = getPageStrings(language);
  const labels = p.waAlerts.previewLabels;
  const today = getTodayISO();
  const currentMonth = getCurrentMonthKey();
  const prevMonth = getPreviousMonthKey(currentMonth);
  const year = Number(today.slice(0, 4));

  const todayIncome = sumIncome(incomes.filter((i) => i.date === today));
  const todayExpenses = sumExpenses(expenses.filter((e) => e.date === today));
  const weekIncome = sumIncome(incomes.filter((i) => isInCurrentWeek(i.date, today)));
  const weekExpenses = sumExpenses(expenses.filter((e) => isInCurrentWeek(e.date, today)));
  const weekDiff = round2(weekExpenses - weekIncome);

  const monthIncome = sumIncome(incomes.filter((i) => getMonthKey(i.date) === currentMonth));
  const monthExpenseList = expenses.filter((e) => getMonthKey(e.date) === currentMonth);
  const monthExpenses = sumExpenses(monthExpenseList);
  const daysInMonth = getDaysInMonth(currentMonth);
  const dailyRemaining = round2((monthIncome > 0 ? monthIncome / daysInMonth : 0) - todayExpenses);
  const monthSavings = round2(monthIncome * (splitRatios.savings / 100));

  const yearIncome = sumIncome(incomes.filter((i) => getYearFromDate(i.date) === year));
  const yearSavings = round2(yearIncome * (splitRatios.savings / 100));
  const yearCharity = round2(yearIncome * (splitRatios.charity / 100));

  const prevMonthIncome = sumIncome(incomes.filter((i) => getMonthKey(i.date) === prevMonth));
  const breakdown = calculateCategoryBreakdown(monthIncome, monthExpenseList, splitRatios);
  const respectedPct = calculateRespectedPercent(monthIncome, breakdown);
  const primaryExceeded = breakdown.find((cat) => cat.status === 'over');
  const challenge = challenges[0];
  const advice = getLocalizedVariableAdvice(language, monthIncome, prevMonthIncome);

  const cLabel = (id: CategoryId) => p.common.categories[id].label;

  const challengeMsg = (() => {
    if (!challenge) {
      if (language === 'fr') return 'Commencez votre premier défi d’épargne (100 cases) pour suivre vos progrès ici.';
      if (language === 'en') return 'Start your first 100-square savings challenge to track progress here.';
      if (language === 'es') return 'Empieza tu primer reto de ahorro (100 casillas) para seguir tu progreso aquí.';
      if (language === 'ar') return 'ابدأ أول تحدي ادخار بـ 100 مربع لمتابعة تقدمك هنا.';
      return 'بدا أول تحدي ادخار ديال 100 مربع باش تتابع التقدم ديالك هنا.';
    }
    const stats = getChallengeStats(challenge);
    if (stats.completed) {
      if (language === 'fr') return `Bravo ! Vous avez terminé « ${challenge.name} » (${formatMoney(challenge.targetAmount)}).`;
      if (language === 'en') return `Congrats! You completed “${challenge.name}” (${formatMoney(challenge.targetAmount)}).`;
      if (language === 'es') return `¡Felicidades! Completaste «${challenge.name}» (${formatMoney(challenge.targetAmount)}).`;
      return `مبروك! ساليتي تحدي «${challenge.name}» (${formatMoney(challenge.targetAmount)}).`;
    }
    if (language === 'fr') return `Il reste ${formatMoney(stats.remainingAmount)} pour terminer « ${challenge.name} » (${stats.progressPercent}%).`;
    if (language === 'en') return `${formatMoney(stats.remainingAmount)} left to finish “${challenge.name}” (${stats.progressPercent}%).`;
    if (language === 'es') return `Faltan ${formatMoney(stats.remainingAmount)} para terminar «${challenge.name}» (${stats.progressPercent}%).`;
    if (language === 'ar') return `بقي ${formatMoney(stats.remainingAmount)} لإتمام تحدي «${challenge.name}» (${stats.progressPercent}%).`;
    return `باقي ${formatMoney(stats.remainingAmount)} باش تكمل «${challenge.name}» (${stats.progressPercent}%).`;
  })();

  const ratioMsg = (() => {
    if (!primaryExceeded) {
      if (language === 'fr') return 'Parfait ! Toutes les catégories respectent vos ratios ce mois-ci.';
      if (language === 'en') return 'Great! Every category is within your split ratios this month.';
      if (language === 'es') return '¡Genial! Todas las categorías respetan tus porcentajes este mes.';
      if (language === 'ar') return 'ممتاز، جميع الأقسام ضمن النسب المحددة هذا الشهر.';
      return 'ممتاز، جميع الأقسام محترمة النسب ديالك هاد الشهر.';
    }
    if (language === 'fr') return `Attention : dépassement en « ${cLabel(primaryExceeded.id)} » (+${formatMoney(primaryExceeded.diffAmount)}).`;
    if (language === 'en') return `Alert: exceeded “${cLabel(primaryExceeded.id)}” by ${formatMoney(primaryExceeded.diffAmount)}.`;
    if (language === 'es') return `Aviso: exceso en «${cLabel(primaryExceeded.id)}» (+${formatMoney(primaryExceeded.diffAmount)}).`;
    if (language === 'ar') return `تنبيه: تجاوزت قسم «${cLabel(primaryExceeded.id)}» بمبلغ ${formatMoney(primaryExceeded.diffAmount)}.`;
    return `تنبيه: فتي قسم «${cLabel(primaryExceeded.id)}» بـ ${formatMoney(primaryExceeded.diffAmount)}.`;
  })();

  const dailyMsg =
    language === 'fr'
      ? `Aujourd’hui : revenus ${formatMoney(todayIncome)} | dépenses ${formatMoney(todayExpenses)} | solde ${formatMoney(dailyRemaining)}.`
      : language === 'en'
        ? `Today: income ${formatMoney(todayIncome)} | expenses ${formatMoney(todayExpenses)} | remaining ${formatMoney(dailyRemaining)}.`
        : language === 'es'
          ? `Hoy: ingresos ${formatMoney(todayIncome)} | gastos ${formatMoney(todayExpenses)} | restante ${formatMoney(dailyRemaining)}.`
          : language === 'ar'
            ? `اليوم: الدخل ${formatMoney(todayIncome)} | المصاريف ${formatMoney(todayExpenses)} | الباقي ${formatMoney(dailyRemaining)}.`
            : `اليوم: دخلتي ${formatMoney(todayIncome)} | صرفتي ${formatMoney(todayExpenses)} | باقي ${formatMoney(dailyRemaining)}.`;

  const weeklyMsg =
    language === 'fr'
      ? `Semaine : revenus ${formatMoney(weekIncome)} | dépenses ${formatMoney(weekExpenses)} | ${weekDiff > 0 ? `dépassement ${formatMoney(weekDiff)}` : 'sous le plafond'}.`
      : language === 'en'
        ? `Week: income ${formatMoney(weekIncome)} | expenses ${formatMoney(weekExpenses)} | ${weekDiff > 0 ? `over by ${formatMoney(weekDiff)}` : 'within limit'}.`
        : language === 'es'
          ? `Semana: ingresos ${formatMoney(weekIncome)} | gastos ${formatMoney(weekExpenses)} | ${weekDiff > 0 ? `exceso ${formatMoney(weekDiff)}` : 'bajo control'}.`
          : language === 'ar'
            ? `الأسبوع: الدخل ${formatMoney(weekIncome)} | المصاريف ${formatMoney(weekExpenses)} | ${weekDiff > 0 ? `تجاوز ${formatMoney(weekDiff)}` : 'ضمن الحد'}.`
            : `السيمانة: دخلتي ${formatMoney(weekIncome)} | صرفتي ${formatMoney(weekExpenses)} | ${weekDiff > 0 ? `فتي الحد بـ ${formatMoney(weekDiff)}` : 'مازال مزيان'}.`;

  const monthlyMsg =
    language === 'fr'
      ? `${getLocalizedMonthLabel(language, currentMonth)} : revenus ${formatMoney(monthIncome)} | dépenses ${formatMoney(monthExpenses)} | épargne ${formatMoney(monthSavings)} (${respectedPct}%).`
      : language === 'en'
        ? `${getLocalizedMonthLabel(language, currentMonth)}: income ${formatMoney(monthIncome)} | expenses ${formatMoney(monthExpenses)} | savings ${formatMoney(monthSavings)} (${respectedPct}%).`
        : language === 'es'
          ? `${getLocalizedMonthLabel(language, currentMonth)}: ingresos ${formatMoney(monthIncome)} | gastos ${formatMoney(monthExpenses)} | ahorro ${formatMoney(monthSavings)} (${respectedPct}%).`
          : `${getLocalizedMonthLabel(language, currentMonth)}: الدخل ${formatMoney(monthIncome)} | المصاريف ${formatMoney(monthExpenses)} | الادخار ${formatMoney(monthSavings)} (${respectedPct}%).`;

  const yearlyMsg =
    language === 'fr'
      ? `Année ${year} : revenus ${formatMoney(yearIncome)} | épargne ${formatMoney(yearSavings)} | charité ${formatMoney(yearCharity)}.`
      : language === 'en'
        ? `Year ${year}: income ${formatMoney(yearIncome)} | savings ${formatMoney(yearSavings)} | charity ${formatMoney(yearCharity)}.`
        : language === 'es'
          ? `Año ${year}: ingresos ${formatMoney(yearIncome)} | ahorro ${formatMoney(yearSavings)} | caridad ${formatMoney(yearCharity)}.`
          : language === 'ar'
            ? `سنة ${year}: الدخل ${formatMoney(yearIncome)} | الادخار ${formatMoney(yearSavings)} | الصدقة ${formatMoney(yearCharity)}.`
            : `عام ${year}: دخلتي ${formatMoney(yearIncome)} | ادخرتي ${formatMoney(yearSavings)} | صدقة ${formatMoney(yearCharity)}.`;

  return [
    { id: 'daily', key: 'dailyEnabled', title: labels.daily.title, schedule: labels.daily.schedule, message: dailyMsg },
    { id: 'weekly', key: 'weeklyEnabled', title: labels.weekly.title, schedule: labels.weekly.schedule, message: weeklyMsg },
    { id: 'monthly', key: 'monthlyEnabled', title: labels.monthly.title, schedule: labels.monthly.schedule, message: monthlyMsg },
    { id: 'yearly', key: 'yearlyEnabled', title: labels.yearly.title, schedule: labels.yearly.schedule, message: yearlyMsg },
    { id: 'challenge', key: 'challengeEnabled', title: labels.challenge.title, schedule: labels.challenge.schedule, message: challengeMsg },
    { id: 'ratio', key: 'ratioEnabled', title: labels.ratio.title, schedule: labels.ratio.schedule, message: ratioMsg },
    { id: 'variable', key: 'variableIncomeEnabled', title: labels.variable.title, schedule: labels.variable.schedule, message: `${advice.title} — ${advice.message}` },
  ];
}
