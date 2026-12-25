import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import {
  AppLanguage,
  CATEGORIES,
  ExpenseEntry,
  INCOME_SOURCES,
  IncomeEntry,
  IncomeSource,
  PageId,
  SplitRatios,
  WalletAccount,
} from '../types';
import {
  calculateCategoryBreakdown,
  formatDateDisplay,
  formatMoney,
  getCurrentMonthKey,
  getMonthKey,
  getTodayISO,
  isInCurrentWeek,
  round2,
  sumExpenses,
  sumIncome,
} from '../utils/finance';
import { getLanguageDir } from '../utils/i18n';
import {
  getLocalizedCategory,
  getLocalizedIncomeSource,
  getLocalizedMonthLabel,
  getPageStrings,
  getWalletDisplayName,
} from '../utils/locales';
import {
  IncomePreviewMode,
  loadSplitPreviewPref,
  parseLocalizedAmount,
  saveSplitPreviewPref,
} from '../utils/splitPreviewPref';

interface IncomePageProps {
  language: AppLanguage;
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  wallets: WalletAccount[];
  splitRatios: SplitRatios;
  onAddIncome: (entry: Omit<IncomeEntry, 'id' | 'createdAt'>) => void;
  onDeleteIncome: (id: string) => void;
  onNavigate: (page: PageId) => void;
  onOpenRatioEditor: () => void;
  onLoadSampleData: () => void;
}

export const IncomePage: React.FC<IncomePageProps> = ({
  language,
  incomes,
  expenses,
  wallets,
  splitRatios,
  onAddIncome,
  onDeleteIncome,
  onNavigate,
  onOpenRatioEditor,
  onLoadSampleData,
}) => {
  const p = getPageStrings(language);
  const s = p.income;
  const c = p.common;
  const isRtl = getLanguageDir(language) === 'rtl';
  const AlignEnd = isRtl ? 'text-left' : 'text-right';
  const AlignStart = isRtl ? 'text-right' : 'text-left';

  const today = getTodayISO();
  const currentMonth = getCurrentMonthKey();

  const [date, setDate] = useState(today);
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState<IncomeSource>('daily');
  const [walletId, setWalletId] = useState<string>(() => wallets[0]?.id ?? 'cash');
  const [note, setNote] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | IncomeSource>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [initialSplitPref] = useState(() => loadSplitPreviewPref());
  const [previewMode, setPreviewMode] = useState<IncomePreviewMode>(
    initialSplitPref.mode === 'partial' ? 'custom' : initialSplitPref.incomeMode,
  );
  const [customPreviewAmount, setCustomPreviewAmount] = useState(initialSplitPref.amount);

  useEffect(() => {
    saveSplitPreviewPref({
      mode: previewMode === 'custom' ? 'partial' : 'all',
      amount: customPreviewAmount,
      incomeMode: previewMode,
    });
  }, [previewMode, customPreviewAmount]);

  const walletMap = useMemo(
    () =>
      wallets.reduce(
        (acc, w) => {
          acc[w.id] = w;
          return acc;
        },
        {} as Record<string, WalletAccount>,
      ),
    [wallets],
  );
  const selectedWalletId = walletMap[walletId] ? walletId : (wallets[0]?.id ?? 'cash');

  const todayTotal = useMemo(
    () => sumIncome(incomes.filter((i) => i.date === today)),
    [incomes, today],
  );
  const weekTotal = useMemo(
    () => sumIncome(incomes.filter((i) => isInCurrentWeek(i.date, today))),
    [incomes, today],
  );
  const monthTotal = useMemo(
    () => sumIncome(incomes.filter((i) => getMonthKey(i.date) === currentMonth)),
    [incomes, currentMonth],
  );

  const allTotal = useMemo(() => sumIncome(incomes), [incomes]);

  const filteredIncomes = useMemo(() => {
    const sorted = [...incomes].sort((a, b) =>
      b.date === a.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date),
    );
    if (sourceFilter === 'all') return sorted;
    return sorted.filter((i) => i.source === sourceFilter);
  }, [incomes, sourceFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!Number.isFinite(val) || val <= 0) {
      setError(c.errPositiveAmount);
      return;
    }
    setError(null);
    onAddIncome({
      date: date || today,
      amount: round2(val),
      source,
      walletId: selectedWalletId,
      note: note.trim(),
    });
    setAmount('');
    setNote('');
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b gold-divider">
        <div>
          <p className="text-xs font-semibold text-[#9E7B3B] mb-1">
            {s.eyebrowPrefix} · {getLocalizedMonthLabel(language, currentMonth)}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D2E] text-balance">
            {s.title}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('split')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#9E7B3B] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>{s.seeHowItSplits}</span>
          {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
        </button>
      </div>

      {/* Totals Strip (Full-Width) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="gold-card rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#5C6B64] font-medium">{s.todayLabel}</p>
          <p className="font-display text-2xl font-bold text-[#0F3D2E] tabular-nums mt-1.5">
            {formatMoney(todayTotal)}
          </p>
          <p className="text-[11px] text-[#5C6B64] mt-1">{formatDateDisplay(today)}</p>
        </div>

        <div className="gold-card rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[#5C6B64] font-medium">{s.weekLabel}</p>
          <p className="font-display text-2xl font-bold text-[#0F3D2E] tabular-nums mt-1.5">
            {formatMoney(weekTotal)}
          </p>
          <p className="text-[11px] text-[#5C6B64] mt-1">{s.weekSub}</p>
        </div>

        <div className="rounded-2xl p-4 sm:p-5 bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]">
          <p className="text-xs text-[#E8D8B5] font-medium">{s.monthLabel}</p>
          <p className="font-display text-2xl font-bold text-[#C9A86A] tabular-nums mt-1.5">
            {formatMoney(monthTotal)}
          </p>
          <p className="text-[11px] text-[#F9F4EB]/80 mt-1">{s.monthSub}</p>
        </div>
      </section>

      {/* Main Entry Form + Live Auto-Split Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-3 gold-card rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
              {s.formTitle}
            </h2>
            <span className="text-xs text-[#5C6B64]">{s.formAutoNote}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                {s.amountLabel} ({c.currencyUnit})
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={s.amountPlaceholder}
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-bold text-lg tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                {c.date}
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] text-sm font-medium tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#0F3D2E] mb-2">
              {s.sourceLabel}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {INCOME_SOURCES.map((item) => {
                const active = source === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSource(item.id)}
                    className={`min-h-[44px] px-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]'
                        : 'bg-[#F9F4EB] text-[#0F3D2E] border border-[#C9A86A]/45 hover:bg-[#EFE2C6]/60'
                    }`}
                  >
                    {getLocalizedIncomeSource(language, item.id)}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#0F3D2E] mb-2">
              {s.walletLabel}
            </span>
            <div className="flex flex-wrap gap-2">
              {wallets.map((w) => {
                const active = selectedWalletId === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWalletId(w.id)}
                    className={`min-h-[42px] px-3.5 rounded-xl text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                      active
                        ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]'
                        : 'bg-[#F9F4EB] text-[#0F3D2E] border border-[#C9A86A]/45 hover:bg-[#EFE2C6]/60'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/60 shrink-0"
                      style={{ backgroundColor: w.color }}
                    />
                    <span>{getWalletDisplayName(w, language)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block">
            <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
              {c.noteOptional}
            </span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={s.notePlaceholder}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/55 text-[#0F3D2E] text-sm focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
            />
          </label>

          {error && (
            <p className="text-sm font-medium text-[#B42318]" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl gold-button flex items-center justify-center gap-2 text-base"
          >
            <Plus className="w-5 h-5" />
            <span>{s.submitBtn}</span>
          </button>
        </form>

        {/* Live Instant Split Preview */}
        {(() => {
          const customVal = parseLocalizedAmount(customPreviewAmount);

          const previewBaseAmount =
            previewMode === 'all'
              ? allTotal
              : previewMode === 'month'
              ? monthTotal
              : previewMode === 'week'
              ? weekTotal
              : customVal;

          const remainder = round2(allTotal - customVal);
          const exceedsTotal = previewMode === 'custom' && customVal > allTotal;

          const previewModes: Array<{
            id: IncomePreviewMode;
            label: string;
          }> = [
            { id: 'all', label: s.modeAll },
            { id: 'month', label: s.modeMonth },
            { id: 'week', label: s.modeWeek },
            { id: 'custom', label: s.modeCustom },
          ];

          const subtitle =
            previewMode === 'all'
              ? `${s.subtitleAll} (${formatMoney(allTotal)})`
              : previewMode === 'month'
              ? `${s.subtitleMonth} (${formatMoney(monthTotal)})`
              : previewMode === 'week'
              ? `${s.subtitleWeek} (${formatMoney(weekTotal)})`
              : customVal > 0
              ? `${s.subtitleCustom} (${formatMoney(customVal)})`
              : s.subtitleCustomEmpty;

          const relevantExpenses =
            previewMode === 'month'
              ? expenses.filter((e) => getMonthKey(e.date) === currentMonth)
              : previewMode === 'week'
              ? expenses.filter((e) => isInCurrentWeek(e.date, today))
              : expenses;

          const previewBreakdown = calculateCategoryBreakdown(
            previewBaseAmount,
            relevantExpenses,
            splitRatios,
          );
          const totalPreviewSpent = sumExpenses(relevantExpenses);
          const totalPreviewRemaining = round2(previewBaseAmount - totalPreviewSpent);

          return (
            <div className="lg:col-span-2 gold-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F3D2E] mb-2.5">
                  {s.previewTitle}
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-3">
                  {previewModes.map((mode) => {
                    const active = previewMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setPreviewMode(mode.id)}
                        className={`min-h-[34px] px-2 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]'
                            : 'bg-[#F9F4EB] text-[#0F3D2E] border border-[#C9A86A]/45 hover:bg-[#EFE2C6]/60'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>

                {previewMode === 'custom' && (
                  <div className="mb-3">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={customPreviewAmount}
                      onChange={(e) => setCustomPreviewAmount(e.target.value)}
                      placeholder={s.customPlaceholder}
                      aria-label={s.customAria}
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-bold text-sm tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <p className="text-xs text-[#5C6B64]">{subtitle}</p>
                  <span className="text-xs font-bold text-[#0F3D2E] bg-[#EFE2C6]/75 border border-[#C9A86A]/65 rounded-lg px-2.5 py-1 tabular-nums whitespace-nowrap">
                    {s.splitOn} {formatMoney(previewBaseAmount)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/55 px-3 py-2">
                    <span className="block text-[10px] font-semibold text-[#5C6B64]">
                      {s.refAmount}
                    </span>
                    <span className="font-display text-sm sm:text-base font-bold text-[#0F3D2E] tabular-nums">
                      {formatMoney(previewBaseAmount)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#0F3D2E] border border-[#C9A86A] px-3 py-2">
                    <span className="block text-[10px] font-semibold text-[#E8D8B5]">
                      {s.remainingAfterExp}
                    </span>
                    <span
                      className={`font-display text-sm sm:text-base font-bold tabular-nums ${
                        totalPreviewRemaining < 0 ? 'text-[#F87171]' : 'text-[#C9A86A]'
                      }`}
                    >
                      {formatMoney(totalPreviewRemaining)}
                    </span>
                  </div>
                </div>

                <div className="divide-y gold-divider">
                  {CATEGORIES.map((cat) => {
                    const info = previewBreakdown.find((b) => b.id === cat.id)!;
                    const catLocale = getLocalizedCategory(language, cat.id);
                    return (
                      <div key={cat.id} className="py-2.5 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-[#0F3D2E]">{catLocale.label}</span>
                            <span className="text-xs text-[#5C6B64] tabular-nums">
                              {info.plannedPercent}%
                            </span>
                          </div>
                          <span className="font-bold text-[#0F3D2E] tabular-nums whitespace-nowrap">
                            {formatMoney(info.plannedAmount)}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1 text-[11px] tabular-nums">
                          <span className="text-[#5C6B64]">
                            {s.original}{' '}
                            <strong className="text-[#0F3D2E]">{formatMoney(info.plannedAmount)}</strong>
                          </span>
                          <span className="text-center text-[#5C6B64]">
                            {s.spent}{' '}
                            <strong className={info.spentAmount > 0 ? 'text-[#B42318]' : 'text-[#0F3D2E]'}>
                              {formatMoney(info.spentAmount)}
                            </strong>
                          </span>
                          <span className={`${AlignEnd} text-[#5C6B64]`}>
                            {s.remaining}{' '}
                            <strong className={info.remainingAmount < 0 ? 'text-[#B42318]' : 'text-[#156E4B]'}>
                              {formatMoney(info.remainingAmount)}
                            </strong>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {previewMode === 'custom' && (
                  <div
                    className={`mt-3 px-3 py-2 rounded-xl border text-[11px] font-semibold tabular-nums ${
                      exceedsTotal
                        ? 'bg-[#EFE2C6]/65 border-[#C9A86A]/70 text-[#9E7B3B]'
                        : 'bg-[#F9F4EB] border-[#C9A86A]/45 text-[#0F3D2E]'
                    }`}
                  >
                    {exceedsTotal
                      ? `${s.selectedPrefix} ${formatMoney(customVal)} / ${s.exceedsNote} ${formatMoney(round2(customVal - allTotal))}`
                      : `${s.selectedPrefix} ${formatMoney(customVal)} / ${s.unallocatedPrefix} ${formatMoney(remainder)}`}
                  </div>
                )}
              </div>

              <div className="pt-3 mt-2 border-t gold-divider flex items-center justify-between gap-2 text-xs font-semibold text-[#9E7B3B]">
                <button
                  type="button"
                  onClick={onOpenRatioEditor}
                  className="min-h-[36px] hover:text-[#0F3D2E] underline-offset-2 hover:underline transition-colors"
                >
                  {s.editRatios}
                </button>
                <span className="tabular-nums">
                  {previewBaseAmount > 0 ? formatMoney(previewBaseAmount) : '100%'}
                </span>
              </div>
            </div>
          );
        })()}
      </section>

      {/* Income History Ledger */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
            {s.ledgerTitle} ({filteredIncomes.length})
          </h2>

          <div className="flex items-center gap-1 p-1 bg-[#EFE2C6]/65 rounded-xl overflow-x-auto max-w-full min-w-0">
            <button
              type="button"
              onClick={() => setSourceFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                sourceFilter === 'all'
                  ? 'bg-[#0F3D2E] text-[#F9F4EB]'
                  : 'text-[#0F3D2E] hover:bg-[#FFFDF9]/70'
              }`}
            >
              {c.all}
            </button>
            {INCOME_SOURCES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSourceFilter(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  sourceFilter === item.id
                    ? 'bg-[#0F3D2E] text-[#F9F4EB]'
                    : 'text-[#0F3D2E] hover:bg-[#FFFDF9]/70'
                }`}
              >
                {getLocalizedIncomeSource(language, item.id)}
              </button>
            ))}
          </div>
        </div>

        {filteredIncomes.length === 0 ? (
          <div className="gold-card rounded-2xl p-8 text-center space-y-3">
            <p className="font-display text-lg font-bold text-[#0F3D2E]">
              {s.emptyTitle}
            </p>
            <p className="text-sm text-[#5C6B64] max-w-md mx-auto">
              {s.emptyDesc}
            </p>
            {incomes.length === 0 && (
              <button
                type="button"
                onClick={onLoadSampleData}
                className="min-h-[42px] px-5 rounded-xl border border-[#C9A86A] text-sm font-semibold text-[#0F3D2E] hover:bg-[#EFE2C6]/60 transition-colors"
              >
                {s.loadSampleBtn}
              </button>
            )}
          </div>
        ) : (
          <div className="gold-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className={`w-full text-sm ${AlignStart}`}>
                <thead className="bg-[#EFE2C6]/45 text-[#0F3D2E] border-b gold-divider">
                  <tr>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">{c.date}</th>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">{s.colSource}</th>
                    <th className="py-3 px-4 font-semibold">{c.note}</th>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">{c.amount}</th>
                    <th className={`py-3 px-4 font-semibold ${AlignEnd} whitespace-nowrap`}>
                      {c.delete}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y gold-divider">
                  {filteredIncomes.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F9F4EB]/70 transition-colors">
                      <td className="py-3 px-4 text-[#5C6B64] tabular-nums whitespace-nowrap">
                        {formatDateDisplay(item.date)}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0F3D2E] whitespace-nowrap">
                        <span className="block">{getLocalizedIncomeSource(language, item.source)}</span>
                        {item.walletId && walletMap[item.walletId] && (
                          <span className="block text-[11px] font-normal text-[#5C6B64]">
                            {getWalletDisplayName(walletMap[item.walletId], language)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#5C6B64] max-w-[220px] truncate">
                        {item.note || '—'}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#156E4B] tabular-nums whitespace-nowrap">
                        +{formatMoney(item.amount)}
                      </td>
                      <td className={`py-3 px-4 ${AlignEnd} whitespace-nowrap`}>
                        {confirmDeleteId === item.id ? (
                          <span className="inline-flex items-center gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteIncome(item.id);
                                setConfirmDeleteId(null);
                              }}
                              className="font-bold text-[#B42318] hover:underline"
                            >
                              {c.confirm}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[#5C6B64] hover:underline"
                            >
                              {c.cancel}
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={s.deleteAria}
                            className="p-2 text-[#5C6B64] hover:text-[#B42318] transition-colors rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
