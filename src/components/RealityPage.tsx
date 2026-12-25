import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Save, XCircle } from 'lucide-react';
import { AppLanguage, ExpenseEntry, IncomeEntry, MonthlyReflection, SplitRatios } from '../types';
import {
  calculateCategoryBreakdown,
  formatMoney,
  getCurrentMonthKey,
  getMonthKey,
  sumIncome,
} from '../utils/finance';
import { getLanguageDir } from '../utils/i18n';
import {
  getLocalizedCategory,
  getLocalizedMonthLabel,
  getPageStrings,
} from '../utils/locales';

interface RealityPageProps {
  language: AppLanguage;
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  splitRatios: SplitRatios;
  reflections: Record<string, MonthlyReflection>;
  selectedMonth: string;
  onSelectMonth: (monthKey: string) => void;
  onSaveReflection: (monthKey: string, note: string) => void;
}

export const RealityPage: React.FC<RealityPageProps> = ({
  language,
  incomes,
  expenses,
  splitRatios,
  reflections,
  selectedMonth,
  onSelectMonth,
  onSaveReflection,
}) => {
  const p = getPageStrings(language);
  const s = p.reality;
  const isRtl = getLanguageDir(language) === 'rtl';
  const AlignStart = isRtl ? 'text-right' : 'text-left';

  const [noteDraft, setNoteDraft] = useState(
    reflections[selectedMonth]?.improvementNote ?? '',
  );

  useEffect(() => {
    setNoteDraft(reflections[selectedMonth]?.improvementNote ?? '');
  }, [selectedMonth, reflections]);

  const availableMonths = useMemo(() => {
    const keys = new Set<string>([getCurrentMonthKey()]);
    incomes.forEach((i) => keys.add(getMonthKey(i.date)));
    expenses.forEach((e) => keys.add(getMonthKey(e.date)));
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [incomes, expenses]);

  const monthIncome = useMemo(
    () => sumIncome(incomes.filter((i) => getMonthKey(i.date) === selectedMonth)),
    [incomes, selectedMonth],
  );
  const monthExpenses = useMemo(
    () => expenses.filter((e) => getMonthKey(e.date) === selectedMonth),
    [expenses, selectedMonth],
  );

  const breakdown = useMemo(
    () => calculateCategoryBreakdown(monthIncome, monthExpenses, splitRatios),
    [monthIncome, monthExpenses, splitRatios],
  );

  const exceededCategories = breakdown.filter((cat) => cat.status === 'over');
  const respectedSplit = monthIncome > 0 && exceededCategories.length === 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b gold-divider">
        <div>
          <p className="text-xs font-semibold text-[#9E7B3B] mb-1">
            {s.eyebrow}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D2E] text-balance">
            {s.title}
          </h1>
        </div>

        <label className="flex items-center gap-2 text-sm shrink-0">
          <span className="text-xs font-semibold text-[#5C6B64]">{s.monthLabel}</span>
          <select
            value={selectedMonth}
            onChange={(e) => onSelectMonth(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl bg-[#FFFDF9] border border-[#C9A86A]/70 text-[#0F3D2E] font-semibold"
          >
            {availableMonths.map((mk) => (
              <option key={mk} value={mk}>
                {getLocalizedMonthLabel(language, mk)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Month Income Header Banner */}
      <section className="rounded-2xl p-5 bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#E8D8B5]">
            {s.bannerTitle} {getLocalizedMonthLabel(language, selectedMonth)}
          </p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#C9A86A] tabular-nums mt-1">
            {formatMoney(monthIncome)}
          </p>
        </div>
        <p className="text-xs text-[#F9F4EB]/80 max-w-xs leading-relaxed">
          {s.bannerRule}
        </p>
      </section>

      {/* Comparison Table */}
      <section className="gold-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className={`w-full text-sm ${AlignStart}`}>
            <thead className="bg-[#EFE2C6]/45 text-[#0F3D2E] border-b gold-divider">
              <tr>
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">{s.colCategory}</th>
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">{s.colPlanned}</th>
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">{s.colActual}</th>
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">{s.colResult}</th>
              </tr>
            </thead>
            <tbody className="divide-y gold-divider">
              {breakdown.map((row) => {
                const isOver = row.status === 'over';
                const isExact = row.status === 'good';
                const catLocale = getLocalizedCategory(language, row.id);
                return (
                  <tr key={row.id} className="hover:bg-[#F9F4EB]/70 transition-colors">
                    <td className="py-4 px-4 font-bold text-[#0F3D2E] whitespace-nowrap">
                      {catLocale.label}
                    </td>
                    <td className="py-4 px-4 tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-[#0F3D2E] block">
                        {formatMoney(row.plannedAmount)}
                      </span>
                      <span className="text-xs text-[#5C6B64]">{row.plannedPercent}%</span>
                    </td>
                    <td className="py-4 px-4 tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-[#132A22] block">
                        {formatMoney(row.spentAmount)}
                      </span>
                      <span className="text-xs text-[#5C6B64]">
                        {monthIncome > 0 ? `${row.actualPercent}%` : '—'}
                      </span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {monthIncome === 0 && row.spentAmount === 0 ? (
                        <span className="text-xs text-[#5C6B64]">—</span>
                      ) : isOver ? (
                        <span className="font-bold text-[#B42318] tabular-nums">
                          {s.overPrefix} {formatMoney(Math.abs(row.diffAmount))}
                        </span>
                      ) : isExact ? (
                        <span className="font-bold text-[#156E4B]">{s.exactOk}</span>
                      ) : (
                        <span className="font-bold text-[#156E4B] tabular-nums">
                          {s.underPrefix} {formatMoney(Math.abs(row.diffAmount))}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Reflection Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <div className="gold-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[#5C6B64]">{s.respectedQ}</p>
              <p
                className={`font-display text-2xl font-bold mt-1 flex items-center gap-2 ${
                  monthIncome === 0
                    ? 'text-[#5C6B64]'
                    : respectedSplit
                    ? 'text-[#156E4B]'
                    : 'text-[#B42318]'
                }`}
              >
                {monthIncome === 0 ? (
                  <span>{s.recordFirst}</span>
                ) : respectedSplit ? (
                  <>
                    <CheckCircle2 className="w-6 h-6 shrink-0" />
                    <span>{s.respectedYes}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-6 h-6 shrink-0" />
                    <span>{s.respectedNo}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t gold-divider">
            <p className="text-xs font-semibold text-[#5C6B64] mb-1.5">
              {s.exceededTitle}
            </p>
            {exceededCategories.length === 0 ? (
              <p className="text-sm font-medium text-[#156E4B]">
                {s.exceededNone}
              </p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {exceededCategories.map((cat) => (
                  <li key={cat.id} className="flex items-center justify-between text-[#B42318] gap-2">
                    <span className="font-bold">{getLocalizedCategory(language, cat.id).label}</span>
                    <span className="tabular-nums text-xs sm:text-sm">
                      {s.overPrefix} {formatMoney(cat.diffAmount)} ({cat.actualPercent}%{' '}
                      {s.exceededInstead} {cat.plannedPercent}%)
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Improvement Note */}
        <div className="gold-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <label className="block space-y-2">
            <span className="font-display text-lg font-bold text-[#0F3D2E] block">
              {s.reflectionTitle}
            </span>
            <textarea
              rows={4}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder={s.reflectionPlaceholder}
              className="w-full p-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/65 text-[#0F3D2E] text-sm leading-relaxed focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40 resize-none"
            />
          </label>
          <button
            type="button"
            onClick={() => onSaveReflection(selectedMonth, noteDraft)}
            className="min-h-[44px] px-5 rounded-xl gold-button inline-flex items-center justify-center gap-2 text-sm self-start"
          >
            <Save className="w-4 h-4" />
            <span>{s.saveNoteBtn}</span>
          </button>
        </div>
      </section>
    </div>
  );
};
