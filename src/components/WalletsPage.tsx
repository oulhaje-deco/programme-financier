import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Banknote,
  Landmark,
  Pencil,
  PieChart,
  Plus,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  CATEGORIES,
  ExpenseEntry,
  IncomeEntry,
  SplitRatios,
  WALLET_COLORS,
  WalletAccount,
  WalletTransfer,
} from '../types';
import {
  calculateCategoryBreakdown,
  calculateWalletBalances,
  formatDateDisplay,
  formatMoney,
  getTodayISO,
  round2,
  sumExpenses,
} from '../utils/finance';
import { getLanguageDir } from '../utils/i18n';
import {
  getLocalizedCategory,
  getPageStrings,
  getWalletDisplayName,
} from '../utils/locales';
import {
  SplitPreviewPref,
  loadSplitPreviewPref,
  parseLocalizedAmount,
  saveSplitPreviewPref,
} from '../utils/splitPreviewPref';

interface WalletsPageProps {
  language: AppLanguage;
  wallets: WalletAccount[];
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  transfers: WalletTransfer[];
  splitRatios: SplitRatios;
  onAddWallet: (input: { name: string; initialBalance: number; color: string }) => void;
  onUpdateWallet: (id: string, input: { name: string; color: string }) => void;
  onDeleteWallet: (id: string) => void;
  onAddTransfer: (input: {
    fromWalletId: string;
    toWalletId: string;
    amount: number;
    date: string;
    note: string;
  }) => void;
  onDeleteTransfer: (id: string) => void;
}

function getWalletIcon(id: string) {
  if (id === 'cash') return Banknote;
  if (id === 'bank') return Landmark;
  return Wallet;
}

export const WalletsPage: React.FC<WalletsPageProps> = ({
  language,
  wallets,
  incomes,
  expenses,
  transfers,
  splitRatios,
  onAddWallet,
  onUpdateWallet,
  onDeleteWallet,
  onAddTransfer,
  onDeleteTransfer,
}) => {
  const p = getPageStrings(language);
  const s = p.wallets;
  const c = p.common;
  const isRtl = getLanguageDir(language) === 'rtl';
  const AlignStart = isRtl ? 'text-right' : 'text-left';
  const AlignEnd = isRtl ? 'text-left' : 'text-right';

  const today = getTodayISO();

  const [splitPref, setSplitPref] = useState<SplitPreviewPref>(() =>
    loadSplitPreviewPref(),
  );
  const splitMode = splitPref.mode;
  const partialAmountInput = splitPref.amount;

  useEffect(() => {
    saveSplitPreviewPref(splitPref);
  }, [splitPref]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newInitialBalance, setNewInitialBalance] = useState('');
  const [newColor, setNewColor] = useState(WALLET_COLORS[2].hex);
  const [addError, setAddError] = useState<string | null>(null);

  const [editingWalletId, setEditingWalletId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState(WALLET_COLORS[0].hex);
  const [editError, setEditError] = useState<string | null>(null);

  const [confirmDeleteWalletId, setConfirmDeleteWalletId] = useState<string | null>(null);
  const [confirmDeleteTransferId, setConfirmDeleteTransferId] = useState<string | null>(null);

  const [showTransferForm, setShowTransferForm] = useState(false);
  const [fromWalletId, setFromWalletId] = useState<string>(() => wallets[0]?.id ?? 'cash');
  const [toWalletId, setToWalletId] = useState<string>(
    () => wallets[1]?.id ?? wallets[0]?.id ?? 'bank',
  );
  const [transferAmount, setTransferAmount] = useState('');
  const [transferDate, setTransferDate] = useState(today);
  const [transferNote, setTransferNote] = useState('');
  const [transferError, setTransferError] = useState<string | null>(null);

  const summary = useMemo(
    () => calculateWalletBalances(wallets, incomes, expenses, transfers),
    [wallets, incomes, expenses, transfers],
  );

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

  const balanceMap = useMemo(
    () =>
      summary.items.reduce(
        (acc, item) => {
          acc[item.wallet.id] = item.balance;
          return acc;
        },
        {} as Record<string, number>,
      ),
    [summary.items],
  );

  const safeFromId = walletMap[fromWalletId] ? fromWalletId : (wallets[0]?.id ?? '');
  const safeToId =
    walletMap[toWalletId] && toWalletId !== safeFromId
      ? toWalletId
      : (wallets.find((w) => w.id !== safeFromId)?.id ?? safeFromId);

  const sortedTransfers = useMemo(
    () =>
      [...transfers].sort((a, b) =>
        b.date === a.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date),
      ),
    [transfers],
  );

  const numericTransferAmount = Number(transferAmount);
  const fromBalance = balanceMap[safeFromId] ?? 0;
  const isTransferOverBalance =
    Number.isFinite(numericTransferAmount) &&
    numericTransferAmount > 0 &&
    numericTransferAmount > fromBalance;

  const availableTotal = Math.max(0, summary.totalBalance);
  const parsedPartial = parseLocalizedAmount(partialAmountInput);
  const hasValidPartial = parsedPartial > 0;
  const effectiveSplitAmount = splitMode === 'all' ? availableTotal : parsedPartial;
  const unallocatedAmount =
    splitMode === 'partial' ? round2(availableTotal - effectiveSplitAmount) : 0;
  const isPartialOverTotal =
    splitMode === 'partial' && hasValidPartial && effectiveSplitAmount > availableTotal;

  const totalSpentAll = useMemo(() => sumExpenses(expenses), [expenses]);
  const totalRemainingAfterExpenses = round2(effectiveSplitAmount - totalSpentAll);

  const splitPreviewRows = useMemo(() => {
    const breakdown = calculateCategoryBreakdown(
      effectiveSplitAmount,
      expenses,
      splitRatios,
    );
    return CATEGORIES.map((cat) => {
      const info = breakdown.find((b) => b.id === cat.id)!;
      return {
        ...cat,
        label: getLocalizedCategory(language, cat.id).label,
        percent: info.plannedPercent,
        original: info.plannedAmount,
        spent: info.spentAmount,
        remaining: info.remainingAmount,
      };
    });
  }, [effectiveSplitAmount, expenses, splitRatios, language]);

  const handleOpenAdd = () => {
    setShowAddForm((prev) => !prev);
    setShowTransferForm(false);
    setAddError(null);
  };

  const handleOpenTransfer = () => {
    setShowTransferForm((prev) => !prev);
    setShowAddForm(false);
    setTransferError(null);
    if (!walletMap[fromWalletId] && wallets[0]) {
      setFromWalletId(wallets[0].id);
    }
    const nextTo = wallets.find((w) => w.id !== (walletMap[fromWalletId] ? fromWalletId : wallets[0]?.id));
    if (nextTo && (toWalletId === safeFromId || !walletMap[toWalletId])) {
      setToWalletId(nextTo.id);
    }
  };

  const handleCreateWallet = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setAddError(s.errNameRequired);
      return;
    }
    const rawInit = newInitialBalance.trim() === '' ? 0 : Number(newInitialBalance);
    if (!Number.isFinite(rawInit) || rawInit < 0) {
      setAddError(s.errInitBalance);
      return;
    }
    onAddWallet({
      name: trimmed,
      initialBalance: round2(rawInit),
      color: newColor,
    });
    setNewName('');
    setNewInitialBalance('');
    setNewColor(WALLET_COLORS[(wallets.length + 1) % WALLET_COLORS.length].hex);
    setAddError(null);
    setShowAddForm(false);
  };

  const handleStartEdit = (wallet: WalletAccount) => {
    setEditingWalletId(wallet.id);
    setEditName(wallet.name);
    setEditColor(wallet.color);
    setEditError(null);
    setConfirmDeleteWalletId(null);
  };

  const handleSaveEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    const trimmed = editName.trim();
    if (!trimmed) {
      setEditError(s.errEmptyName);
      return;
    }
    onUpdateWallet(id, { name: trimmed, color: editColor });
    setEditingWalletId(null);
    setEditError(null);
  };

  const handleSubmitTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (wallets.length < 2) {
      setTransferError(s.errNeedTwoWallets);
      return;
    }
    if (!safeFromId || !safeToId || safeFromId === safeToId) {
      setTransferError(s.errDiffWallets);
      return;
    }
    const val = Number(transferAmount);
    if (!Number.isFinite(val) || val <= 0) {
      setTransferError(c.errPositiveAmount);
      return;
    }
    onAddTransfer({
      fromWalletId: safeFromId,
      toWalletId: safeToId,
      amount: round2(val),
      date: transferDate || today,
      note: transferNote.trim(),
    });
    setTransferAmount('');
    setTransferNote('');
    setTransferError(null);
    setShowTransferForm(false);
  };

  return (
    <div className="space-y-8">
      {/* Page Title & Action Buttons */}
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
            onClick={handleOpenTransfer}
            disabled={wallets.length < 2}
            className="min-h-[44px] px-4 rounded-xl border border-[#C9A86A] bg-[#FFFDF9] text-[#0F3D2E] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#EFE2C6]/65 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <ArrowLeftRight className="w-4 h-4 text-[#9E7B3B]" />
            <span>{s.transferBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="min-h-[44px] px-4 rounded-xl gold-button inline-flex items-center gap-2 text-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{s.addBtn}</span>
          </button>
        </div>
      </div>

      {/* Big Hero Card */}
      <section className="rounded-2xl p-6 sm:p-8 bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs sm:text-sm text-[#E8D8B5] font-medium">
              {s.heroTitle}
            </p>
            <p className="font-display text-4xl sm:text-5xl font-bold text-[#C9A86A] tabular-nums mt-2 tracking-tight">
              {formatMoney(summary.totalBalance)}
            </p>
          </div>
          <p className="text-xs text-[#E8D8B5]/85 tabular-nums">
            {s.heroSumPrefix} {wallets.length}{' '}
            {wallets.length === 1 ? s.walletSingular : s.walletPlural}
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="h-3.5 w-full rounded-full bg-[#0A2B20] border border-[#C9A86A]/40 overflow-hidden flex">
            {summary.items.map((item) =>
              item.percentOfTotal > 0 ? (
                <div
                  key={item.wallet.id}
                  title={`${getWalletDisplayName(item.wallet, language)}: ${item.percentOfTotal}%`}
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${item.percentOfTotal}%`,
                    backgroundColor: item.wallet.color,
                  }}
                />
              ) : null,
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#E8D8B5]">
            {summary.items.map((item) => (
              <span key={item.wallet.id} className="inline-flex items-center gap-1.5 tabular-nums">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#F9F4EB]/50 shrink-0"
                  style={{ backgroundColor: item.wallet.color }}
                />
                <span>{getWalletDisplayName(item.wallet, language)}:</span>
                <strong className="text-[#F9F4EB]">{item.percentOfTotal}%</strong>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Auto-Split Selector & Live Preview */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-3 pb-3 border-b gold-divider">
          <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center shrink-0">
            <PieChart className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F3D2E]">
              {s.splitSectionTitle}
            </h2>
            <p className="text-xs text-[#5C6B64] mt-0.5 leading-relaxed">
              {s.splitSectionDesc}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() =>
              setSplitPref((prev) => ({
                ...prev,
                mode: 'all',
                incomeMode: 'all',
              }))
            }
            className={`min-h-[56px] px-4 py-3 rounded-xl border ${AlignStart} transition-colors ${
              splitMode === 'all'
                ? 'bg-[#0F3D2E] text-[#F9F4EB] border-[#C9A86A]'
                : 'bg-[#F9F4EB] text-[#0F3D2E] border-[#C9A86A]/55 hover:bg-[#EFE2C6]/65'
            }`}
          >
            <span className="block text-sm font-bold">{s.choiceAllTitle}</span>
            <span
              className={`block text-xs mt-0.5 tabular-nums ${
                splitMode === 'all' ? 'text-[#E8D8B5]' : 'text-[#5C6B64]'
              }`}
            >
              {s.choiceAllDesc} ({formatMoney(availableTotal)})
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              setSplitPref((prev) => ({
                ...prev,
                mode: 'partial',
                incomeMode: 'custom',
              }))
            }
            className={`min-h-[56px] px-4 py-3 rounded-xl border ${AlignStart} transition-colors ${
              splitMode === 'partial'
                ? 'bg-[#0F3D2E] text-[#F9F4EB] border-[#C9A86A]'
                : 'bg-[#F9F4EB] text-[#0F3D2E] border-[#C9A86A]/55 hover:bg-[#EFE2C6]/65'
            }`}
          >
            <span className="block text-sm font-bold">{s.choicePartialTitle}</span>
            <span
              className={`block text-xs mt-0.5 ${
                splitMode === 'partial' ? 'text-[#E8D8B5]' : 'text-[#5C6B64]'
              }`}
            >
              {s.choicePartialDesc}
            </span>
          </button>
        </div>

        {splitMode === 'partial' && (
          <div className="rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/60 p-4 space-y-3">
            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                {s.partialInputLabel} ({c.currencyUnit})
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={partialAmountInput}
                onChange={(e) =>
                  setSplitPref((prev) => ({
                    ...prev,
                    mode: 'partial',
                    incomeMode: 'custom',
                    amount: e.target.value,
                  }))
                }
                placeholder={s.partialPlaceholder}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#FFFDF9] border border-[#C9A86A] text-[#0F3D2E] font-bold text-xl tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm tabular-nums pt-1">
              <span className="text-[#5C6B64]">
                {s.totalOwned}{' '}
                <strong className="text-[#0F3D2E]">{formatMoney(availableTotal)}</strong>
              </span>

              {isPartialOverTotal ? (
                <span className="font-semibold text-[#9E7B3B]">
                  {s.overTotalNote} {formatMoney(Math.abs(unallocatedAmount))}
                </span>
              ) : (
                <span className="font-bold text-[#9E7B3B]">
                  {s.unallocatedPrefix} {formatMoney(Math.max(0, unallocatedAmount))}{' '}
                  {s.unallocatedSuffix}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[#0F3D2E]">
              {s.previewTitle}
            </h3>
            <span className="text-xs font-bold text-[#0F3D2E] bg-[#EFE2C6]/75 border border-[#C9A86A]/65 rounded-lg px-2.5 py-1 tabular-nums">
              {s.splitOn} {formatMoney(effectiveSplitAmount)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/55 px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#5C6B64]">{s.refAmount}</span>
              <span className="font-display text-lg font-bold text-[#0F3D2E] tabular-nums">
                {formatMoney(effectiveSplitAmount)}
              </span>
            </div>
            <div className="rounded-xl bg-[#0F3D2E] border border-[#C9A86A] px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#E8D8B5]">{s.remainingAfterExp}</span>
              <span
                className={`font-display text-lg font-bold tabular-nums ${
                  totalRemainingAfterExpenses < 0 ? 'text-[#F87171]' : 'text-[#C9A86A]'
                }`}
              >
                {formatMoney(totalRemainingAfterExpenses)}
              </span>
            </div>
          </div>

          <div className="divide-y gold-divider border border-[#C9A86A]/45 rounded-xl bg-[#FFFDF9] px-4">
            {splitPreviewRows.map((row) => {
              const barWidth =
                row.original > 0
                  ? Math.min(100, Math.max(0, (row.remaining / row.original) * 100))
                  : 0;
              return (
                <div key={row.id} className="py-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: row.barColor }}
                      />
                      <span className="font-semibold text-[#0F3D2E]">{row.label}</span>
                      <span className="text-xs text-[#5C6B64] tabular-nums">
                        {row.percent}%
                      </span>
                    </div>
                    <span
                      className={`font-bold tabular-nums whitespace-nowrap ${
                        row.remaining < 0 ? 'text-[#B42318]' : 'text-[#0F3D2E]'
                      }`}
                    >
                      {s.remaining} {formatMoney(row.remaining)}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] tabular-nums">
                    <div className="text-[#5C6B64]">
                      {s.original}{' '}
                      <strong className="text-[#0F3D2E]">{formatMoney(row.original)}</strong>
                    </div>
                    <div className="text-center text-[#5C6B64]">
                      {s.spent}{' '}
                      <strong className={row.spent > 0 ? 'text-[#B42318]' : 'text-[#0F3D2E]'}>
                        {formatMoney(row.spent)}
                      </strong>
                    </div>
                    <div className={`${AlignEnd} text-[#5C6B64]`}>
                      {s.remaining}{' '}
                      <strong className={row.remaining < 0 ? 'text-[#B42318]' : 'text-[#156E4B]'}>
                        {formatMoney(row.remaining)}
                      </strong>
                    </div>
                  </div>

                  <div className="h-2 w-full rounded-full bg-[#EFE2C6]/65 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${row.remaining < 0 ? 100 : barWidth}%`,
                        backgroundColor: row.remaining < 0 ? '#B42318' : row.barColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C6B64] pt-1 tabular-nums">
            <span>
              {s.totalSpentLabel}{' '}
              <strong className="text-[#B42318]">{formatMoney(totalSpentAll)}</strong>
              {splitMode === 'partial' && hasValidPartial && !isPartialOverTotal
                ? ` · ${s.unallocatedPrefix} ${formatMoney(Math.max(0, unallocatedAmount))} ${s.unallocatedSuffix}`
                : ''}
            </span>
            <strong className="text-[#0F3D2E]">
              {s.refSummaryLabel} {formatMoney(effectiveSplitAmount)} (100%)
            </strong>
          </div>
        </div>
      </section>

      {/* Add Wallet Form */}
      {showAddForm && (
        <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b gold-divider">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
                {s.addFormTitle}
              </h2>
              <p className="text-xs text-[#5C6B64] mt-0.5">{s.addFormDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              aria-label={c.close}
              className="p-2 rounded-lg text-[#5C6B64] hover:text-[#0F3D2E] hover:bg-[#EFE2C6]/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleCreateWallet} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                  {s.nameLabel}
                </span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    if (addError) setAddError(null);
                  }}
                  placeholder={s.namePlaceholder}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] text-sm font-medium focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                  {s.initBalanceLabel} ({c.currencyUnit})
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0"
                  value={newInitialBalance}
                  onChange={(e) => {
                    setNewInitialBalance(e.target.value);
                    if (addError) setAddError(null);
                  }}
                  placeholder="0"
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-bold text-lg tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
                />
              </label>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-2">
                {s.colorLabel}
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {WALLET_COLORS.map((swatch) => {
                  const selected = newColor === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setNewColor(swatch.hex)}
                      className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-colors ${
                        selected
                          ? 'bg-[#0F3D2E] text-[#F9F4EB] border-[#C9A86A]'
                          : 'bg-[#F9F4EB] text-[#0F3D2E] border-[#C9A86A]/45 hover:bg-[#EFE2C6]/60'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/60 shrink-0"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span>{c.walletColors[swatch.hex] ?? swatch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {addError && (
              <p className="text-sm font-medium text-[#B42318]" role="alert">
                {addError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="min-h-[46px] px-6 rounded-xl gold-button inline-flex items-center gap-2 text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{s.submitAddBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="min-h-[46px] px-5 rounded-xl border border-[#C9A86A]/65 text-[#0F3D2E] text-sm font-semibold hover:bg-[#EFE2C6]/60 transition-colors"
              >
                {c.cancel}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Transfer Form */}
      {showTransferForm && (
        <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b gold-divider">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
                {s.transferFormTitle}
              </h2>
              <p className="text-xs text-[#5C6B64] mt-0.5">{s.transferFormDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowTransferForm(false)}
              aria-label={c.close}
              className="p-2 rounded-lg text-[#5C6B64] hover:text-[#0F3D2E] hover:bg-[#EFE2C6]/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmitTransfer} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                  {s.fromWallet}
                </span>
                <select
                  value={safeFromId}
                  onChange={(e) => {
                    const nextFrom = e.target.value;
                    setFromWalletId(nextFrom);
                    if (nextFrom === toWalletId) {
                      const fallback = wallets.find((w) => w.id !== nextFrom);
                      if (fallback) setToWalletId(fallback.id);
                    }
                    if (transferError) setTransferError(null);
                  }}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] text-sm font-semibold focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
                >
                  {summary.items.map((item) => (
                    <option key={item.wallet.id} value={item.wallet.id}>
                      {getWalletDisplayName(item.wallet, language)} ({formatMoney(item.balance)})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                  {s.toWallet}
                </span>
                <select
                  value={safeToId}
                  onChange={(e) => {
                    setToWalletId(e.target.value);
                    if (transferError) setTransferError(null);
                  }}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] text-sm font-semibold focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
                >
                  {summary.items
                    .filter((item) => item.wallet.id !== safeFromId)
                    .map((item) => (
                      <option key={item.wallet.id} value={item.wallet.id}>
                        {getWalletDisplayName(item.wallet, language)} ({formatMoney(item.balance)})
                      </option>
                    ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                  {c.amount} ({c.currencyUnit})
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0"
                  value={transferAmount}
                  onChange={(e) => {
                    setTransferAmount(e.target.value);
                    if (transferError) setTransferError(null);
                  }}
                  placeholder="500"
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-bold text-lg tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                  {c.date}
                </span>
                <input
                  type="date"
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] text-sm font-medium tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
                />
              </label>
            </div>

            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                {c.noteOptional}
              </span>
              <input
                type="text"
                value={transferNote}
                onChange={(e) => setTransferNote(e.target.value)}
                placeholder={s.transferNotePlaceholder}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/55 text-[#0F3D2E] text-sm focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>

            {isTransferOverBalance && (
              <p className="text-xs font-semibold text-[#9E7B3B] bg-[#EFE2C6]/65 border border-[#C9A86A]/60 rounded-xl px-3.5 py-2.5">
                {s.overBalanceWarning} {getWalletDisplayName(walletMap[safeFromId], language)} (
                {formatMoney(fromBalance)})
              </p>
            )}

            {transferError && (
              <p className="text-sm font-medium text-[#B42318]" role="alert">
                {transferError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="min-h-[46px] px-6 rounded-xl gold-button inline-flex items-center gap-2 text-sm"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>{s.submitTransferBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowTransferForm(false)}
                className="min-h-[46px] px-5 rounded-xl border border-[#C9A86A]/65 text-[#0F3D2E] text-sm font-semibold hover:bg-[#EFE2C6]/60 transition-colors"
              >
                {c.cancel}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Wallet Cards Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
            {s.listTitle} ({wallets.length})
          </h2>
          <span className="text-xs text-[#5C6B64]">
            {s.percentBasisNote}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {summary.items.map((item) => {
            const { wallet, balance, percentOfTotal, incomeTotal, expenseTotal, transferIn, transferOut } = item;
            const displayName = getWalletDisplayName(wallet, language);
            const Icon = getWalletIcon(wallet.id);
            const isEditing = editingWalletId === wallet.id;
            const isEmpty = Math.abs(balance) < 0.01;
            const canDelete = isEmpty && wallets.length > 1;

            return (
              <article
                key={wallet.id}
                className="gold-card rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="h-1.5 w-full" style={{ backgroundColor: wallet.color }} />

                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                  {isEditing ? (
                    <form
                      onSubmit={(e) => handleSaveEdit(e, wallet.id)}
                      className="space-y-3"
                    >
                      <label className="block">
                        <span className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                          {s.newNameLabel}
                        </span>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => {
                            setEditName(e.target.value);
                            if (editError) setEditError(null);
                          }}
                          className="w-full min-h-[42px] px-3 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] text-sm font-semibold focus:outline-none focus:border-[#0F3D2E]"
                        />
                      </label>

                      <div>
                        <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                          {s.colorLabel}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          {WALLET_COLORS.map((swatch) => {
                            const active = editColor === swatch.hex;
                            return (
                              <button
                                key={swatch.hex}
                                type="button"
                                aria-label={c.walletColors[swatch.hex] ?? swatch.label}
                                title={c.walletColors[swatch.hex] ?? swatch.label}
                                onClick={() => setEditColor(swatch.hex)}
                                className={`w-8 h-8 rounded-full border-2 transition-transform ${
                                  active
                                    ? 'border-[#0F3D2E] scale-110 ring-2 ring-[#C9A86A]'
                                    : 'border-white/80 hover:scale-105'
                                }`}
                                style={{ backgroundColor: swatch.hex }}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {editError && (
                        <p className="text-xs font-medium text-[#B42318]" role="alert">
                          {editError}
                        </p>
                      )}

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="submit"
                          className="min-h-[38px] px-4 rounded-xl gold-button text-xs"
                        >
                          {s.saveEditBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingWalletId(null)}
                          className="min-h-[38px] px-3 rounded-xl border border-[#C9A86A]/60 text-[#0F3D2E] text-xs font-semibold"
                        >
                          {c.cancel}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-11 h-11 rounded-xl flex items-center justify-center text-[#FFFDF9] border border-[#C9A86A]/40 shrink-0"
                            style={{ backgroundColor: wallet.color }}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display text-lg font-bold text-[#0F3D2E] truncate">
                              {displayName}
                            </h3>
                            <p className="text-xs text-[#5C6B64] tabular-nums">
                              {percentOfTotal}% {s.percentOfTotal}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(wallet)}
                            aria-label={`${c.edit} ${displayName}`}
                            className="p-2 rounded-lg text-[#5C6B64] hover:text-[#0F3D2E] hover:bg-[#EFE2C6]/65 transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {confirmDeleteWalletId === wallet.id ? (
                            <span className="inline-flex items-center gap-1.5 text-xs px-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteWallet(wallet.id);
                                  setConfirmDeleteWalletId(null);
                                }}
                                className="font-bold text-[#B42318] hover:underline"
                              >
                                {c.confirm}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteWalletId(null)}
                                className="text-[#5C6B64] hover:underline"
                              >
                                {c.no}
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={!canDelete}
                              onClick={() => setConfirmDeleteWalletId(wallet.id)}
                              title={
                                canDelete
                                  ? `${c.delete} ${displayName}`
                                  : wallets.length <= 1
                                  ? s.cannotDeleteLast
                                  : s.cannotDeleteBalance
                              }
                              aria-label={`${c.delete} ${displayName}`}
                              className="p-2 rounded-lg text-[#5C6B64] hover:text-[#B42318] hover:bg-[#FDF4F2] transition-colors disabled:opacity-30 disabled:hover:text-[#5C6B64] disabled:hover:bg-transparent disabled:cursor-not-allowed"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className={`font-display text-2xl sm:text-3xl font-bold tabular-nums ${
                              balance < 0 ? 'text-[#B42318]' : 'text-[#0F3D2E]'
                            }`}
                          >
                            {formatMoney(balance)}
                          </span>
                          <span className="text-xs font-semibold text-[#9E7B3B] tabular-nums">
                            {percentOfTotal}%
                          </span>
                        </div>

                        <div className="h-2.5 w-full rounded-full bg-[#EFE2C6]/65 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.min(100, percentOfTotal)}%`,
                              backgroundColor: wallet.color,
                            }}
                          />
                        </div>
                      </div>

                      <div className="pt-3 border-t gold-divider grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-[#5C6B64] tabular-nums">
                        <span>
                          {s.incomesShort}{' '}
                          <strong className="text-[#156E4B]">+{formatMoney(incomeTotal)}</strong>
                        </span>
                        <span>
                          {s.expensesShort}{' '}
                          <strong className="text-[#B42318]">-{formatMoney(expenseTotal)}</strong>
                        </span>
                        {(wallet.initialBalance > 0 || transferIn > 0 || transferOut > 0) && (
                          <>
                            <span>
                              {s.initialShort}{' '}
                              <strong className="text-[#0F3D2E]">{formatMoney(wallet.initialBalance)}</strong>
                            </span>
                            <span>
                              {s.transfersShort}{' '}
                              <strong className="text-[#0F3D2E]">{formatMoney(round2(transferIn - transferOut))}</strong>
                            </span>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {(summary.unlinkedIncomeTotal > 0 || summary.unlinkedExpenseTotal > 0) && (
          <p className="text-xs text-[#5C6B64] bg-[#EFE2C6]/45 border border-[#C9A86A]/45 rounded-xl px-4 py-3 leading-relaxed">
            {s.unlinkedNote} ({s.incomesShort}{' '}
            <strong className="text-[#0F3D2E] tabular-nums">
              {formatMoney(summary.unlinkedIncomeTotal)}
            </strong>{' '}
            · {s.expensesShort}{' '}
            <strong className="text-[#0F3D2E] tabular-nums">
              {formatMoney(summary.unlinkedExpenseTotal)}
            </strong>
            )
          </p>
        )}
      </section>

      {/* Transfers History */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
            {s.transfersHistoryTitle} ({sortedTransfers.length})
          </h2>
        </div>

        {sortedTransfers.length === 0 ? (
          <div className="gold-card rounded-2xl p-6 text-center text-sm text-[#5C6B64]">
            {s.transfersEmpty}
          </div>
        ) : (
          <div className="gold-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className={`w-full text-sm ${AlignStart}`}>
                <thead className="bg-[#EFE2C6]/45 text-[#0F3D2E] border-b gold-divider">
                  <tr>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">{c.date}</th>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">{s.colFrom}</th>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">{s.colTo}</th>
                    <th className="py-3 px-4 font-semibold">{c.note}</th>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">{c.amount}</th>
                    <th className={`py-3 px-4 font-semibold ${AlignEnd} whitespace-nowrap`}>
                      {c.delete}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y gold-divider">
                  {sortedTransfers.map((tr) => (
                    <tr key={tr.id} className="hover:bg-[#F9F4EB]/70 transition-colors">
                      <td className="py-3 px-4 text-[#5C6B64] tabular-nums whitespace-nowrap">
                        {formatDateDisplay(tr.date)}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0F3D2E] whitespace-nowrap">
                        {getWalletDisplayName(walletMap[tr.fromWalletId], language)}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0F3D2E] whitespace-nowrap">
                        {getWalletDisplayName(walletMap[tr.toWalletId], language)}
                      </td>
                      <td className="py-3 px-4 text-[#5C6B64] max-w-[200px] truncate">
                        {tr.note || '—'}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#0F3D2E] tabular-nums whitespace-nowrap">
                        {formatMoney(tr.amount)}
                      </td>
                      <td className={`py-3 px-4 ${AlignEnd} whitespace-nowrap`}>
                        {confirmDeleteTransferId === tr.id ? (
                          <span className="inline-flex items-center gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteTransfer(tr.id);
                                setConfirmDeleteTransferId(null);
                              }}
                              className="font-bold text-[#B42318] hover:underline"
                            >
                              {c.confirm}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteTransferId(null)}
                              className="text-[#5C6B64] hover:underline"
                            >
                              {c.cancel}
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteTransferId(tr.id)}
                            aria-label={s.deleteTransferAria}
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
