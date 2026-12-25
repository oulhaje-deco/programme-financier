import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Scale,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { AppLanguage, ExpenseEntry, IncomeEntry, PageId, SplitRatios } from '../types';
import {
  calculateCategoryBreakdown,
  calculateRespectedPercent,
  formatMoney,
  getCurrentMonthKey,
  getDaysInMonth,
  getMonthKey,
  getTodayISO,
  getYearFromDate,
  isInCurrentWeek,
  round2,
  sumExpenses,
  sumIncome,
} from '../utils/finance';
import { getLocalizedMonthLabel, getPageStrings } from '../utils/locales';

interface ReportsPageProps {
  language: AppLanguage;
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  splitRatios: SplitRatios;
  onNavigate: (page: PageId) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  language,
  incomes,
  expenses,
  splitRatios,
  onNavigate,
}) => {
  const p = getPageStrings(language);
  const s = p.reports;
  const c = p.common;

  const today = getTodayISO();
  const currentMonth = getCurrentMonthKey();
  const currentYear = Number(today.slice(0, 4));

  const availableYears = useMemo(() => {
    const years = new Set<number>([currentYear]);
    incomes.forEach((i) => years.add(getYearFromDate(i.date)));
    expenses.forEach((e) => years.add(getYearFromDate(e.date)));
    return Array.from(years).sort((a, b) => b - a);
  }, [incomes, expenses, currentYear]);

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [focusedMonthIdx, setFocusedMonthIdx] = useState<number>(Number(currentMonth.slice(5, 7)) - 1);

  const todayIncome = useMemo(
    () => sumIncome(incomes.filter((i) => i.date === today)),
    [incomes, today],
  );
  const todayExpenses = useMemo(
    () => sumExpenses(expenses.filter((e) => e.date === today)),
    [expenses, today],
  );

  const monthIncomes = useMemo(
    () => incomes.filter((i) => getMonthKey(i.date) === currentMonth),
    [incomes, currentMonth],
  );
  const monthExpenses = useMemo(
    () => expenses.filter((e) => getMonthKey(e.date) === currentMonth),
    [expenses, currentMonth],
  );
  const monthIncomeTotal = useMemo(() => sumIncome(monthIncomes), [monthIncomes]);
  const monthExpenseTotal = useMemo(() => sumExpenses(monthExpenses), [monthExpenses]);

  const daysInMonth = getDaysInMonth(currentMonth);
  const dailyLimit = monthIncomeTotal > 0 ? round2(monthIncomeTotal / daysInMonth) : 0;
  const dailyRemaining = round2(dailyLimit - todayExpenses);

  const weekIncome = useMemo(
    () => sumIncome(incomes.filter((i) => isInCurrentWeek(i.date, today))),
    [incomes, today],
  );
  const weekExpenses = useMemo(
    () => sumExpenses(expenses.filter((e) => isInCurrentWeek(e.date, today))),
    [expenses, today],
  );
  const weeklyLimit = monthIncomeTotal > 0 ? round2((monthIncomeTotal / daysInMonth) * 7) : weekIncome;
  const weekOver = weekExpenses > weeklyLimit && weeklyLimit >= 0 && weekExpenses > 0;
  const weekDiff = round2(weekExpenses - weeklyLimit);

  const breakdown = useMemo(
    () => calculateCategoryBreakdown(monthIncomeTotal, monthExpenses, splitRatios),
    [monthIncomeTotal, monthExpenses, splitRatios],
  );
  const monthSavingsPlanned = round2(monthIncomeTotal * (splitRatios.savings / 100));
  const respectedPercent = calculateRespectedPercent(monthIncomeTotal, breakdown);

  const yearlyStats = useMemo(() => {
    const monthly = c.months.map((name, idx) => {
      const mStr = String(idx + 1).padStart(2, '0');
      const key = `${selectedYear}-${mStr}`;
      const inc = sumIncome(incomes.filter((i) => getMonthKey(i.date) === key));
      const exp = sumExpenses(expenses.filter((e) => getMonthKey(e.date) === key));
      return {
        idx,
        key,
        name,
        income: round2(inc),
        expenses: round2(exp),
        savings: round2(inc * (splitRatios.savings / 100)),
        charity: round2(inc * (splitRatios.charity / 100)),
      };
    });

    const totalIncome = round2(monthly.reduce((acc, m) => acc + m.income, 0));
    const totalExpenses = round2(monthly.reduce((acc, m) => acc + m.expenses, 0));
    const totalSavings = round2(totalIncome * (splitRatios.savings / 100));
    const totalCharity = round2(totalIncome * (splitRatios.charity / 100));
    const activeMonths = monthly.filter((m) => m.income > 0);
    const avgIncome =
      activeMonths.length > 0 ? totalIncome / activeMonths.length : 0;

    return {
      monthly,
      totalIncome,
      totalExpenses,
      totalSavings,
      totalCharity,
      avgIncome,
    };
  }, [c.months, incomes, expenses, selectedYear, splitRatios]);

  const maxChartVal = Math.max(
    1000,
    ...yearlyStats.monthly.map((m) => Math.max(m.income, m.expenses)),
  );
  const focusedMonth = yearlyStats.monthly[focusedMonthIdx] ?? yearlyStats.monthly[0];
  const focusedTrend =
    focusedMonth.income === 0
      ? 'empty'
      : yearlyStats.avgIncome > 0 && focusedMonth.income >= yearlyStats.avgIncome * 1.1
      ? 'up'
      : yearlyStats.avgIncome > 0 && focusedMonth.income <= yearlyStats.avgIncome * 0.85
      ? 'down'
      : 'steady';

  const handleExportCSV = () => {
    const header = [
      s.csvHeaders[0],
      `${s.csvHeaders[1]} (${c.currencyUnit})`,
      `${s.csvHeaders[2]} (${c.currencyUnit})`,
      `${s.csvHeaders[3]} ${splitRatios.savings}%`,
      `${s.csvHeaders[4]} ${splitRatios.charity}%`,
    ];
    const rows = yearlyStats.monthly.map((m) => [
      `${m.name} ${selectedYear}`,
      m.income,
      m.expenses,
      m.savings,
      m.charity,
    ]);
    const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${selectedYear}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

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

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => onNavigate('reality')}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Scale className="w-4 h-4 text-[#C9A86A]" />
            <span>{s.realityBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="min-h-[40px] px-3.5 rounded-xl border border-[#C9A86A] text-[#0F3D2E] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/60 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{s.csvBtn}</span>
          </button>
        </div>
      </div>

      {/* 1 & 2: Daily & Weekly Reports */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <div className="gold-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b gold-divider pb-3">
            <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
              {s.dailyTitle}
            </h2>
            <span className="text-xs text-[#5C6B64]">{s.todayTag}</span>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#5C6B64]">{s.incomeToday}</span>
              <span className="font-bold text-[#156E4B] tabular-nums">
                {formatMoney(todayIncome)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5C6B64]">{s.expenseToday}</span>
              <span className="font-bold text-[#B42318] tabular-nums">
                {formatMoney(todayExpenses)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t gold-divider">
              <div>
                <span className="font-semibold text-[#0F3D2E] block">{s.remainingToday}</span>
                <span className="text-[11px] text-[#5C6B64]">
                  {s.dailyLimitPrefix} {formatMoney(dailyLimit)} ({daysInMonth} {c.days})
                </span>
              </div>
              <span
                className={`font-display text-xl font-bold tabular-nums ${
                  dailyRemaining < 0 ? 'text-[#B42318]' : 'text-[#0F3D2E]'
                }`}
              >
                {formatMoney(dailyRemaining)}
              </span>
            </div>
          </div>
        </div>

        <div className="gold-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b gold-divider pb-3">
            <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
              {s.weeklyTitle}
            </h2>
            <span className="text-xs text-[#5C6B64]">{s.thisWeekTag}</span>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#5C6B64]">{s.incomeWeek}</span>
              <span className="font-bold text-[#156E4B] tabular-nums">
                {formatMoney(weekIncome)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5C6B64]">{s.expenseWeek}</span>
              <span className="font-bold text-[#132A22] tabular-nums">
                {formatMoney(weekExpenses)}
              </span>
            </div>
            <div className="pt-3 border-t gold-divider flex items-center justify-between gap-2">
              <span className="font-semibold text-[#0F3D2E]">{s.overLimitQ}</span>
              <span
                className={`inline-flex items-center gap-1.5 font-bold text-sm ${
                  weekOver ? 'text-[#B42318]' : 'text-[#156E4B]'
                }`}
              >
                {weekOver ? (
                  <>
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{s.overLimitYes} {formatMoney(weekDiff)}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{s.overLimitNo}</span>
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Monthly Report */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b gold-divider pb-3">
          <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
            {s.monthlyTitle}
          </h2>
          <span className="text-xs text-[#5C6B64]">{getLocalizedMonthLabel(language, currentMonth)}</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-[#5C6B64]">{s.monthIncome}</p>
            <p className="font-display text-xl font-bold text-[#0F3D2E] tabular-nums mt-1">
              {formatMoney(monthIncomeTotal)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C6B64]">{s.monthExpense}</p>
            <p className="font-display text-xl font-bold text-[#B42318] tabular-nums mt-1">
              {formatMoney(monthExpenseTotal)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C6B64]">{s.monthSavings} ({splitRatios.savings}%)</p>
            <p className="font-display text-xl font-bold text-[#9E7B3B] tabular-nums mt-1">
              {formatMoney(monthSavingsPlanned)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C6B64]">{s.respectedPct}</p>
            <p
              className={`font-display text-xl font-bold tabular-nums mt-1 ${
                monthIncomeTotal === 0
                  ? 'text-[#5C6B64]'
                  : respectedPercent >= 85
                  ? 'text-[#156E4B]'
                  : 'text-[#B42318]'
              }`}
            >
              {monthIncomeTotal > 0 ? `${respectedPercent}%` : '—'}
            </p>
          </div>
        </div>
      </section>

      {/* 4. Yearly Report + Monthly Comparison Chart */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b gold-divider pb-3">
          <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
            {s.yearlyTitle}
          </h2>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            aria-label={s.yearAria}
            className="min-h-[38px] px-3 rounded-lg bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-semibold text-sm tabular-nums"
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl p-3.5 bg-[#0F3D2E] text-[#F9F4EB]">
            <p className="text-xs text-[#E8D8B5]">{s.yearIncome}</p>
            <p className="font-display text-lg sm:text-xl font-bold text-[#C9A86A] tabular-nums mt-1">
              {formatMoney(yearlyStats.totalIncome)}
            </p>
          </div>
          <div className="rounded-xl p-3.5 bg-[#F9F4EB] border border-[#C9A86A]/35">
            <p className="text-xs text-[#5C6B64]">{s.yearSavings}</p>
            <p className="font-display text-lg sm:text-xl font-bold text-[#0F3D2E] tabular-nums mt-1">
              {formatMoney(yearlyStats.totalSavings)}
            </p>
          </div>
          <div className="rounded-xl p-3.5 bg-[#F9F4EB] border border-[#C9A86A]/35">
            <p className="text-xs text-[#5C6B64]">{s.yearCharity}</p>
            <p className="font-display text-lg sm:text-xl font-bold text-[#156E4B] tabular-nums mt-1">
              {formatMoney(yearlyStats.totalCharity)}
            </p>
          </div>
          <div className="rounded-xl p-3.5 bg-[#F9F4EB] border border-[#C9A86A]/35">
            <p className="text-xs text-[#5C6B64]">{s.yearExpense}</p>
            <p className="font-display text-lg sm:text-xl font-bold text-[#B42318] tabular-nums mt-1">
              {formatMoney(yearlyStats.totalExpenses)}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[#0F3D2E]">
              {s.chartTitle} ({selectedYear})
            </h3>
            <div className="flex items-center gap-4 text-xs text-[#5C6B64]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#0F3D2E] chart-bar-income" />
                {s.legendIncome}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#C9A86A]" />
                {s.legendExpense}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="min-w-[600px] grid grid-cols-12 gap-2 items-end h-52 pt-4 px-2 border-b gold-divider">
              {yearlyStats.monthly.map((m) => {
                const incHeight = Math.round((m.income / maxChartVal) * 100);
                const expHeight = Math.round((m.expenses / maxChartVal) * 100);
                const isSelected = focusedMonthIdx === m.idx;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setFocusedMonthIdx(m.idx)}
                    className={`flex flex-col items-center justify-end h-full rounded-t-lg px-1 pt-2 transition-colors ${
                      isSelected ? 'bg-[#EFE2C6]/65' : 'hover:bg-[#EFE2C6]/35'
                    }`}
                  >
                    <div className="w-full flex items-end justify-center gap-1 flex-1">
                      <div
                        className="w-2.5 sm:w-3 rounded-t-sm bg-[#0F3D2E] chart-bar-income transition-all duration-300"
                        style={{ height: `${Math.max(m.income > 0 ? 4 : 0, incHeight)}%` }}
                        title={`${s.legendIncome}: ${formatMoney(m.income)}`}
                      />
                      <div
                        className="w-2.5 sm:w-3 rounded-t-sm bg-[#C9A86A] transition-all duration-300"
                        style={{ height: `${Math.max(m.expenses > 0 ? 4 : 0, expHeight)}%` }}
                        title={`${s.legendExpense}: ${formatMoney(m.expenses)}`}
                      />
                    </div>
                    <span
                      className={`text-[10px] sm:text-[11px] py-1.5 whitespace-nowrap ${
                        isSelected ? 'font-bold text-[#0F3D2E]' : 'text-[#5C6B64]'
                      }`}
                    >
                      {m.name.slice(0, 6)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/45 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2">
              {focusedTrend === 'up' && <TrendingUp className="w-4 h-4 text-[#156E4B]" />}
              {focusedTrend === 'down' && <TrendingDown className="w-4 h-4 text-[#B42318]" />}
              <span className="font-bold text-[#0F3D2E]">
                {focusedMonth.name} {selectedYear}
              </span>
              <span className="text-[#5C6B64]">·</span>
              <span
                className={`text-xs font-semibold ${
                  focusedTrend === 'up'
                    ? 'text-[#156E4B]'
                    : focusedTrend === 'down'
                    ? 'text-[#B42318]'
                    : 'text-[#5C6B64]'
                }`}
              >
                {focusedTrend === 'up'
                  ? s.trendUp
                  : focusedTrend === 'down'
                  ? s.trendDown
                  : focusedTrend === 'steady'
                  ? s.trendSteady
                  : s.trendEmpty}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs sm:text-sm tabular-nums">
              <span className="text-[#0F3D2E]">
                {s.legendIncome}: <strong>{formatMoney(focusedMonth.income)}</strong>
              </span>
              <span className="text-[#9E7B3B]">
                {s.legendExpense}: <strong>{formatMoney(focusedMonth.expenses)}</strong>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
