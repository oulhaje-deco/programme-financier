import React, { useState } from 'react';
import { ArrowLeft, Plus, Trophy } from 'lucide-react';
import { SavingsChallenge } from '../types';
import {
  addDaysToISO,
  formatDateDisplay,
  formatMoney,
  formatNumber,
  getChallengeStats,
  getTodayISO,
} from '../utils/finance';

interface SavingsPageProps {
  challenges: SavingsChallenge[];
  onCreateChallenge: (input: {
    name: string;
    targetAmount: number;
    durationDays: number;
    startDate: string;
  }) => void;
  onOpenChallenge: (challengeId: string) => void;
}

const CHALLENGE_PRESETS = [
  { label: '2,000 درهم · 40 يوم', amount: 2000, days: 40 },
  { label: '5,000 درهم · 60 يوم', amount: 5000, days: 60 },
  { label: '15,000 درهم · 100 يوم', amount: 15000, days: 100 },
];

export const SavingsPage: React.FC<SavingsPageProps> = ({
  challenges,
  onCreateChallenge,
  onOpenChallenge,
}) => {
  const today = getTodayISO();

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('2000');
  const [durationDays, setDurationDays] = useState('40');
  const [startDate, setStartDate] = useState(today);
  const [error, setError] = useState<string | null>(null);

  const numericTarget = Number(targetAmount);
  const numericDays = Math.max(1, Math.round(Number(durationDays) || 0));
  const computedEndDate =
    startDate && numericDays > 0 ? addDaysToISO(startDate, numericDays) : '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(numericTarget) || numericTarget < 100) {
      setError('دخل مبلغ هدف صحيح (على الأقل 100 درهم باش يتقسم على 100 مربع)');
      return;
    }
    if (!Number.isFinite(Number(durationDays)) || Number(durationDays) < 1) {
      setError('دخل عدد أيام صحيح (على الأقل يوم واحد)');
      return;
    }
    setError(null);
    const cleanTarget = Math.round(numericTarget);
    const finalName = name.trim() || `تحدي ${formatNumber(cleanTarget)} درهم`;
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
      {/* Header */}
      <div className="pb-4 border-b gold-divider">
        <p className="text-xs font-semibold text-[#9E7B3B] mb-1">
          تحديات الادخار · 100 مربع
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D2E] text-balance">
          صفحة الادخار
        </h1>
      </div>

      {/* 1. Registered Challenges List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
            لائحة التحديات المسجلة ({challenges.length})
          </h2>
        </div>

        {challenges.length === 0 ? (
          <div className="gold-card rounded-2xl p-7 text-center space-y-2">
            <Trophy className="w-8 h-8 text-[#C9A86A] mx-auto" />
            <p className="font-display text-lg font-bold text-[#0F3D2E]">
              مازال ما بديتي حتى تحدي
            </p>
            <p className="text-sm text-[#5C6B64]">
              زيد أول تحدي من الفورم لتحت، والنظام غادي يصايب ليك جدول ديال 100 مربع بمبالغ مخلطة.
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
                  className="gold-card rounded-2xl p-5 text-right space-y-4 hover:border-[#0F3D2E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold text-[#0F3D2E] truncate group-hover:text-[#9E7B3B] transition-colors">
                        {ch.name}
                      </h3>
                      <p className="text-xs text-[#5C6B64] mt-0.5 tabular-nums">
                        الهدف: {formatMoney(ch.targetAmount)} · المدة: {ch.durationDays} يوم
                      </p>
                    </div>
                    <ArrowLeft className="w-5 h-5 text-[#9E7B3B] shrink-0 mt-1" />
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#5C6B64] tabular-nums">
                    <span>البداية: {formatDateDisplay(ch.startDate)}</span>
                    <span>النهاية: {formatDateDisplay(ch.endDate)}</span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0F3D2E] tabular-nums">
                        {st.completed
                          ? 'مبروك! ساليتي التحدي'
                          : `${st.savedCount} / ${st.totalCount} مربع`}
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
                          background: 'linear-gradient(90deg, #B8934E 0%, #C9A86A 50%, #D5B87B 100%)',
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#5C6B64] tabular-nums">
                      <span>جمعت: {formatMoney(st.savedAmount)}</span>
                      <span>باقي: {formatMoney(st.remainingAmount)}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Add New Challenge Form */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b gold-divider">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
              زيد تحدي جديد +
            </h2>
            <p className="text-xs text-[#5C6B64] mt-0.5">
              عند الضغط على «ابدأ التحدي» النظام يصايب جدول جديد ديال 100 مربع مجموعهم كيساوي الهدف بالضبط
            </p>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap gap-2">
          {CHALLENGE_PRESETS.map((p) => (
            <button
              key={p.amount}
              type="button"
              onClick={() => {
                setTargetAmount(String(p.amount));
                setDurationDays(String(p.days));
                setName('');
                if (error) setError(null);
              }}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/55 text-xs font-semibold text-[#0F3D2E] hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap"
            >
              {p.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block sm:col-span-2">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                اسم التحدي (اختياري)
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: تحدي رمضان، تحدي مشروع صغير..."
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/65 text-[#0F3D2E] text-sm focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                مبلغ الهدف (درهم)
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
                placeholder="مثال: 2000"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-bold text-lg tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                المدة (يوم)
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
                placeholder="مثال: 40"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-bold text-lg tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                تاريخ البداية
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
                تاريخ النهاية (أوتوماتيك)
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
            <span>ابدأ التحدي</span>
          </button>
        </form>
      </section>
    </div>
  );
};
