import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  RefreshCw,
  Save,
  Send,
  Trash2,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  AppData,
  WhatsAppAlertSettings,
} from '../types';
import {
  buildAllWhatsAppPreviews,
  buildWhatsAppHref,
} from '../utils/finance';
import {
  WhatsAppAlertId,
  WhatsAppServerStatus,
  fetchWhatsAppStatus,
  sendWhatsAppAlertNow,
  syncWhatsAppSchedule,
} from '../utils/whatsappApi';
import { exportBackupJson, parseBackupJson } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface WhatsAppAlertsPageProps {
  data: AppData;
  onUpdateWhatsApp: (settings: WhatsAppAlertSettings) => void;
  onImportData: (imported: AppData) => void;
  onLoadSampleData: () => void;
  onResetAllData: () => void;
  onNotify: (msg: string) => void;
}

export const WhatsAppAlertsPage: React.FC<WhatsAppAlertsPageProps> = ({
  data,
  onUpdateWhatsApp,
  onImportData,
  onLoadSampleData,
  onResetAllData,
  onNotify,
}) => {
  const [phoneInput, setPhoneInput] = useState(data.whatsapp.phoneNumber);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [swActive, setSwActive] = useState<boolean>(false);
  const [serverStatus, setServerStatus] = useState<WhatsAppServerStatus | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [testFeedback, setTestFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const isOnline = useOnlineStatus();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => setSwActive(regs.length > 0))
      .catch(() => setSwActive(false));
  }, []);

  useEffect(() => {
    if (!isOnline) return;
    let active = true;
    void fetchWhatsAppStatus().then((status) => {
      if (active && status) {
        setServerStatus(status);
      }
    });
    return () => {
      active = false;
    };
  }, [isOnline]);

  const handleRefreshOfflineCache = async () => {
    if (!('serviceWorker' in navigator)) {
      onNotify('هاد المتصفح ما كيدعمش Service Worker');
      return;
    }
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update()));
      setSwActive(regs.length > 0);
      onNotify(
        regs.length > 0
          ? 'تم تحديث الكاش للعمل بدون انترنت'
          : 'سيتم تفعيل الوضع بدون انترنت تلقائياً',
      );
    } catch {
      onNotify('تعذر تحديث الكاش دابا');
    }
  };

  const previews = useMemo(
    () =>
      buildAllWhatsAppPreviews(
        data.incomes,
        data.expenses,
        data.challenges,
        data.splitRatios,
      ),
    [data.incomes, data.expenses, data.challenges, data.splitRatios],
  );

  const selectedPreviews = useMemo(
    () => previews.filter((item) => Boolean(data.whatsapp[item.key])),
    [previews, data.whatsapp],
  );

  const combinedDigest = useMemo(() => {
    if (selectedPreviews.length === 0) return '';
    return selectedPreviews
      .map((item) => `${item.title}\n${item.message}`)
      .join('\n\n────────\n\n');
  }, [selectedPreviews]);

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = phoneInput.trim();
    const nextSettings: WhatsAppAlertSettings = {
      ...data.whatsapp,
      phoneNumber: trimmed,
    };
    onUpdateWhatsApp(nextSettings);

    if (!trimmed) {
      onNotify('تم مسح رقم WhatsApp');
      return;
    }

    if (isOnline) {
      const synced = await syncWhatsAppSchedule({
        phoneNumber: trimmed,
        settings: nextSettings,
        previews,
      });
      if (synced) {
        setServerStatus(synced);
        onNotify(
          synced.configured
            ? `تم حفظ الرقم وجدولة ${synced.enabledCount} تنبيهات للإرسال الأوتوماتيكي`
            : `تم حفظ الرقم والاختيارات (${synced.enabledCount} تنبيهات مفعّلة)`,
        );
        return;
      }
    }

    onNotify('تم حفظ رقم WhatsApp ديالك بنجاح');
  };

  const handleToggle = (key: keyof WhatsAppAlertSettings) => {
    const nextSettings: WhatsAppAlertSettings = {
      ...data.whatsapp,
      [key]: !data.whatsapp[key],
    };
    onUpdateWhatsApp(nextSettings);
  };

  const handleDirectSend = async (
    id: WhatsAppAlertId | 'test' | 'digest',
    message: string,
  ) => {
    const targetPhone = phoneInput.trim() || data.whatsapp.phoneNumber.trim();
    if (!targetPhone) {
      const msg = 'عافاك دخل وحفظ رقم WhatsApp ديالك أولاً';
      if (id === 'test') setTestFeedback({ok: false, message: msg});
      onNotify(msg);
      return;
    }
    if (!message.trim()) {
      onNotify('اختار على الأقل تنبيه واحد مفعّل');
      return;
    }
    setSendingId(id);
    if (id === 'test') setTestFeedback(null);
    const result = await sendWhatsAppAlertNow({
      phoneNumber: targetPhone,
      message,
      alertId: id === 'digest' ? 'daily' : id,
    });
    setSendingId(null);

    if (result.ok) {
      const okMsg = 'تم إرسال الرسالة لرقم WhatsApp ديالك بنجاح ✅';
      if (id === 'test') setTestFeedback({ok: true, message: okMsg});
      onNotify(okMsg);
    } else {
      const errMsg = result.error || 'تعذر الإرسال التلقائي دابا';
      if (id === 'test') setTestFeedback({ok: false, message: errMsg});
      onNotify(errMsg);
    }
  };

  const handleTestWhatsApp = () => {
    void handleDirectSend(
      'test',
      'تجربة من تطبيق برنامجي المالي: التنبيهات الأوتوماتيكية خدامة ومربوطة بنجاح ✅',
    );
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify('تم نسخ الرسالة');
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      onNotify('ما قدرناش ننسخ الرسالة تلقائياً');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseBackupJson(content);
      if (!parsed) {
        onNotify('الملف ما صحيحش، اختار نسخة احتياطية صالحة');
        return;
      }
      onImportData(parsed);
      setPhoneInput(parsed.whatsapp.phoneNumber);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-4 border-b gold-divider">
        <p className="text-xs font-semibold text-[#9E7B3B] mb-1">
          التنبيهات · WhatsApp
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D2E] text-balance">
          تنبيهات WhatsApp والنسخ الاحتياطي
        </h1>
      </div>

      {/* WhatsApp Number Setup */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
              رقم WhatsApp ديالك
            </h2>
            <p className="text-xs text-[#5C6B64] mt-0.5 leading-relaxed">
              كتدخلو مرة وحدة هنا باش توجد ليك كل الرسائل وتصيفطها مباشرة لراسك بضغطة وحدة.
            </p>
          </div>
        </div>

        <form onSubmit={handleSavePhone} className="flex flex-col sm:flex-row gap-3">
          <input
            type="tel"
            dir="ltr"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="06 12 34 56 78  أو  +212612345678"
            className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-semibold text-sm text-right tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
          />
          <button
            type="submit"
            className="min-h-[46px] px-6 rounded-xl gold-button inline-flex items-center justify-center gap-2 text-sm whitespace-nowrap shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>حفظ الرقم</span>
          </button>
        </form>

        {/* Live Automated Delivery Status */}
        <div
          className={`rounded-xl p-4 border space-y-3 text-xs leading-relaxed ${
            serverStatus?.configured
              ? 'bg-[#EAF4EF] border-[#7AB59C] text-[#0F3D2E]'
              : 'bg-[#EFE2C6]/45 border-[#C9A86A]/55 text-[#3B3325]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              {serverStatus?.configured ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#156E4B] shrink-0" />
                  <span>
                    الإرسال الأوتوماتيكي مفعّل ({serverStatus.provider === 'meta' ? 'Meta Cloud API' : 'Twilio'})
                  </span>
                </>
              ) : (
                <>
                  <MessageCircle className="w-4 h-4 text-[#9E7B3B] shrink-0" />
                  <span>
                    الاختيارات مجدولة ({selectedPreviews.length} من 7 تنبيهات مفعّلة مع 21:00)
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={sendingId !== null}
                onClick={handleTestWhatsApp}
                className="min-h-[36px] px-3.5 rounded-lg border border-[#0F3D2E] bg-[#FFFDF9] text-[#0F3D2E] font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/65 transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5 text-[#9E7B3B]" />
                <span>
                  {sendingId === 'test' ? 'جاري الاختبار...' : 'اختبار WhatsApp'}
                </span>
              </button>

              {selectedPreviews.length > 0 && serverStatus?.configured && (
                <button
                  type="button"
                  disabled={sendingId !== null}
                  onClick={() => void handleDirectSend('digest', combinedDigest)}
                  className="min-h-[36px] px-3.5 rounded-lg bg-[#0F3D2E] text-[#F9F4EB] font-semibold inline-flex items-center gap-1.5 hover:bg-[#17523E] transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5 text-[#C9A86A]" />
                  <span>
                    {sendingId === 'digest'
                      ? 'جاري الإرسال...'
                      : 'إرسال المختارة دابا'}
                  </span>
                </button>
              )}

              {selectedPreviews.length > 0 && (
                <a
                  href={buildWhatsAppHref(data.whatsapp.phoneNumber, combinedDigest)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[36px] px-3.5 rounded-lg border border-[#C9A86A] bg-[#FFFDF9] text-[#0F3D2E] font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>فتح الكل فـ WhatsApp</span>
                </a>
              )}
            </div>
          </div>

          {testFeedback && (
            <div
              role="status"
              className={`rounded-lg px-3 py-2.5 border text-xs font-semibold ${
                testFeedback.ok
                  ? 'bg-[#D6EFE2] border-[#156E4B]/40 text-[#0F3D2E]'
                  : 'bg-[#FDF4F2] border-[#B42318]/35 text-[#B42318]'
              }`}
            >
              {testFeedback.message}
            </div>
          )}

          <p>
            {serverStatus?.configured
              ? `التنبيهات اللي مفعّلها دابا (${selectedPreviews.length}) كتتوصل أوتوماتيك لرقمك مع الساعة 21:00 بتوقيت جهازك. وتقدر تجرب الإرسال الفوري دابا.${
                  serverStatus.templateConfigured
                    ? ' (Template معتمد مفعّل للرسائل خارج نافذة 24 ساعة).'
                    : ''
                }`
              : 'أي رقم واتساب كيتسجّل هنا كيتجدول أوتوماتيك فـ السيرفر. باش تبدا الرسائل توصل أوتوماتيك فـ الخلفية، زيد مفاتيح Meta (WHATSAPP_ACCESS_TOKEN و WHATSAPP_PHONE_NUMBER_ID) أو Twilio فـ إعدادات Secrets ديال المنصة ثم عاود شغّل السيرفر، وجرّب بزر «اختبار WhatsApp».'}
          </p>
        </div>
      </section>

      {/* All 7 Alert Templates */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
            الرسائل والتنبيهات الـ 7 (بالأرقام الحقيقية ديالك)
          </h2>
          <span className="text-xs font-semibold text-[#9E7B3B] tabular-nums">
            المختارة: {selectedPreviews.length} / {previews.length}
          </span>
        </div>

        <div className="space-y-4">
          {previews.map((item) => {
            const enabled = Boolean(data.whatsapp[item.key]);
            const waHref = buildWhatsAppHref(data.whatsapp.phoneNumber, item.message);
            return (
              <div
                key={item.id}
                className="gold-card rounded-2xl p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b gold-divider">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0F3D2E]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#9E7B3B] mt-0.5">{item.schedule}</p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => handleToggle(item.key)}
                    className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto ${
                      enabled
                        ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]'
                        : 'bg-[#F9F4EB] text-[#5C6B64] border border-[#C9A86A]/45'
                    }`}
                  >
                    {enabled ? 'مفعّل' : 'متوقف'}
                  </button>
                </div>

                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#132A22] bg-[#F9F4EB] border border-[#C9A86A]/35 rounded-xl p-3.5">
                  {item.message}
                </pre>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {serverStatus?.configured && (
                    <button
                      type="button"
                      disabled={sendingId !== null}
                      onClick={() => void handleDirectSend(item.id, item.message)}
                      className="min-h-[40px] px-4 rounded-xl bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A] inline-flex items-center gap-1.5 text-xs font-semibold hover:bg-[#17523E] transition-colors disabled:opacity-60 whitespace-nowrap"
                    >
                      <Send className="w-3.5 h-3.5 text-[#C9A86A]" />
                      <span>
                        {sendingId === item.id ? 'جاري الإرسال...' : 'إرسال أوتوماتيك'}
                      </span>
                    </button>
                  )}
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-4 rounded-xl gold-button inline-flex items-center gap-1.5 text-xs whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>إرسال لواتساب</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.message)}
                    className="min-h-[40px] px-4 rounded-xl border border-[#C9A86A]/70 text-[#0F3D2E] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/60 transition-colors whitespace-nowrap"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#156E4B]" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ الرسالة</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Data Persistence & Backup Management */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
            حفظ البيانات والنسخة الاحتياطية
          </h2>
          <p className="text-xs text-[#5C6B64] mt-0.5 leading-relaxed">
            جميع البيانات محفوظة أوتوماتيك فـ هاد المتصفح. تقدر تاخد نسخة احتياطية JSON وتسترجعها فـ أي وقت.
          </p>
        </div>

        <div className="rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/45 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#0F3D2E] font-semibold">
            {isOnline ? (
              <Wifi className="w-4 h-4 text-[#156E4B] shrink-0" />
            ) : (
              <WifiOff className="w-4 h-4 text-[#9E7B3B] shrink-0" />
            )}
            <span>
              {isOnline ? 'متصل بالانترنت' : 'وضع بدون انترنت (Offline)'} ·{' '}
              {swActive
                ? 'التطبيق مخزن للعمل بدون انترنت'
                : 'جاري تجهيز التخزين للعمل بدون انترنت'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleRefreshOfflineCache}
            className="min-h-[34px] px-3 rounded-lg border border-[#C9A86A]/70 text-[#0F3D2E] font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/60 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>تحديث الكاش</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PWAInstallButton variant="card" />

          <button
            type="button"
            onClick={() => {
              exportBackupJson(data);
              onNotify('تم تحميل النسخة الاحتياطية');
            }}
            className="min-h-[42px] px-4 rounded-xl bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A] text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#C9A86A]" />
            <span>تحميل نسخة احتياطية</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[42px] px-4 rounded-xl border border-[#C9A86A] text-[#0F3D2E] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#EFE2C6]/60 transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>استرجاع نسخة</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={onLoadSampleData}
            className="min-h-[42px] px-4 rounded-xl border border-[#C9A86A]/60 text-[#0F3D2E] text-xs font-semibold hover:bg-[#EFE2C6]/60 transition-colors whitespace-nowrap"
          >
            تحميل أمثلة جاهزة
          </button>
        </div>

        <div className="pt-4 border-t gold-divider flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#5C6B64]">
            مسح جميع البيانات المسجلة نهائياً من هاد الجهاز
          </span>
          {confirmReset ? (
            <div className="flex items-center gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setPhoneInput('');
                  setConfirmReset(false);
                }}
                className="min-h-[36px] px-3.5 rounded-lg bg-[#B42318] text-white"
              >
                تأكيد المسح الكامل
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[36px] px-3.5 rounded-lg border border-[#C9A86A] text-[#0F3D2E]"
              >
                إلغاء
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[38px] px-3.5 rounded-xl border border-[#B42318]/45 text-[#B42318] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#FDF4F2] transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>مسح الكل</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
