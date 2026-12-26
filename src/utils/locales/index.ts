import {
  AppLanguage,
  CategoryId,
  IncomeSource,
  WalletAccount,
} from '../../types';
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
