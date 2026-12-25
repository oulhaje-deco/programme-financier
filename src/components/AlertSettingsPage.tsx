import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  ExternalLink,
  MessageCircle,
  Settings,
} from 'lucide-react';
import { AppData, AppSettings, WaEventId } from '../types';
import {
  formatDateDisplay,
  formatMoney,
  getTodayISO,
  isInCurrentWeek,
  round2,
  sumExpenses,
  sumIncome,
} from '../utils/finance';
import { TRANSLATIONS, getLanguageDir } from '../utils/i18n';
import {
  WA_EVENT_LIST,
  buildWaEventMessage,
  buildWaMeUrl,
  normalizeWaPhone,
  openWaMeLink,
} from '../utils/waLinks';

interface AlertSettingsPageProps {
  data: AppData;
  onUpdateSettings: (updater: (prev: AppSettings) => AppSettings) => void;
  onOpenSettings: () => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}

export const AlertSettingsPage: React.FC<AlertSettingsPageProps> = ({
  data,
  onUpdateSettings,
  onOpenSettings,
  onBack,
  onNotify,
}) => {
  const { settings, whatsapp, incomes, expenses } = data;
  const waEvents = settings.waEvents;
  const t = TRANSLATIONS[settings.language];
  const isRtl = getLanguageDir(settings.language) === 'rtl';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [paymentTitleInput, setPaymentTitleInput] = useState(waEvents.paymentDueTitle);
  const [paymentAmountInput, setPaymentAmountInput] = useState(
    waEvents.paymentDueAmount > 0 ? String(waEvents.paymentDueAmount) : '',
  );
  const [paymentDateInput, setPaymentDateInput] = useState(waEvents.paymentDueDate);
  const [goalAmountInput, setGoalAmountInput] = useState(
    waEvents.financialGoalAmount > 0 ? String(waEvents.financialGoalAmount) : '',
  );

  useEffect(() => {
    setPaymentTitleInput(waEvents.paymentDueTitle);
  }, [waEvents.paymentDueTitle]);
  useEffect(() => {
    setPaymentAmountInput(waEvents.paymentDueAmount > 0 ? String(waEvents.paymentDueAmount) : '');
  }, [waEvents.paymentDueAmount]);
  useEffect(() => {
    setPaymentDateInput(waEvents.paymentDueDate);
  }, [waEvents.paymentDueDate]);
  useEffect(() => {
    setGoalAmountInput(waEvents.financialGoalAmount > 0 ? String(waEvents.financialGoalAmount) : '');
  }, [waEvents.financialGoalAmount]);

  const normalizedPhone = normalizeWaPhone(whatsapp.phoneNumber);
  const hasPhone = normalizedPhone.length >= 9;
  const today = getTodayISO();

  const summaryStats = useMemo(() => {
    const todayInc = sumIncome(incomes.filter((i) => i.date === today));
    const todayExp = sumExpenses(expenses.filter((e) => e.date === today));
    const weekInc = sumIncome(incomes.filter((i) => isInCurrentWeek(i.date, today)));
    const weekExp = sumExpenses(expenses.filter((e) => isInCurrentWeek(e.date, today)));
    return {
      todayInc,
      todayExp,
      todayNet: round2(todayInc - todayExp),
      weekInc,
      weekExp,
      weekNet: round2(weekInc - weekExp),
    };
  }, [incomes, expenses, today]);

  const handleToggleEvent = (eventId: WaEventId) => {
    onUpdateSettings((prev) => ({
      ...prev,
      waEvents: {
        ...prev.waEvents,
        [eventId]: !prev.waEvents[eventId],
      },
    }));
  };

  const handleTestWhatsApp = () => {
    if (!hasPhone) {
      onNotify('عافاك دخل رقم WhatsApp ديالك أولاً فـ الإعدادات (مثلاً 2126XXXXXXXX)');
      return;
    }
    const msg = buildWaEventMessage('test');
    const url = buildWaMeUrl(normalizedPhone, msg);
    openWaMeLink(url);
    onNotify('تم فتح رابط WhatsApp للتجربة');
  };

  const handleSendSummary = (period: 'daily' | 'weekly') => {
    if (!waEvents.dailyWeeklySummary) {
      onNotify('فعّل اختيار «ملخص يومي / أسبوعي» أولاً');
      return;
    }
    if (!hasPhone) {
      onNotify('عافاك دخل رقم WhatsApp ديالك أولاً فـ الإعدادات');
      return;
    }
    const isWeekly = period === 'weekly';
    const msg = buildWaEventMessage('dailyWeeklySummary', {
      summaryPeriod: period,
      summaryIncome: formatMoney(isWeekly ? summaryStats.weekInc : summaryStats.todayInc),
      summaryExpenses: formatMoney(isWeekly ? summaryStats.weekExp : summaryStats.todayExp),
      summaryNet: formatMoney(isWeekly ? summaryStats.weekNet : summaryStats.todayNet),
    });
    const url = buildWaMeUrl(normalizedPhone, msg);
    openWaMeLink(url);
    onNotify(isWeekly ? 'تم فتح ملخص السيمانة فـ WhatsApp' : 'تم فتح ملخص اليوم فـ WhatsApp');
  };

  const testUrl = hasPhone
    ? buildWaMeUrl(normalizedPhone, buildWaEventMessage('test'))
    : '';

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b gold-divider">
        <div>
          <p className="text-xs font-semibold text-[#9E7B3B] mb-1">
            تنبيهات فورية عبر رابط wa.me · بلا API وبلا تعقيد
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
            إعدادات التنبيهات
          </h1>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[42px] px-4 rounded-xl border border-[#C9A86A] bg-[#FFFDF9] text-[#0F3D2E] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#EFE2C6]/65 transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <BackIcon className="w-4 h-4" />
          <span>{t.back}</span>
        </button>
      </div>

      {/* WhatsApp Number Summary + Test Button */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
                رقم WhatsApp ديالي
              </h2>
              <p className="text-xs text-[#5C6B64] mt-0.5 tabular-nums" dir="ltr">
                {hasPhone ? normalizedPhone : 'مازال ما دخلتيش الرقم (2126XXXXXXXX)'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasPhone ? (
              <a
                href={testUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onNotify('تم فتح رابط WhatsApp للتجربة')}
                className="min-h-[42px] px-4 rounded-xl gold-button inline-flex items-center justify-center gap-2 text-xs sm:text-sm whitespace-nowrap"
              >
                <ExternalLink className="w-4 h-4" />
                <span>جرب في WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleTestWhatsApp}
                className="min-h-[42px] px-4 rounded-xl gold-button inline-flex items-center justify-center gap-2 text-xs sm:text-sm whitespace-nowrap"
              >
                <ExternalLink className="w-4 h-4" />
                <span>جرب في WhatsApp</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSettings}
              className="min-h-[42px] px-3.5 rounded-xl border border-[#C9A86A] bg-[#FFFDF9] text-[#0F3D2E] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap"
            >
              <Settings className="w-4 h-4" />
              <span>تغيير الرقم</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-[#5C6B64] bg-[#F9F4EB] border border-[#C9A86A]/45 rounded-xl px-3.5 py-2.5 leading-relaxed">
          ملي كيوقع أي حدث مفعّل هنا، التطبيق كيفتح WhatsApp أوتوماتيك بالرابط{' '}
          <span className="font-semibold text-[#0F3D2E]" dir="ltr">
            wa.me/{hasPhone ? normalizedPhone : '2126XXXXXXXX'}
          </span>{' '}
          وبالرسالة جاهزة — غير كتكليكي إرسال. وإلا كان الزر مطفي (OFF)، ما كيتفتحش WhatsApp نهائياً.
        </p>
      </section>

      {/* The 6 Event Toggles */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2">
          <BellRing className="w-5 h-5 text-[#9E7B3B]" />
          <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
            اختار الأحداث اللي بغيتي تنبهك فـ WhatsApp
          </h2>
        </div>

        <div className="space-y-3">
          {WA_EVENT_LIST.map((ev) => {
            const enabled = Boolean(waEvents[ev.id]);
            return (
              <div
                key={ev.id}
                className="gold-card rounded-2xl p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-[#0F3D2E]">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-[#5C6B64] mt-0.5 leading-relaxed">
                      {ev.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={ev.title}
                    onClick={() => handleToggleEvent(ev.id)}
                    className={`min-h-[38px] min-w-[74px] px-3.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      enabled
                        ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]'
                        : 'bg-[#F9F4EB] text-[#5C6B64] border border-[#C9A86A]/45'
                    }`}
                  >
                    {enabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* Extra inputs for paymentDue */}
                {ev.id === 'paymentDue' && enabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t gold-divider">
                    <label className="block">
                      <span className="block text-[11px] font-semibold text-[#0F3D2E] mb-1">
                        سمية الدفع
                      </span>
                      <input
                        type="text"
                        value={paymentTitleInput}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPaymentTitleInput(val);
                          onUpdateSettings((prev) => ({
                            ...prev,
                            waEvents: {
                              ...prev.waEvents,
                              paymentDueTitle: val,
                            },
                          }));
                        }}
                        placeholder="مثلاً: الكرا، الانترنت..."
                        className="w-full min-h-[40px] px-3 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/65 text-[#0F3D2E] text-xs font-medium focus:outline-none focus:border-[#0F3D2E]"
                      />
                    </label>
                    <label className="block">
                      <span className="block text-[11px] font-semibold text-[#0F3D2E] mb-1">
                        المبلغ (اختياري)
                      </span>
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        value={paymentAmountInput}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setPaymentAmountInput(raw);
                          const n = Number(raw);
                          onUpdateSettings((prev) => ({
                            ...prev,
                            waEvents: {
                              ...prev.waEvents,
                              paymentDueAmount: Number.isFinite(n) && n >= 0 ? n : 0,
                            },
                          }));
                        }}
                        placeholder="مثلاً: 1500"
                        className="w-full min-h-[40px] px-3 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/65 text-[#0F3D2E] text-xs font-bold tabular-nums focus:outline-none focus:border-[#0F3D2E]"
                      />
                    </label>
                    <label className="block">
                      <span className="block text-[11px] font-semibold text-[#0F3D2E] mb-1">
                        تاريخ الاستحقاق
                      </span>
                      <input
                        type="date"
                        value={paymentDateInput}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPaymentDateInput(val);
                          onUpdateSettings((prev) => ({
                            ...prev,
                            waEvents: {
                              ...prev.waEvents,
                              paymentDueDate: val,
                              lastPaymentAlertKey: undefined,
                            },
                          }));
                        }}
                        className="w-full min-h-[40px] px-3 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/65 text-[#0F3D2E] text-xs font-medium tabular-nums focus:outline-none focus:border-[#0F3D2E]"
                      />
                    </label>
                    {waEvents.paymentDueDate && (
                      <p className="sm:col-span-3 text-[11px] text-[#9E7B3B]">
                        سيتم التذكير تلقائياً قبل موعد {formatDateDisplay(waEvents.paymentDueDate)} بـ 3 أيام أو أقل.
                      </p>
                    )}
                  </div>
                )}

                {/* Extra input for financialGoal */}
                {ev.id === 'financialGoal' && enabled && (
                  <div className="pt-3 border-t gold-divider flex flex-col sm:flex-row sm:items-end gap-3">
                    <label className="block flex-1 max-w-xs">
                      <span className="block text-[11px] font-semibold text-[#0F3D2E] mb-1">
                        مبلغ الهدف المالي (درهم)
                      </span>
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        value={goalAmountInput}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setGoalAmountInput(raw);
                          const n = Number(raw);
                          onUpdateSettings((prev) => ({
                            ...prev,
                            waEvents: {
                              ...prev.waEvents,
                              financialGoalAmount: Number.isFinite(n) && n >= 0 ? n : 0,
                              lastGoalAlertAmount: undefined,
                            },
                          }));
                        }}
                        placeholder="مثلاً: 10000"
                        className="w-full min-h-[40px] px-3 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/65 text-[#0F3D2E] text-xs font-bold tabular-nums focus:outline-none focus:border-[#0F3D2E]"
                      />
                    </label>
                    <p className="text-[11px] text-[#5C6B64] pb-2">
                      ملي يوصل مجموع صافي أموالك أو مدخراتك لهاد الهدف، كيتفتح WhatsApp برسالة تهنئة.
                    </p>
                  </div>
                )}

                {/* Instant buttons for dailyWeeklySummary */}
                {ev.id === 'dailyWeeklySummary' && enabled && (
                  <div className="pt-3 border-t gold-divider flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSendSummary('daily')}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#17523E] transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#C9A86A]" />
                      <span>إرسال ملخص اليوم</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendSummary('weekly')}
                      className="min-h-[38px] px-3.5 rounded-xl border border-[#C9A86A] bg-[#FFFDF9] text-[#0F3D2E] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/65 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>إرسال ملخص الأسبوع</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
