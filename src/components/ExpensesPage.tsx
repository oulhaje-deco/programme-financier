import React, { useMemo, useRef, useState } from 'react';
import { Pencil, Save, Trash2, X } from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_MAP,
  CategoryId,
  ExpenseEntry,
  IncomeEntry,
  SplitRatios,
  WalletAccount,
} from '../types';
import {
  calculateCategoryBreakdown,
  formatDateDisplay,
  formatMoney,
  formatMonthLabel,
  getCurrentMonthKey,
  getMonthKey,
  getTodayISO,
  round2,
  sumExpenses,
  sumIncome,
} from '../utils/finance';

interface ExpensesPageProps {
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  wallets: WalletAccount[];
  splitRatios: SplitRatios;
  onAddExpense: (entry: Omit<ExpenseEntry, 'id' | 'createdAt'>) => void;
  onUpdateExpense: (id: string, entry: Omit<ExpenseEntry, 'id' | 'createdAt'>) => void;
  onDeleteExpense: (id: string) => void;
}

export const ExpensesPage: React.FC<ExpensesPageProps> = ({
  incomes,
  expenses,
  wallets,
  splitRatios,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
}) => {
  const today = getTodayISO();
  const currentMonth = getCurrentMonthKey();

  const [date, setDate] = useState(today);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryId>('essentials');
  const [walletId, setWalletId] = useState<string>(() => wallets[0]?.id ?? 'cash');
  const [note, setNote] = useState('');
  const [filterCat, setFilterCat] = useState<'all' | CategoryId>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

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

  const monthKeyOfDate = getMonthKey(date || today);
  const monthIncome = useMemo(
    () => sumIncome(incomes.filter((i) => getMonthKey(i.date) === monthKeyOfDate)),
    [incomes, monthKeyOfDate],
  );
  const monthExpensesForDate = useMemo(
    () =>
      expenses.filter(
        (e) =>
          getMonthKey(e.date) === monthKeyOfDate &&
          (editingExpenseId ? e.id !== editingExpenseId : true),
      ),
    [expenses, monthKeyOfDate, editingExpenseId],
  );
  const breakdown = useMemo(
    () => calculateCategoryBreakdown(monthIncome, monthExpensesForDate, splitRatios),
    [monthIncome, monthExpensesForDate, splitRatios],
  );

  const selectedCatSummary = breakdown.find((c) => c.id === category)!;
  const numericAmount = Number(amount);
  const afterRemaining =
    Number.isFinite(numericAmount) && numericAmount > 0
      ? round2(selectedCatSummary.remainingAmount - numericAmount)
      : selectedCatSummary.remainingAmount;

  const todayTotal = useMemo(
    () => sumExpenses(expenses.filter((e) => e.date === today)),
    [expenses, today],
  );
  const currentMonthTotal = useMemo(
    () => sumExpenses(expenses.filter((e) => getMonthKey(e.date) === currentMonth)),
    [expenses, currentMonth],
  );

  const filteredExpenses = useMemo(() => {
    const sorted = [...expenses].sort((a, b) =>
      b.date === a.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date),
    );
    if (filterCat === 'all') return sorted;
    return sorted.filter((e) => e.category === filterCat);
  }, [expenses, filterCat]);

  const handleStartEdit = (item: ExpenseEntry) => {
    setEditingExpenseId(item.id);
    setDate(item.date);
    setTitle(item.title);
    setAmount(String(item.amount));
    setCategory(item.category);
    setWalletId(
      item.walletId && walletMap[item.walletId]
        ? item.walletId
        : (wallets[0]?.id ?? 'cash'),
    );
    setNote(item.note ?? '');
    setConfirmDeleteId(null);
    setError(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCancelEdit = () => {
    setEditingExpenseId(null);
    setDate(today);
    setTitle('');
    setAmount('');
    setNote('');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!title.trim()) {
      setError('كتب شنو شريتي ولا صرفتي');
      return;
    }
    if (!Number.isFinite(val) || val <= 0) {
      setError('عافاك دخل مبلغ صحيح أكبر من صفر');
      return;
    }
    setError(null);
    const payload = {
      date: date || today,
      title: title.trim(),
      amount: round2(val),
      category,
      walletId: selectedWalletId,
      note: note.trim(),
    };
    if (editingExpenseId) {
      onUpdateExpense(editingExpenseId, payload);
      handleCancelEdit();
    } else {
      onAddExpense(payload);
      setTitle('');
      setAmount('');
      setNote('');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b gold-divider">
        <div>
          <p className="text-xs font-semibold text-[#9E7B3B] mb-1">
            تسجيل النفقات اليومية · كيتنقص أوتوماتيك من القسم ديالو
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D2E] text-balance">
            شنو صرفت اليوم؟
          </h1>
        </div>
        <div className="flex items-center gap-4 text-xs sm:text-sm tabular-nums">
          <span className="text-[#5C6B64]">
            اليوم: <strong className="text-[#0F3D2E]">{formatMoney(todayTotal)}</strong>
          </span>
          <span className="text-[#C9A86A]">·</span>
          <span className="text-[#5C6B64]">
            هاد الشهر:{' '}
            <strong className="text-[#0F3D2E]">{formatMoney(currentMonthTotal)}</strong>
          </span>
        </div>
      </div>

      {/* Form + Selected Category Balance */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="lg:col-span-3 gold-card rounded-2xl p-5 sm:p-6 space-y-5 scroll-mt-16"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
              {editingExpenseId ? 'تعديل المصروف' : 'زيد مصروف جديد'}
            </h2>
            {editingExpenseId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="min-h-[34px] px-3 rounded-xl border border-[#C9A86A]/65 text-xs font-semibold text-[#5C6B64] hover:text-[#0F3D2E] hover:bg-[#EFE2C6]/60 inline-flex items-center gap-1 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>إلغاء التعديل</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block sm:col-span-2">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                شنو شريت؟
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="مثال: تقدية، قهوة، كرا، ماء وضو..."
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] text-sm font-medium focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                شحال خلصت؟ (درهم)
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
                placeholder="مثال: 120"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-bold text-lg tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                التاريخ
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
              من أي قسم؟
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[44px] px-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]'
                        : 'bg-[#F9F4EB] text-[#0F3D2E] border border-[#C9A86A]/45 hover:bg-[#EFE2C6]/60'
                    }`}
                  >
                    {cat.label} ({splitRatios[cat.id]}%)
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#0F3D2E] mb-2">
              منين غادي ينقص؟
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
                    <span>{w.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block">
            <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
              ملاحظة (اختياري)
            </span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="أي تفاصيل إضافية..."
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/55 text-[#0F3D2E] text-sm focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
            />
          </label>

          {error && (
            <p className="text-sm font-medium text-[#B42318]" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              className="flex-1 min-h-[48px] rounded-xl gold-button flex items-center justify-center gap-2 text-base"
            >
              <Save className="w-5 h-5" />
              <span>{editingExpenseId ? 'حفظ التعديل' : 'حفظ'}</span>
            </button>
            {editingExpenseId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="min-h-[48px] px-5 rounded-xl border border-[#C9A86A]/65 text-[#0F3D2E] text-sm font-semibold hover:bg-[#EFE2C6]/60 transition-colors"
              >
                إلغاء
              </button>
            )}
          </div>
        </form>

        {/* Live Category Impact */}
        <div className="lg:col-span-2 gold-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#9E7B3B]">
                وضعية قسم {CATEGORY_MAP[category].label} · {formatMonthLabel(monthKeyOfDate)}
              </p>
              <h3 className="font-display text-xl font-bold text-[#0F3D2E] mt-1">
                {CATEGORY_MAP[category].description}
              </h3>
            </div>

            <div className="divide-y gold-divider text-sm">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5C6B64]">المخطط من الدخل</span>
                <span className="font-bold text-[#0F3D2E] tabular-nums">
                  {formatMoney(selectedCatSummary.plannedAmount)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5C6B64]">صرفت قبل</span>
                <span className="font-semibold text-[#132A22] tabular-nums">
                  {formatMoney(selectedCatSummary.spentAmount)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#5C6B64]">الباقي دابا</span>
                <span
                  className={`font-bold tabular-nums ${
                    selectedCatSummary.remainingAmount < 0
                      ? 'text-[#B42318]'
                      : 'text-[#156E4B]'
                  }`}
                >
                  {formatMoney(selectedCatSummary.remainingAmount)}
                </span>
              </div>
              {Number.isFinite(numericAmount) && numericAmount > 0 && (
                <div className="py-2.5 flex items-center justify-between">
                  <span className="font-semibold text-[#0F3D2E]">الباقي بعد هاد المصروف</span>
                  <span
                    className={`font-bold tabular-nums ${
                      afterRemaining < 0 ? 'text-[#B42318]' : 'text-[#156E4B]'
                    }`}
                  >
                    {formatMoney(afterRemaining)}
                  </span>
                </div>
              )}
            </div>
          </div>

          <p className="text-xs text-[#5C6B64] pt-3 border-t gold-divider leading-relaxed">
            بعد الحفظ، كيتنقص هاد المبلغ أوتوماتيك من صفحة تقسيم الدخل ومن صفحة النتيجة الحقيقية.
          </p>
        </div>
      </section>

      {/* Expense Ledger */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
            سجل النفقات ({filteredExpenses.length})
          </h2>

          <div className="flex items-center gap-1 p-1 bg-[#EFE2C6]/65 rounded-xl overflow-x-auto max-w-full min-w-0">
            <button
              type="button"
              onClick={() => setFilterCat('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                filterCat === 'all'
                  ? 'bg-[#0F3D2E] text-[#F9F4EB]'
                  : 'text-[#0F3D2E] hover:bg-[#FFFDF9]/70'
              }`}
            >
              الكل
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilterCat(c.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  filterCat === c.id
                    ? 'bg-[#0F3D2E] text-[#F9F4EB]'
                    : 'text-[#0F3D2E] hover:bg-[#FFFDF9]/70'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="gold-card rounded-2xl p-8 text-center">
            <p className="font-display text-lg font-bold text-[#0F3D2E]">
              ما كاين حتى مصروف مسجل هنا
            </p>
            <p className="text-sm text-[#5C6B64] mt-1">
              كل عملية كتسجلها كتبان هنا وكتتحسب فـ التقارير والنتيجة الحقيقية.
            </p>
          </div>
        ) : (
          <div className="gold-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="bg-[#EFE2C6]/45 text-[#0F3D2E] border-b gold-divider">
                  <tr>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">التاريخ</th>
                    <th className="py-3 px-4 font-semibold">شنو شريت؟</th>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">القسم</th>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">المبلغ</th>
                    <th className="py-3 px-4 font-semibold text-left whitespace-nowrap">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y gold-divider">
                  {filteredExpenses.map((item) => (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        editingExpenseId === item.id
                          ? 'bg-[#EFE2C6]/55'
                          : 'hover:bg-[#F9F4EB]/70'
                      }`}
                    >
                      <td className="py-3 px-4 text-[#5C6B64] tabular-nums whitespace-nowrap">
                        {formatDateDisplay(item.date)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-[#0F3D2E] block">{item.title}</span>
                        {item.note && (
                          <span className="text-xs text-[#5C6B64] block truncate max-w-[220px]">
                            {item.note}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#5C6B64] whitespace-nowrap">
                        <span className="block">{CATEGORY_MAP[item.category].label}</span>
                        {item.walletId && walletMap[item.walletId] && (
                          <span className="block text-[11px] text-[#9E7B3B]">
                            {walletMap[item.walletId].name}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#B42318] tabular-nums whitespace-nowrap">
                        -{formatMoney(item.amount)}
                      </td>
                      <td className="py-3 px-4 text-left whitespace-nowrap">
                        {confirmDeleteId === item.id ? (
                          <span className="inline-flex items-center gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteExpense(item.id);
                                if (editingExpenseId === item.id) handleCancelEdit();
                                setConfirmDeleteId(null);
                              }}
                              className="font-bold text-[#B42318] hover:underline"
                            >
                              تأكيد
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[#5C6B64] hover:underline"
                            >
                              إلغاء
                            </button>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(item)}
                              aria-label="تعديل المصروف"
                              className="min-h-[34px] px-2.5 inline-flex items-center gap-1 rounded-lg border border-[#C9A86A]/55 text-xs font-semibold text-[#0F3D2E] hover:bg-[#EFE2C6]/65 transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>تعديل</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label="حذف المصروف"
                              className="p-2 text-[#5C6B64] hover:text-[#B42318] transition-colors rounded-lg"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </span>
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
