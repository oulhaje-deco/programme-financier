import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  RotateCcw,
  SlidersHorizontal,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  CATEGORIES,
  CategoryId,
  DEFAULT_SPLIT_RATIOS,
  ExpenseEntry,
  IncomeEntry,
  SplitRatios,
} from '../types';
import {
  calculateCategoryBreakdown,
  formatDateDisplay,
  formatMoney,
  getCurrentMonthKey,
  getMonthKey,
  getPreviousMonthKey,
  round2,
  sumIncome,
} from '../utils/finance';
import { getLanguageDir } from '../utils/i18n';
import {
  getLocalizedCategory,
  getLocalizedIncomeSource,
  getLocalizedMonthLabel,
  getLocalizedVariableAdvice,
  getPageStrings,
} from '../utils/locales';

interface SplitPageProps {
  language: AppLanguage;
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  splitRatios: SplitRatios;
  onSaveSplitRatios: (next: SplitRatios) => void;
  selectedMonth: string;
  onSelectMonth: (monthKey: string) => void;
  autoOpenEditor?: boolean;
  onConsumeAutoOpenEditor?: () => void;
}

export const SplitPage: React.FC<SplitPageProps> = ({
  language,
  incomes,
  expenses,
  splitRatios,
  onSaveSplitRatios,
  selectedMonth,
  onSelectMonth,
  autoOpenEditor = false,
  onConsumeAutoOpenEditor,
}) => {
  const p = getPageStrings(language);
  const s = p.split;
  const c = p.common;
  const isRtl = getLanguageDir(language) === 'rtl';
  const AlignStart = isRtl ? 'text-right' : 'text-left';

  const presetExamples = [
    { label: s.presetSmall, amount: 300 },
    { label: s.presetBig, amount: 1000 },
    { label: s.presetLowMonth, amount: 3000 },
    { label: s.presetHighMonth, amount: 8000 },
  ];

  const [testAmount, setTestAmount] = useState('1000');
  const [isEditingRatios, setIsEditingRatios] = useState(autoOpenEditor);
  const [draftRatios, setDraftRatios] = useState<SplitRatios>(splitRatios);

  useEffect(() => {
    if (autoOpenEditor) {
      setDraftRatios({ ...splitRatios });
      setIsEditingRatios(true);
      onConsumeAutoOpenEditor?.();
    }
  }, [autoOpenEditor, splitRatios, onConsumeAutoOpenEditor]);

  const openRatioEditor = () => {
    setDraftRatios({ ...splitRatios });
    setIsEditingRatios(true);
  };

  const handleDraftChange = (id: CategoryId, rawValue: string) => {
    if (rawValue === '') {
      setDraftRatios((prev) => ({ ...prev, [id]: 0 }));
      return;
    }
    const num = Number(rawValue);
    if (!Number.isFinite(num)) return;
    const clamped = Math.max(0, Math.min(100, round2(num)));
    setDraftRatios((prev) => ({ ...prev, [id]: clamped }));
  };

  const draftTotal = round2(
    CATEGORIES.reduce((sum, cat) => sum + (Number(draftRatios[cat.id]) || 0), 0),
  );
  const draftDiff = round2(100 - draftTotal);
  const isDraftValid = Math.abs(draftDiff) <= 0.01;

  const handleSaveRatios = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDraftValid) return;
    onSaveSplitRatios({ ...draftRatios });
    setIsEditingRatios(false);
  };

  const availableMonths = useMemo(() => {
    const keys = new Set<string>([getCurrentMonthKey()]);
    incomes.forEach((i) => keys.add(getMonthKey(i.date)));
    expenses.forEach((e) => keys.add(getMonthKey(e.date)));
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [incomes, expenses]);

  const monthIncomes = useMemo(
    () => incomes.filter((i) => getMonthKey(i.date) === selectedMonth),
    [incomes, selectedMonth],
  );
  const monthExpenses = useMemo(
    () => expenses.filter((e) => getMonthKey(e.date) === selectedMonth),
    [expenses, selectedMonth],
  );

  const monthTotal = useMemo(() => sumIncome(monthIncomes), [monthIncomes]);
  const prevMonthKey = getPreviousMonthKey(selectedMonth);
  const prevMonthTotal = useMemo(
    () => sumIncome(incomes.filter((i) => getMonthKey(i.date) === prevMonthKey)),
    [incomes, prevMonthKey],
  );

  const breakdown = useMemo(
    () => calculateCategoryBreakdown(monthTotal, monthExpenses, splitRatios),
    [monthTotal, monthExpenses, splitRatios],
  );

  const advice = useMemo(
    () => getLocalizedVariableAdvice(language, monthTotal, prevMonthTotal),
    [language, monthTotal, prevMonthTotal],
  );

  const calcNum = Number(testAmount);
  const validCalc = Number.isFinite(calcNum) && calcNum > 0;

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

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => (isEditingRatios ? setIsEditingRatios(false) : openRatioEditor())}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              isEditingRatios
                ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]'
                : 'border border-[#C9A86A] text-[#0F3D2E] bg-[#FFFDF9] hover:bg-[#EFE2C6]/65'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{isEditingRatios ? s.closeEditorBtn : s.editRatiosBtn}</span>
          </button>

          <label className="flex items-center gap-2 text-sm shrink-0">
            <span className="text-xs font-semibold text-[#5C6B64]">{s.monthLabel}</span>
            <select
              value={selectedMonth}
              onChange={(e) => onSelectMonth(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-[#FFFDF9] border border-[#C9A86A]/70 text-[#0F3D2E] font-semibold focus:outline-none focus:border-[#0F3D2E]"
            >
              {availableMonths.map((mk) => (
                <option key={mk} value={mk}>
                  {getLocalizedMonthLabel(language, mk)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Inline Automatic Split Ratio Editor */}
      {isEditingRatios && (
        <form
          onSubmit={handleSaveRatios}
          className="gold-card rounded-2xl p-5 sm:p-6 space-y-5 border-[#C9A86A]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b gold-divider">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
                {s.editorTitle}
              </h2>
              <p className="text-xs text-[#5C6B64] mt-0.5">{s.editorDesc}</p>
            </div>
            <span
              className={`font-display text-base font-bold tabular-nums whitespace-nowrap ${
                isDraftValid ? 'text-[#156E4B]' : 'text-[#B42318]'
              }`}
            >
              {s.totalLabel} {draftTotal}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((cat) => {
              const catLocale = getLocalizedCategory(language, cat.id);
              return (
                <label
                  key={cat.id}
                  className="rounded-xl p-3.5 bg-[#F9F4EB] border border-[#C9A86A]/45 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="block text-sm font-bold text-[#0F3D2E]">
                      {catLocale.label}
                    </span>
                    <span className="block text-[11px] text-[#5C6B64] truncate">
                      {catLocale.description}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="100"
                      step="any"
                      value={draftRatios[cat.id]}
                      onChange={(e) => handleDraftChange(cat.id, e.target.value)}
                      aria-label={catLocale.label}
                      className="w-20 min-h-[42px] px-2.5 rounded-lg bg-[#FFFDF9] border border-[#C9A86A] text-center font-bold text-[#0F3D2E] tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
                    />
                    <span className="text-sm font-bold text-[#9E7B3B]">%</span>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <p
              className={`text-xs font-semibold ${
                isDraftValid ? 'text-[#156E4B]' : 'text-[#B42318]'
              }`}
              role="status"
            >
              {isDraftValid
                ? s.exactOk
                : draftDiff > 0
                ? `${s.missingPct} ${draftDiff}%`
                : `${s.extraPct} ${Math.abs(draftDiff)}%`}
            </p>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDraftRatios({ ...DEFAULT_SPLIT_RATIOS })}
                className="min-h-[42px] px-3.5 rounded-xl border border-[#C9A86A]/70 text-xs font-semibold text-[#0F3D2E] inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{s.resetDefaults}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsEditingRatios(false)}
                className="min-h-[42px] px-3.5 rounded-xl border border-[#C9A86A]/50 text-xs font-semibold text-[#5C6B64] inline-flex items-center gap-1 hover:text-[#0F3D2E] transition-colors whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                <span>{c.cancel}</span>
              </button>
              <button
                type="submit"
                disabled={!isDraftValid}
                className={`min-h-[42px] px-5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${
                  isDraftValid
                    ? 'gold-button'
                    : 'bg-[#EFE2C6] text-[#5C6B64]/65 cursor-not-allowed'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{s.saveRatiosBtn}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Variable Income Smart Advice */}
      <section
        className={`rounded-2xl p-4 sm:p-5 border flex items-start gap-3 ${
          advice.tone === 'down'
            ? 'bg-[#FDF4F2] border-[#D98276] text-[#7A2018]'
            : advice.tone === 'up'
            ? 'bg-[#EAF4EF] border-[#7AB59C] text-[#0F3D2E]'
            : 'gold-card text-[#0F3D2E]'
        }`}
      >
        <div className="mt-0.5 shrink-0">
          {advice.tone === 'down' ? (
            <AlertTriangle className="w-5 h-5 text-[#B42318]" />
          ) : (
            <TrendingUp className="w-5 h-5 text-[#156E4B]" />
          )}
        </div>
        <div className="min-w-0">
          <p className="font-display font-bold text-base">{advice.title}</p>
          <p className="text-sm mt-0.5 leading-relaxed">{advice.message}</p>
        </div>
      </section>

      {/* Monthly Total Bar */}
      <section className="rounded-2xl p-5 bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#E8D8B5]">
            {s.monthTotalLabel} {getLocalizedMonthLabel(language, selectedMonth)}
          </p>
          <p className="font-display text-3xl font-bold text-[#C9A86A] tabular-nums mt-1">
            {formatMoney(monthTotal)}
          </p>
        </div>
        <p className="text-xs text-[#F9F4EB]/80 max-w-xs leading-relaxed">
          {s.monthTotalDesc}
        </p>
      </section>

      {/* 6 Categories Breakdown Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {breakdown.map((item) => {
          const cfg = CATEGORIES.find((cat) => cat.id === item.id)!;
          const catLocale = getLocalizedCategory(language, item.id);
          const spentRatio =
            item.plannedAmount > 0
              ? Math.min(100, Math.round((item.spentAmount / item.plannedAmount) * 100))
              : item.spentAmount > 0
              ? 100
              : 0;
          const isOver = item.remainingAmount < 0;

          return (
            <div key={item.id} className="gold-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
                      {catLocale.label}
                    </h2>
                    <p className="text-xs text-[#5C6B64] mt-0.5">{catLocale.description}</p>
                  </div>
                  <span className="font-display text-lg font-bold text-[#9E7B3B] tabular-nums shrink-0">
                    {item.plannedPercent}%
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t gold-divider space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[#5C6B64]">{s.plannedLabel}</span>
                    <span className="font-bold text-[#0F3D2E] tabular-nums">
                      {formatMoney(item.plannedAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#5C6B64]">{s.spentLabel}</span>
                    <span className="font-semibold text-[#132A22] tabular-nums">
                      {formatMoney(item.spentAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#5C6B64]">{isOver ? s.overLabel : s.remainingLabel}</span>
                    <span
                      className={`font-bold tabular-nums ${
                        isOver ? 'text-[#B42318]' : 'text-[#156E4B]'
                      }`}
                    >
                      {formatMoney(Math.abs(item.remainingAmount))}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="h-2.5 w-full rounded-full bg-[#EFE2C6] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${spentRatio}%`,
                      backgroundColor: isOver ? '#B42318' : cfg.barColor,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#5C6B64]">
                  <span>{isOver ? s.overHint : s.usedHint}</span>
                  <span className="tabular-nums font-semibold">{spentRatio}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Interactive Calculator */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
              {s.calcTitle}
            </h2>
            <p className="text-xs text-[#5C6B64]">{s.calcDesc}</p>
          </div>

          <input
            type="number"
            inputMode="decimal"
            min="0"
            value={testAmount}
            onChange={(e) => setTestAmount(e.target.value)}
            aria-label={s.calcAria}
            className="w-full sm:w-44 min-h-[42px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A] text-[#0F3D2E] font-bold tabular-nums focus:outline-none focus:border-[#0F3D2E]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {presetExamples.map((ex) => {
            const active = Number(testAmount) === ex.amount;
            return (
              <button
                key={ex.amount}
                type="button"
                onClick={() => setTestAmount(String(ex.amount))}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]'
                    : 'bg-[#F9F4EB] text-[#0F3D2E] border border-[#C9A86A]/50 hover:bg-[#EFE2C6]/65'
                }`}
              >
                {ex.label}: {ex.amount} {c.currencyUnit}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
          {CATEGORIES.map((cat) => {
            const pct = splitRatios[cat.id];
            const catLocale = getLocalizedCategory(language, cat.id);
            return (
              <div
                key={cat.id}
                className="rounded-xl p-3 bg-[#F9F4EB] border border-[#C9A86A]/35 text-center"
              >
                <p className="text-xs text-[#5C6B64] font-medium">
                  {catLocale.label} ({pct}%)
                </p>
                <p className="font-display text-base font-bold text-[#0F3D2E] tabular-nums mt-1">
                  {validCalc ? formatMoney(round2(calcNum * (pct / 100))) : '—'}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Per-Entry Auto-Split Breakdown Table */}
      {monthIncomes.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
            {s.tableTitle} {getLocalizedMonthLabel(language, selectedMonth)}
          </h2>
          <div className="gold-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className={`w-full text-xs sm:text-sm ${AlignStart}`}>
                <thead className="bg-[#EFE2C6]/45 text-[#0F3D2E] border-b gold-divider">
                  <tr>
                    <th className="py-3 px-3 font-semibold whitespace-nowrap">{c.date}</th>
                    <th className="py-3 px-3 font-semibold whitespace-nowrap">{s.colSource}</th>
                    <th className="py-3 px-3 font-semibold whitespace-nowrap">{c.amount}</th>
                    {CATEGORIES.map((cat) => (
                      <th key={cat.id} className="py-3 px-3 font-semibold whitespace-nowrap">
                        {getLocalizedCategory(language, cat.id).label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y gold-divider tabular-nums">
                  {monthIncomes.map((inc) => (
                    <tr key={inc.id} className="hover:bg-[#F9F4EB]/70">
                      <td className="py-2.5 px-3 text-[#5C6B64] whitespace-nowrap">
                        {formatDateDisplay(inc.date)}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#0F3D2E] whitespace-nowrap">
                        {getLocalizedIncomeSource(language, inc.source)}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-[#0F3D2E] whitespace-nowrap">
                        {formatMoney(inc.amount)}
                      </td>
                      {CATEGORIES.map((cat) => (
                        <td key={cat.id} className="py-2.5 px-3 text-[#5C6B64] whitespace-nowrap">
                          {round2(inc.amount * (splitRatios[cat.id] / 100))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
