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
import { AppData, WhatsAppAlertSettings } from '../types';
import { buildWhatsAppHref } from '../utils/finance';
import { buildLocalizedWaPreviews, getPageStrings } from '../utils/locales';
import { TRANSLATIONS } from '../utils/i18n';
import {
  buildWaEventMessage,
  buildWaMeUrl,
  normalizeWaPhone,
} from '../utils/waLinks';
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
  const language = data.settings.language;
  const p = getPageStrings(language);
  const s = p.waAlerts;
  const c = p.common;

  const [phoneInput, setPhoneInput] = useState(data.whatsapp.phoneNumber);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [swActive, setSwActive] = useState<boolean>(false);
  const [testFeedback, setTestFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const isOnline = useOnlineStatus();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setPhoneInput(data.whatsapp.phoneNumber);
  }, [data.whatsapp.phoneNumber]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => setSwActive(regs.length > 0))
      .catch(() => setSwActive(false));
  }, []);

  const handleRefreshOfflineCache = async () => {
    if (!('serviceWorker' in navigator)) {
      onNotify(c.swUnsupported);
      return;
    }
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update()));
      setSwActive(regs.length > 0);
      onNotify(regs.length > 0 ? c.cacheUpdated : c.cacheAuto);
    } catch {
      onNotify(c.cacheFailed);
    }
  };

  const previews = useMemo(
    () =>
      buildLocalizedWaPreviews(
        language,
        data.incomes,
        data.expenses,
        data.challenges,
        data.splitRatios,
      ),
    [language, data.incomes, data.expenses, data.challenges, data.splitRatios],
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

  const normalizedSavedPhone = normalizeWaPhone(data.whatsapp.phoneNumber);
  const normalizedDraftPhone = normalizeWaPhone(phoneInput || data.whatsapp.phoneNumber);
  const hasValidTestPhone = normalizedDraftPhone.length >= 9;
  const testWaHref = hasValidTestPhone
    ? buildWaMeUrl(normalizedDraftPhone, buildWaEventMessage('test', {}, language))
    : '';

  const handleSavePhone = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = phoneInput.trim();
    const normalized = trimmed ? normalizeWaPhone(trimmed) : '';
    const nextSettings: WhatsAppAlertSettings = {
      ...data.whatsapp,
      phoneNumber: normalized,
    };
    onUpdateWhatsApp(nextSettings);
    setPhoneInput(normalized);

    if (!normalized) {
      setTestFeedback(null);
      onNotify(s.phoneClearedMsg);
      return;
    }

    onNotify(`${s.phoneSavedMsg} (${normalized})`);
  };

  const handleToggle = (key: keyof WhatsAppAlertSettings) => {
    onUpdateWhatsApp({
      ...data.whatsapp,
      [key]: !data.whatsapp[key],
    });
  };

  const handleTestMissingPhone = () => {
    setTestFeedback({ ok: false, message: s.testMissingPhone });
    onNotify(s.testMissingPhone);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify(s.copyDone);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      onNotify(s.copyFail);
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
        onNotify(s.invalidBackupMsg);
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
          {s.eyebrow}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D2E] text-balance">
          {s.title}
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
              {s.phoneTitle}
            </h2>
            <p className="text-xs text-[#5C6B64] mt-0.5 leading-relaxed">
              {s.phoneDesc}
            </p>
          </div>
        </div>

        <form onSubmit={handleSavePhone} className="flex flex-col sm:flex-row gap-3">
          <input
            type="tel"
            dir="ltr"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="2126XXXXXXXX"
            className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] font-semibold text-sm text-right tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40"
          />
          <button
            type="submit"
            className="min-h-[46px] px-6 rounded-xl gold-button inline-flex items-center justify-center gap-2 text-sm whitespace-nowrap shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>{s.savePhoneBtn}</span>
          </button>
        </form>

        <div
          className={`rounded-xl p-4 border space-y-3 text-xs leading-relaxed ${
            normalizedSavedPhone.length >= 9
              ? 'bg-[#EAF4EF] border-[#7AB59C] text-[#0F3D2E]'
              : 'bg-[#EFE2C6]/45 border-[#C9A86A]/55 text-[#3B3325]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              {normalizedSavedPhone.length >= 9 ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#156E4B] shrink-0" />
                  <span>
                    {s.readyTitle} ({selectedPreviews.length} / {previews.length})
                  </span>
                </>
              ) : (
                <>
                  <MessageCircle className="w-4 h-4 text-[#9E7B3B] shrink-0" />
                  <span>
                    {s.savedTitle} ({selectedPreviews.length} / {previews.length})
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasValidTestPhone ? (
                <a
                  href={testWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setTestFeedback({ ok: true, message: s.testOkMsg });
                    onNotify(s.testOkMsg);
                  }}
                  className="min-h-[36px] px-3.5 rounded-lg border border-[#0F3D2E] bg-[#FFFDF9] text-[#0F3D2E] font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5 text-[#9E7B3B]" />
                  <span>{s.testBtn}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleTestMissingPhone}
                  className="min-h-[36px] px-3.5 rounded-lg border border-[#0F3D2E] bg-[#FFFDF9] text-[#0F3D2E] font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5 text-[#9E7B3B]" />
                  <span>{s.testBtn}</span>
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
                  <span>{s.openAllBtn}</span>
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
            {s.statusDescPre}{' '}
            <span className="font-semibold" dir="ltr">
              https://wa.me/{normalizedDraftPhone || '212XXXXXXXX'}
            </span>{' '}
            {s.statusDescPost}
          </p>
        </div>
      </section>

      {/* All 7 Alert Templates */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#0F3D2E]">
            {s.templatesTitle}
          </h2>
          <span className="text-xs font-semibold text-[#9E7B3B] tabular-nums">
            {s.selectedCount} {selectedPreviews.length} / {previews.length}
          </span>
        </div>

        <div className="space-y-4">
          {previews.map((item) => {
            const enabled = Boolean(data.whatsapp[item.key]);
            const waHref = buildWhatsAppHref(data.whatsapp.phoneNumber, item.message);
            return (
              <div key={item.id} className="gold-card rounded-2xl p-5 space-y-3">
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
                    {enabled ? s.enabled : s.disabled}
                  </button>
                </div>

                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#132A22] bg-[#F9F4EB] border border-[#C9A86A]/35 rounded-xl p-3.5">
                  {item.message}
                </pre>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-4 rounded-xl gold-button inline-flex items-center gap-1.5 text-xs whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{s.sendWaBtn}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.message)}
                    className="min-h-[40px] px-4 rounded-xl border border-[#C9A86A]/70 text-[#0F3D2E] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/60 transition-colors whitespace-nowrap"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#156E4B]" />
                        <span>{s.copiedBtn}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{s.copyBtn}</span>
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
            {s.backupTitle}
          </h2>
          <p className="text-xs text-[#5C6B64] mt-0.5 leading-relaxed">
            {s.backupDesc}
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
              {isOnline ? c.onlineStatus : c.offlineStatus} ·{' '}
              {swActive ? c.swActive : c.swPreparing}
            </span>
          </div>
          <button
            type="button"
            onClick={handleRefreshOfflineCache}
            className="min-h-[34px] px-3 rounded-lg border border-[#C9A86A]/70 text-[#0F3D2E] font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFE2C6]/60 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{c.refreshCache}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PWAInstallButton variant="card" language={language} />

          <button
            type="button"
            onClick={() => {
              exportBackupJson(data);
              onNotify(TRANSLATIONS[language].settings.backupSavedMsg);
            }}
            className="min-h-[42px] px-4 rounded-xl bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A] text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#C9A86A]" />
            <span>{s.downloadBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[42px] px-4 rounded-xl border border-[#C9A86A] text-[#0F3D2E] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#EFE2C6]/60 transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>{s.restoreBtn}</span>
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
            {s.sampleBtn}
          </button>
        </div>

        <div className="pt-4 border-t gold-divider flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#5C6B64]">{s.resetDesc}</span>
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
                {s.resetConfirmBtn}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[36px] px-3.5 rounded-lg border border-[#C9A86A] text-[#0F3D2E]"
              >
                {c.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[38px] px-3.5 rounded-xl border border-[#B42318]/45 text-[#B42318] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#FDF4F2] transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>{s.resetAllBtn}</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
