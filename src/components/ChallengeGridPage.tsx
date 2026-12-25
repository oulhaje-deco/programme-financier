import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Trash2 } from 'lucide-react';
import { AppLanguage, SavingsChallenge } from '../types';
import {
  formatDateDisplay,
  formatMoney,
  formatNumber,
  getChallengeStats,
} from '../utils/finance';
import { getLanguageDir } from '../utils/i18n';
import { getPageStrings } from '../utils/locales';

interface ChallengeGridPageProps {
  language: AppLanguage;
  challenge: SavingsChallenge;
  onToggleSquare: (challengeId: string, squareIndex: number) => void;
  onDeleteChallenge: (challengeId: string) => void;
  onBack: () => void;
}

export const ChallengeGridPage: React.FC<ChallengeGridPageProps> = ({
  language,
  challenge,
  onToggleSquare,
  onDeleteChallenge,
  onBack,
}) => {
  const p = getPageStrings(language);
  const s = p.challenge;
  const c = p.common;
  const isRtl = getLanguageDir(language) === 'rtl';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [filter, setFilter] = useState<'all' | 'remaining' | 'saved'>('all');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const stats = useMemo(() => getChallengeStats(challenge), [challenge]);

  const totalCheck = useMemo(
    () => challenge.squares.reduce((acc, sq) => acc + sq.amount, 0),
    [challenge.squares],
  );

  const visibleSquares = useMemo(() => {
    if (filter === 'saved') return challenge.squares.filter((sq) => sq.saved);
    if (filter === 'remaining') return challenge.squares.filter((sq) => !sq.saved);
    return challenge.squares;
  }, [challenge.squares, filter]);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b gold-divider">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E7B3B] hover:text-[#0F3D2E] transition-colors"
          >
            <BackIcon className="w-4 h-4" />
            <span>{s.backBtn}</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D2E] text-balance">
            {challenge.name || `${formatNumber(challenge.targetAmount)} ${c.currencyUnit}`}
          </h1>
        </div>

        <div className="self-start sm:self-auto">
          {confirmDelete ? (
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="text-[#B42318]">{s.deleteConfirmQ}</span>
              <button
                type="button"
                onClick={() => onDeleteChallenge(challenge.id)}
                className="px-3 py-1.5 rounded-lg bg-[#B42318] text-white"
              >
                {s.deleteConfirmBtn}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 rounded-lg border border-[#C9A86A] text-[#0F3D2E]"
              >
                {c.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-[40px] px-3.5 rounded-xl border border-[#C9A86A]/55 text-xs font-semibold text-[#5C6B64] hover:text-[#B42318] hover:border-[#B42318]/50 transition-colors inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              <span>{s.deleteBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Top Info Bar */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl p-4 bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]">
          <p className="text-xs text-[#E8D8B5]">{s.targetLabel}</p>
          <p className="font-display text-xl font-bold text-[#C9A86A] tabular-nums mt-1">
            {formatMoney(challenge.targetAmount)}
          </p>
        </div>
        <div className="gold-card rounded-2xl p-4">
          <p className="text-xs text-[#5C6B64]">{s.startLabel}</p>
          <p className="font-display text-base sm:text-lg font-bold text-[#0F3D2E] tabular-nums mt-1">
            {formatDateDisplay(challenge.startDate)}
          </p>
        </div>
        <div className="gold-card rounded-2xl p-4">
          <p className="text-xs text-[#5C6B64]">{s.endLabel}</p>
          <p className="font-display text-base sm:text-lg font-bold text-[#0F3D2E] tabular-nums mt-1">
            {formatDateDisplay(challenge.endDate)}
          </p>
        </div>
        <div className="gold-card rounded-2xl p-4">
          <p className="text-xs text-[#5C6B64]">{s.daysLeftLabel}</p>
          <p className="font-display text-xl font-bold text-[#0F3D2E] tabular-nums mt-1">
            {stats.daysLeft} {c.day}
          </p>
        </div>
      </section>

      {/* Filter & Quick Tip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-[#5C6B64]">
          {s.tip}{' '}
          <span className="text-[#9E7B3B] font-semibold tabular-nums">
            ({s.sumCheck} {formatMoney(totalCheck)})
          </span>
        </p>

        <div className="flex items-center gap-1 p-1 bg-[#EFE2C6]/65 rounded-xl self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              filter === 'all' ? 'bg-[#0F3D2E] text-[#F9F4EB]' : 'text-[#0F3D2E]'
            }`}
          >
            {s.filterAll} ({stats.totalCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('remaining')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              filter === 'remaining' ? 'bg-[#0F3D2E] text-[#F9F4EB]' : 'text-[#0F3D2E]'
            }`}
          >
            {s.filterRemaining} ({stats.totalCount - stats.savedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('saved')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              filter === 'saved' ? 'bg-[#0F3D2E] text-[#F9F4EB]' : 'text-[#0F3D2E]'
            }`}
          >
            {s.filterSaved} ({stats.savedCount})
          </button>
        </div>
      </div>

      {/* 100-Square Grid */}
      <section className="gold-card rounded-2xl p-3 sm:p-5">
        {visibleSquares.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#5C6B64]">
            {filter === 'saved' ? s.emptySaved : s.emptyRemaining}
          </p>
        ) : (
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {visibleSquares.map((sq) => (
              <button
                key={sq.index}
                type="button"
                onClick={() => onToggleSquare(challenge.id, sq.index)}
                aria-pressed={sq.saved}
                aria-label={`${formatMoney(sq.amount)} ${sq.saved ? s.savedAria : s.unsavedAria}`}
                className={`relative min-h-[52px] sm:min-h-[58px] rounded-xl flex flex-col items-center justify-center p-1 transition-all duration-150 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D2E] active:scale-[0.96] ${
                  sq.saved
                    ? 'bg-[#C9A86A] text-[#0F3D2E] border border-[#9E7B3B] font-bold shadow-sm'
                    : 'bg-[#F9F4EB] text-[#0F3D2E] border border-[#C9A86A]/55 font-semibold hover:bg-[#EFE2C6]/75'
                }`}
              >
                {sq.saved && (
                  <Check className="w-3 h-3 text-[#0F3D2E] absolute top-1 left-1 stroke-[2.5]" />
                )}
                <span className="text-sm sm:text-[15px] leading-none">
                  {formatNumber(sq.amount)}
                </span>
                <span
                  className={`text-[9px] mt-0.5 leading-none ${
                    sq.saved ? 'text-[#0F3D2E]/80' : 'text-[#5C6B64]'
                  }`}
                >
                  {c.currencyUnit}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Bottom Tracking Summary */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-[#5C6B64]">{s.collectedLabel}</p>
            <p className="font-display text-xl sm:text-2xl font-bold text-[#9E7B3B] tabular-nums mt-1">
              {formatMoney(stats.savedAmount)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C6B64]">{s.remainingLabel}</p>
            <p className="font-display text-xl sm:text-2xl font-bold text-[#0F3D2E] tabular-nums mt-1">
              {formatMoney(stats.remainingAmount)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C6B64]">{s.progressLabel}</p>
            <p className="font-display text-xl sm:text-2xl font-bold text-[#156E4B] tabular-nums mt-1">
              {stats.progressPercent}%
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C6B64]">{s.countLabel}</p>
            <p className="font-display text-xl sm:text-2xl font-bold text-[#0F3D2E] tabular-nums mt-1">
              {stats.savedCount} / {stats.totalCount}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-3.5 w-full rounded-full bg-[#EFE2C6] overflow-hidden border border-[#C9A86A]/35">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${stats.progressPercent}%`,
                background: 'linear-gradient(90deg, #9E7B3B 0%, #C9A86A 55%, #DFC387 100%)',
              }}
            />
          </div>
          {stats.completed && (
            <p className="text-sm font-bold text-[#156E4B] text-center">
              {s.congratsPrefix} {challenge.name}
            </p>
          )}
        </div>

        <p className="text-center font-display text-lg font-bold text-[#0F3D2E] pt-3 border-t gold-divider">
          {s.quote}
        </p>
      </section>
    </div>
  );
};
