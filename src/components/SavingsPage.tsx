import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Car,
  Heart,
  Home,
  Laptop,
  Plane,
  Plus,
  Trophy,
} from 'lucide-react';
import { AppLanguage, SavingsChallenge } from '../types';
import {
  addDaysToISO,
  formatDateDisplay,
  formatMoney,
  formatNumber,
  getChallengeStats,
  getTodayISO,
} from '../utils/finance';
import { getLanguageDir } from '../utils/i18n';
import { ReadyChallengeLabels, getPageStrings } from '../utils/locales';

interface SavingsPageProps {
  language: AppLanguage;
  challenges: SavingsChallenge[];
  onCreateChallenge: (input: {
    presetId?: string;
    name: string;
    targetAmount: number;
    durationDays: number;
    startDate: string;
  }) => void;
  onOpenChallenge: (challengeId: string) => void;
}

interface ReadyChallengeDef {
  id: keyof ReadyChallengeLabels;
  amount: number;
  days: number;
  icon: React.ComponentType<{ className?: string }>;
}

const READY_CHALLENGES: ReadyChallengeDef[] = [
  { id: 'car', amount: 80000, days: 365, icon: Car },
  { id: 'house', amount: 300000, days: 730, icon: Home },
  { id: 'travel', amount: 25000, days: 180, icon: Plane },
  { id: 'wedding', amount: 50000, days: 365, icon: Heart },
  { id: 'business', amount: 40000, days: 365, icon: Briefcase },
  { id: 'device', amount: 10000, days: 120, icon: Laptop },
];

const QUICK_PRESETS = [
  { amount: 2000, days: 40 },
  { amount: 5000, days: 60 },
  { amount: 15000, days: 100 },
];

export const SavingsPage: React.FC<SavingsPageProps> = ({
  language,
  challenges,
  onCreateChallenge,
  onOpenChallenge,
}) => {
  const p = getPageStrings(language);
  const s = p.savings;
  const c = p.common;
  const isRtl = getLanguageDir(language) === 'rtl';
  const AlignStart = isRtl ? 'text-right' : 'text-left';
  const OpenArrow = isRtl ? ArrowLeft : ArrowRight;

  const today = getTodayISO();
  const formRef = useRef<HTMLElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('2000');
  const [durationDays, setDurationDays] = useState('40');
  const [startDate, setStartDate] = useState(today);
  const [error, setError] = useState<string | null>(null);

  const numericTarget = Number(targetAmount);
  const numericDays = Math.max(1, Math.round(Number(durationDays) || 0));
  const computedEndDate =
    startDate && numericDays > 0 ? addDaysToISO(startDate, numericDays) : '';

  const handleScrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 300);
  };

  const handleStartReadyChallenge = (preset: ReadyChallengeDef) => {
    const label = s.readyLabels[preset.id];
    const existing = challenges.find(
      (ch) => ch.presetId === preset.id || ch.name === label,
    );
    if (existing) {
      onOpenChallenge(existing.id);
      return;
    }
    onCreateChallenge({
      presetId: preset.id,
      name: label,
      targetAmount: preset.amount,
      durationDays: preset.days,
      startDate: today,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(numericTarget) || numericTarget < 100) {
      setError(s.errTarget);
      return;
    }
    if (!Number.isFinite(Number(durationDays)) || Number(durationDays) < 1) {
      setError(s.errDays);
      return;
    }
    setError(null);
    const cleanTarget = Math.round(numericTarget);
    const finalName = name.trim() || `${formatNumber(cleanTarget)} ${c.currencyUnit}`;
    onCreateChallenge({
      name: finalName,
      targetAmount: cleanTarget,
      durationDays: numericDays,
      startDate: startDate || today,
    });
    setName('');
  };

  return (
    <div className="space-y-8">
      {/* Header with primary "New Challenge" CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b gold-divider">
        <div>
          <p className="text-xs font-semibold text-[#9E7B3B] mb-1">
            {s.eyebrow}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D2E] text-balance">
            {s.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleScrollToForm}
          className="min-h-[44px] px-5 rounded-xl gold-button inline-flex items-center justify-center gap-2 text-sm whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{s.newChallengeBtn}</span>
        </button>
      </div>

      {/* 1. Ready Challenges for Big Goals (6 presets with live progress bar %) */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
            {s.readySectionTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C6B64] mt-0.5">
            {s.readySectionDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {READY_CHALLENGES.map((preset) => {
            const Icon = preset.icon;
            const label = s.readyLabels[preset.id];
            const existing = challenges.find(
              (ch) => ch.presetId === preset.id || ch.name === label,
            );
            const stats = existing ? getChallengeStats(existing) : null;
            const pct = stats ? stats.progressPercent : 0;
            const displayTarget = existing ? existing.targetAmount : preset.amount;

            return (
              <div
                key={preset.id}
                className="gold-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#0F3D2E] transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#0F3D2E] text-[#C9A86A] border border-[#C9A86A]/70 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base font-bold text-[#0F3D2E] leading-snug">
                      {label}
                    </h3>
                    <p className="text-xs text-[#5C6B64] tabular-nums mt-0.5">
                      {formatMoney(displayTarget)} · {preset.days} {c.day}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-[#5C6B64]">
                      {stats
                        ? `${s.savedShort} ${formatMoney(stats.savedAmount)}`
                        : `${s.goalShort} ${formatMoney(displayTarget)}`}
                    </span>
                    <span className="font-bold text-[#9E7B3B]">{pct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#EFE2C6] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        background:
                          'linear-gradient(90deg, #B8934E 0%, #C9A86A 50%, #D5B87B 100%)',
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleStartReadyChallenge(preset)}
                  className={`w-full min-h-[40px] px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    existing
                      ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A] hover:bg-[#17523E]'
                      : 'border border-[#C9A86A] bg-[#F9F4EB] text-[#0F3D2E] hover:bg-[#EFE2C6]/70'
                  }`}
                >
                  <span>{existing ? s.readyOpenBtn : s.readyStartBtn}</span>
                  <OpenArrow className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Registered Challenges List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
            {s.listTitle} ({challenges.length})
          </h2>
        </div>

        {challenges.length === 0 ? (
          <div className="gold-card rounded-2xl p-7 text-center space-y-2">
            <Trophy className="w-8 h-8 text-[#C9A86A] mx-auto" />
            <p className="font-display text-lg font-bold text-[#0F3D2E]">
              {s.emptyTitle}
            </p>
            <p className="text-sm text-[#5C6B64]">
              {s.emptyDesc}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {challenges.map((ch) => {
              const st = getChallengeStats(ch);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onOpenChallenge(ch.id)}
                  className={`gold-card rounded-2xl p-5 ${AlignStart} space-y-4 hover:border-[#0F3D2E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] group`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold text-[#0F3D2E] truncate group-hover:text-[#9E7B3B] transition-colors">
                        {ch.name}
                      </h3>
                      <p className="text-xs text-[#5C6B64] mt-0.5 tabular-nums">
                        {s.goalShort} {formatMoney(ch.targetAmount)} · {s.durationShort}{' '}
                        {ch.durationDays} {c.day}
                      </p>
                    </div>
                    <OpenArrow className="w-5 h-5 text-[#9E7B3B] shrink-0 mt-1" />
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#5C6B64] tabular-nums">
                    <span>{s.startShort} {formatDateDisplay(ch.startDate)}</span>
                    <span>{s.endShort} {formatDateDisplay(ch.endDate)}</span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0F3D2E] tabular-nums">
                        {st.completed
                          ? s.completedMsg
                          : `${st.savedCount} / ${st.totalCount} ${s.squaresCount}`}
                      </span>
                      <span className="font-bold text-[#9E7B3B] tabular-nums">
                        {st.progressPercent}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#EFE2C6] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${st.progressPercent}%`,
                          background:
                            'linear-gradient(90deg, #B8934E 0%, #C9A86A 50%, #D5B87B 100%)',
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#5C6B64] tabular-nums">
                      <span>{s.savedShort} {formatMoney(st.savedAmount)}</span>
                      <span>{s.remainingShort} {formatMoney(st.remainingAmount)}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Add Custom Challenge Form */}
      <section ref={formRef} className="gold-card rounded-2xl p-5 sm:p-6 space-y-5 scroll-mt-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b gold-divider">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
              {s.formTitle}
            </h2>
            <p className="text-xs text-[#5C6B64] mt-0.5">{s.formDesc}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.amount}
              type="button"
              onClick={() => {
                setTargetAmount(String(preset.amount));
                setDurationDays(String(preset.days));
                setName('');
                if (error) setError(null);
              }}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/55 text-xs font-semibold text-[#0F3D2E] hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap tabular-nums"
            >
              {formatNumber(preset.amount)} {c.currencyUnit} · {preset.days} {c.day}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block sm:col-span-2">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                {s.nameLabel}
              </span>
              <input
                ref={nameInputRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={s.namePlaceholder}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/65 text-[#0F3D2E] text-sm focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                {s.targetLabel} ({c.currencyUnit})
              </span>
              <input
                type="number"
                inputMode="numeric"
                min="100"
                step="1"
                value={targetAmount}
                onChange={(e) => {
                  setTargetAmount(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="2000"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-bold text-lg tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                {s.durationLabel}
              </span>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                value={durationDays}
                onChange={(e) => {
                  setDurationDays(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="40"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-bold text-lg tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                {s.startDateLabel}
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] text-sm font-medium tabular-nums focus:outline-none focus:border-[#0F3D2E]"
              />
            </label>

            <div className="block">
              <span className="block text-xs font-semibold text-[#5C6B64] mb-1.5">
                {s.endDateLabel}
              </span>
              <div className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#EFE2C6]/45 border border-[#C9A86A]/45 text-[#0F3D2E] text-sm font-semibold tabular-nums flex items-center">
                {computedEndDate ? formatDateDisplay(computedEndDate) : '—'}
              </div>
            </div>
          </div>

          {error && (
            <p className="text-sm font-medium text-[#B42318]" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto min-h-[48px] px-8 rounded-xl gold-button inline-flex items-center justify-center gap-2 text-base"
          >
            <Plus className="w-5 h-5" />
            <span>{s.submitBtn}</span>
          </button>
        </form>
      </section>
    </div>
  );
};
