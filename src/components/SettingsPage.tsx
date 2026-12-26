import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BellRing,
  Clock,
  Copy,
  Download,
  Eye,
  EyeOff,
  Fingerprint,
  Globe,
  Info,
  Lock,
  Moon,
  Phone,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { AppData, AppSettings, CurrencyCode, PageId } from '../types';
import {
  APP_VERSION,
  TRANSLATIONS,
  getLanguageDir,
} from '../utils/i18n';
import { LanguageMenuButton } from './LanguageMenuButton';
import {
  PUSH_STRINGS,
  getNotificationPermission,
  requestNotificationPermission,
  sanitizePhoneDigits,
  showNativeNotification,
} from '../utils/pushNotifications';
import {
  type FcmDiagnosticStatus,
  getFcmDiagnosticStatus,
  getSavedFcmToken,
  registerFcmToken,
} from '../utils/fcm';
import {
  enrollBiometric,
  generateSalt,
  hashPin,
  isBiometricSupported,
} from '../utils/security';
import { resolveIsDarkTheme } from '../utils/theme';
import { exportBackupJson, parseBackupJson } from '../utils/storage';

interface SettingsPageProps {
  data: AppData;
  onUpdateSettings: (updater: (prev: AppSettings) => AppSettings) => void;
  onImportData: (imported: AppData) => void;
  onResetAllData: () => void;
  onBack: () => void;
  onNavigate?: (page: PageId) => void;
  onLockNow: () => void;
  onPinChanged?: () => void;
  onNotify: (msg: string) => void;
}

function formatDateTime(iso: string, lang: string): string {
  try {
    const locale =
      lang === 'ar-ma' || lang === 'ar'
        ? 'ar-MA'
        : lang === 'fr'
        ? 'fr-FR'
        : lang === 'es'
        ? 'es-ES'
        : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  data,
  onUpdateSettings,
  onImportData,
  onResetAllData,
  onBack,
  onNavigate,
  onLockNow,
  onPinChanged,
  onNotify,
}) => {
  const { settings } = data;
  const [recoveryPhoneInput, setRecoveryPhoneInput] = useState(
    settings.security.recoveryPhone || '',
  );
  const [thresholdInput, setThresholdInput] = useState(
    String(settings.notifications.largeExpenseThreshold ?? 500),
  );
  const t = TRANSLATIONS[settings.language];
  const s = t.settings;
  const push = PUSH_STRINGS[settings.language] ?? PUSH_STRINGS['ar-ma'];
  const isRtl = getLanguageDir(settings.language) === 'rtl';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    getNotificationPermission(),
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [showPinForm, setShowPinForm] = useState(false);
  const [pinStep1, setPinStep1] = useState('');
  const [pinStep2, setPinStep2] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [fcmStatus, setFcmStatus] = useState<FcmDiagnosticStatus | null>(null);
  const [fcmError, setFcmError] = useState<string | null>(null);
  const [fcmChecking, setFcmChecking] = useState(false);

  const refreshFcmDiagnostics = async () => {
    const status = await getFcmDiagnosticStatus();
    setFcmStatus(status);
    setNotifPermission(status.permission);
  };

  useEffect(() => {
    void isBiometricSupported().then(setBiometricAvailable);
    void refreshFcmDiagnostics();
  }, []);

  useEffect(() => {
    setRecoveryPhoneInput(settings.security.recoveryPhone || '');
  }, [settings.security.recoveryPhone]);

  useEffect(() => {
    setThresholdInput(String(settings.notifications.largeExpenseThreshold ?? 500));
  }, [settings.notifications.largeExpenseThreshold]);

  const handleToggleNotificationsMaster = async () => {
    const nextEnabled = !settings.notifications.enabled;
    if (nextEnabled) {
      const perm = await requestNotificationPermission();
      setNotifPermission(perm);
      onUpdateSettings((prev) => ({
        ...prev,
        notifications: {
          ...prev.notifications,
          enabled: perm === 'granted',
          permissionPrompted: true,
        },
      }));
      if (perm === 'granted') {
        const res = await registerFcmToken();
        setFcmError(res.token ? null : res.errorMessage ?? null);
        await refreshFcmDiagnostics();
        onNotify(push.promptGrantedToast);
      } else if (perm === 'denied') {
        await refreshFcmDiagnostics();
        onNotify(push.promptBlockedToast);
      } else {
        await refreshFcmDiagnostics();
        onNotify(push.promptUnsupportedToast);
      }
      return;
    }
    onUpdateSettings((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, enabled: false, permissionPrompted: true },
    }));
  };

  const handleRefreshFcm = async () => {
    setFcmChecking(true);
    setFcmError(null);
    try {
      let perm = getNotificationPermission();
      if (perm === 'default') {
        perm = await requestNotificationPermission();
        setNotifPermission(perm);
      }
      if (perm === 'granted') {
        onUpdateSettings((prev) => ({
          ...prev,
          notifications: { ...prev.notifications, enabled: true, permissionPrompted: true },
        }));
        const res = await registerFcmToken();
        await refreshFcmDiagnostics();
        if (res.token) {
          onNotify(push.fcmRefreshedToast);
        } else {
          setFcmError(res.errorMessage ?? null);
          onNotify(
            res.reason === 'sw-missing'
              ? push.tokenSwMissingToast
              : push.tokenErrorToast,
          );
        }
      } else if (perm === 'denied') {
        await refreshFcmDiagnostics();
        onNotify(push.promptBlockedToast);
      } else {
        await refreshFcmDiagnostics();
        onNotify(push.promptUnsupportedToast);
      }
    } finally {
      setFcmChecking(false);
    }
  };

  const handleTestNotification = async () => {
    let perm = getNotificationPermission();
    if (perm === 'default') {
      perm = await requestNotificationPermission();
      setNotifPermission(perm);
    }
    if (perm === 'denied') {
      await refreshFcmDiagnostics();
      onNotify(push.promptBlockedToast);
      return;
    }
    if (perm === 'granted') {
      onUpdateSettings((prev) => ({
        ...prev,
        notifications: { ...prev.notifications, enabled: true, permissionPrompted: true },
      }));
      const res = await registerFcmToken();
      setFcmError(res.token ? null : res.errorMessage ?? null);
      await refreshFcmDiagnostics();
      const ok = await showNativeNotification({
        title: push.testTitle,
        body: push.testBody,
        page: 'expenses',
        tag: `test-${Date.now()}`,
        onFallbackNavigate: onNavigate,
      });
      onNotify(ok ? push.testSentToast : push.testBody);
      return;
    }
    await refreshFcmDiagnostics();
    onNotify(push.promptUnsupportedToast);
  };

  const handleCopyFcmToken = async () => {
    let perm = getNotificationPermission();
    if (perm === 'default') {
      perm = await requestNotificationPermission();
      setNotifPermission(perm);
    }
    if (perm === 'denied') {
      await refreshFcmDiagnostics();
      onNotify(push.promptBlockedToast);
      return;
    }
    if (perm !== 'granted') {
      await refreshFcmDiagnostics();
      onNotify(push.promptUnsupportedToast);
      return;
    }
    onUpdateSettings((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, enabled: true, permissionPrompted: true },
    }));
    const res = await registerFcmToken();
    await refreshFcmDiagnostics();
    const token = res.token ?? getSavedFcmToken();
    if (!token) {
      setFcmError(res.errorMessage ?? null);
      if (res.reason === 'sw-missing') {
        onNotify(push.tokenSwMissingToast);
      } else {
        onNotify(
          res.errorMessage
            ? `${push.tokenErrorToast} (${res.errorMessage})`
            : push.tokenErrorToast,
        );
      }
      return;
    }
    setFcmError(null);
    try {
      await navigator.clipboard.writeText(token);
      onNotify(push.tokenCopiedToast);
    } catch {
      onNotify(token);
    }
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pinStep1)) {
      setPinError(s.pinInvalid);
      return;
    }
    if (pinStep1 !== pinStep2) {
      setPinError(s.pinMismatch);
      return;
    }
    const salt = generateSalt();
    const hashed = await hashPin(pinStep1, salt);
    onUpdateSettings((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        pinEnabled: true,
        pinSalt: salt,
        pinHash: hashed,
      },
    }));
    setPinStep1('');
    setPinStep2('');
    setPinError(null);
    setShowPinForm(false);
    if (onPinChanged) {
      onPinChanged();
    } else {
      onNotify(s.pinSaved);
    }
  };

  const handleDisablePin = () => {
    onUpdateSettings((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        pinEnabled: false,
        pinHash: undefined,
        pinSalt: undefined,
        biometricEnabled: false,
        biometricCredentialId: undefined,
      },
    }));
    setShowPinForm(false);
    onNotify(s.pinDisabledMsg);
  };

  const handleToggleBiometric = async () => {
    if (settings.security.biometricEnabled) {
      onUpdateSettings((prev) => ({
        ...prev,
        security: {
          ...prev.security,
          biometricEnabled: false,
          biometricCredentialId: undefined,
        },
      }));
      onNotify(s.biometricDisabledMsg);
      return;
    }
    if (!settings.security.pinEnabled) {
      onNotify(s.biometricEnableFirstPin);
      return;
    }
    if (!biometricAvailable) {
      onNotify(s.biometricUnsupported);
      return;
    }
    try {
      const credentialId = await enrollBiometric(t.appName);
      onUpdateSettings((prev) => ({
        ...prev,
        security: {
          ...prev.security,
          biometricEnabled: true,
          biometricCredentialId: credentialId,
        },
      }));
      onNotify(s.biometricEnabledMsg);
    } catch {
      onNotify(s.biometricFailedMsg);
    }
  };

  const handleDownloadBackup = () => {
    const now = new Date().toISOString();
    const updatedData: AppData = {
      ...data,
      settings: {
        ...data.settings,
        backup: {
          ...data.settings.backup,
          lastBackupAt: now,
        },
      },
    };
    exportBackupJson(updatedData);
    onUpdateSettings((prev) => ({
      ...prev,
      backup: {
        ...prev.backup,
        lastBackupAt: now,
      },
    }));
    onNotify(s.backupSavedMsg);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseBackupJson(content);
      if (!parsed) {
        onNotify(s.backupRestoreError);
        return;
      }
      onImportData(parsed);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const renderSwitch = (
    checked: boolean,
    onClick: () => void,
    label: string,
  ) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onClick}
      className={`min-h-[36px] min-w-[68px] px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
        checked
          ? 'bg-[#0F3D2E] text-[#F9F4EB] border border-[#C9A86A]'
          : 'bg-[#F9F4EB] text-[#5C6B64] border border-[#C9A86A]/45'
      }`}
    >
      {checked ? t.on : t.off}
    </button>
  );

  return (
    <div className="space-y-7">
      {/* Header with Back Button */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b gold-divider">
        <div>
          <p className="text-xs font-semibold text-[#9E7B3B] mb-1">{s.eyebrow}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
            {s.title}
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

      {/* 1. Language (Top of Settings) */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
              {s.languageTitle}
            </h2>
            <p className="text-xs text-[#5C6B64] mt-0.5">{s.languageSubtitle}</p>
          </div>
        </div>

        <LanguageMenuButton
          language={settings.language}
          onChangeLanguage={(lang) =>
            onUpdateSettings((prev) => ({ ...prev, language: lang }))
          }
          variant="settings"
          ariaLabel={s.languageTitle}
        />
      </section>

      {/* 2. Notifications (6 independent Firebase Push toggles) */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 pb-3 border-b gold-divider">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
                {s.notificationsTitle}
              </h2>
              <p className="text-xs text-[#5C6B64] mt-0.5">
                {push.notificationsSubtitleSimple}
              </p>
            </div>
          </div>
          {renderSwitch(
            settings.notifications.enabled,
            () => void handleToggleNotificationsMaster(),
            s.notificationsMaster,
          )}
        </div>

        {notifPermission === 'denied' && (
          <p className="text-xs font-semibold text-[#B42318] bg-[#FDF4F2] border border-[#B42318]/30 rounded-xl px-3.5 py-2.5">
            {push.blockedNote}
          </p>
        )}

        <div className={`space-y-5 ${settings.notifications.enabled ? '' : 'opacity-55'}`}>
          {/* Group 1: Expenses & Income */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-[#9E7B3B] uppercase tracking-wide">
              {push.groupTransactions}
            </p>
            <div className="divide-y gold-divider">
              {(
                [
                  { key: 'onNewExpense', label: push.newExpenseToggleLabel },
                  { key: 'onNewIncome', label: push.newIncomeToggleLabel },
                  { key: 'onDeleteEntry', label: push.deleteEntryToggleLabel },
                  { key: 'onEditEntry', label: push.editEntryToggleLabel },
                ] as const
              ).map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-sm font-medium text-[#0F3D2E]">{item.label}</span>
                  {renderSwitch(
                    settings.notifications[item.key],
                    () =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        notifications: {
                          ...prev.notifications,
                          [item.key]: !prev.notifications[item.key],
                        },
                      })),
                    item.label,
                  )}
                </div>
              ))}

              {/* Large Expense + threshold */}
              <div className="py-2.5 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#0F3D2E]">
                    {push.largeExpenseToggleLabel}
                  </span>
                  {renderSwitch(
                    settings.notifications.onLargeExpense,
                    () =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        notifications: {
                          ...prev.notifications,
                          onLargeExpense: !prev.notifications.onLargeExpense,
                        },
                      })),
                    push.largeExpenseToggleLabel,
                  )}
                </div>
                {settings.notifications.onLargeExpense && (
                  <label className="flex items-center justify-between gap-3 ps-2">
                    <span className="text-xs font-medium text-[#5C6B64]">
                      {push.largeExpenseThresholdLabel}
                    </span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="1"
                      value={thresholdInput}
                      onChange={(e) => {
                        setThresholdInput(e.target.value);
                        const val = Number(e.target.value);
                        if (Number.isFinite(val) && val > 0) {
                          onUpdateSettings((prev) => ({
                            ...prev,
                            notifications: {
                              ...prev.notifications,
                              largeExpenseThreshold: val,
                            },
                          }));
                        }
                      }}
                      className="w-28 min-h-[36px] px-2.5 rounded-lg bg-[#F9F4EB] border border-[#C9A86A]/65 text-[#0F3D2E] font-semibold text-xs tabular-nums text-center"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Group 2: Budget & Savings Goals */}
          <div className="space-y-2.5 pt-2 border-t gold-divider">
            <p className="text-[11px] font-bold text-[#9E7B3B] uppercase tracking-wide">
              {push.groupBudgetGoals}
            </p>
            <div className="divide-y gold-divider">
              {(
                [
                  { key: 'onBudgetNear', label: push.budgetNearToggleLabel },
                  { key: 'onBudgetExceeded', label: push.budgetExceededToggleLabel },
                  { key: 'onGoalReached', label: push.goalReachedToggleLabel },
                  { key: 'onGoalNear', label: push.goalNearToggleLabel },
                ] as const
              ).map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-sm font-medium text-[#0F3D2E]">{item.label}</span>
                  {renderSwitch(
                    settings.notifications[item.key],
                    () =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        notifications: {
                          ...prev.notifications,
                          [item.key]: !prev.notifications[item.key],
                        },
                      })),
                    item.label,
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Group 3: Debts */}
          <div className="space-y-2.5 pt-2 border-t gold-divider">
            <p className="text-[11px] font-bold text-[#9E7B3B] uppercase tracking-wide">
              {push.groupDebts}
            </p>
            <div className="divide-y gold-divider">
              {(
                [
                  { key: 'onDebtAdded', label: push.debtAddedToggleLabel },
                  { key: 'onDebtPaid', label: push.debtPaidToggleLabel },
                  { key: 'onDebtReminder', label: push.debtReminderToggleLabel },
                ] as const
              ).map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-sm font-medium text-[#0F3D2E]">{item.label}</span>
                  {renderSwitch(
                    settings.notifications[item.key],
                    () =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        notifications: {
                          ...prev.notifications,
                          [item.key]: !prev.notifications[item.key],
                        },
                      })),
                    item.label,
                  )}
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#5C6B64] leading-relaxed">
              {push.debtsPendingNote}
            </p>
          </div>

          {/* Group 4: Reminders & Summaries */}
          <div className="space-y-2.5 pt-2 border-t gold-divider">
            <p className="text-[11px] font-bold text-[#9E7B3B] uppercase tracking-wide">
              {push.groupSchedules}
            </p>
            <div className="divide-y gold-divider">
              <div className="py-2.5 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#0F3D2E]">
                    {push.dailyReminderToggleLabel}
                  </span>
                  {renderSwitch(
                    settings.notifications.onDailyReminder,
                    () =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        notifications: {
                          ...prev.notifications,
                          onDailyReminder: !prev.notifications.onDailyReminder,
                        },
                      })),
                    push.dailyReminderToggleLabel,
                  )}
                </div>
                {settings.notifications.onDailyReminder && (
                  <div className="flex items-center justify-between gap-3 ps-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6B64]">
                      <Clock className="w-3.5 h-3.5 text-[#9E7B3B]" />
                      <span>{push.dailyReminderTimeLabel}</span>
                    </span>
                    <input
                      type="time"
                      value={settings.notifications.dailyReminderTime}
                      onChange={(e) =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          notifications: {
                            ...prev.notifications,
                            dailyReminderTime: e.target.value || '21:00',
                          },
                        }))
                      }
                      className="min-h-[36px] px-2.5 rounded-lg bg-[#F9F4EB] border border-[#C9A86A]/65 text-[#0F3D2E] font-semibold text-xs tabular-nums"
                    />
                  </div>
                )}
              </div>

              {(
                [
                  { key: 'onWeeklySummary', label: push.weeklySummaryToggleLabel },
                  { key: 'onMonthlySummary', label: push.monthlySummaryToggleLabel },
                ] as const
              ).map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-sm font-medium text-[#0F3D2E]">{item.label}</span>
                  {renderSwitch(
                    settings.notifications[item.key],
                    () =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        notifications: {
                          ...prev.notifications,
                          [item.key]: !prev.notifications[item.key],
                        },
                      })),
                    item.label,
                  )}
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#5C6B64] leading-relaxed">
              {push.scheduledNote}
            </p>
          </div>

          {/* Group 5: Security */}
          <div className="space-y-2.5 pt-2 border-t gold-divider">
            <p className="text-[11px] font-bold text-[#9E7B3B] uppercase tracking-wide">
              {push.groupSecurity}
            </p>
            <div className="divide-y gold-divider">
              {(
                [
                  { key: 'onPinChanged', label: push.pinChangedToggleLabel },
                  { key: 'onNewDevice', label: push.newDeviceToggleLabel },
                ] as const
              ).map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-sm font-medium text-[#0F3D2E]">{item.label}</span>
                  {renderSwitch(
                    settings.notifications[item.key],
                    () =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        notifications: {
                          ...prev.notifications,
                          [item.key]: !prev.notifications[item.key],
                        },
                      })),
                    item.label,
                  )}
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#5C6B64] leading-relaxed">
              {push.newDevicePendingNote}
            </p>
          </div>
        </div>

        {/* Live Firebase Cloud Messaging status */}
        {fcmStatus && (
          <div className="rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/45 p-3.5 space-y-2 text-xs">
            <p className="font-bold text-[#0F3D2E]">{push.fcmStatusTitle}</p>
            <div className="divide-y gold-divider">
              <div className="py-1.5 flex items-center justify-between gap-2">
                <span className="text-[#5C6B64]">{push.fcmPermLabel}</span>
                <strong
                  className={
                    fcmStatus.permission === 'granted'
                      ? 'text-[#0F3D2E]'
                      : fcmStatus.permission === 'denied'
                      ? 'text-[#B42318]'
                      : 'text-[#9E7B3B]'
                  }
                >
                  {fcmStatus.permission === 'granted'
                    ? push.fcmPermGranted
                    : fcmStatus.permission === 'denied'
                    ? push.fcmPermDenied
                    : fcmStatus.permission === 'default'
                    ? push.fcmPermDefault
                    : push.fcmPermUnsupported}
                </strong>
              </div>
              <div className="py-1.5 flex items-center justify-between gap-2">
                <span className="text-[#5C6B64]">{push.fcmSwLabel}</span>
                <strong
                  className={fcmStatus.swActive ? 'text-[#0F3D2E]' : 'text-[#9E7B3B]'}
                >
                  {fcmStatus.swActive ? push.fcmSwActive : push.fcmSwMissing}
                </strong>
              </div>
              <div className="py-1.5 flex items-center justify-between gap-2">
                <span className="text-[#5C6B64]">{push.fcmTokenLabel}</span>
                <strong
                  className={fcmStatus.token ? 'text-[#0F3D2E]' : 'text-[#9E7B3B]'}
                >
                  {fcmStatus.token ? push.fcmTokenReady : push.fcmTokenMissing}
                </strong>
              </div>
            </div>
            {fcmStatus.isEmbedded && (
              <p className="text-[11px] text-[#5C6B64] pt-1 leading-relaxed">
                {push.fcmIframeHint}
              </p>
            )}
            {fcmError && (
              <p
                dir="ltr"
                className="text-[11px] font-semibold text-[#B42318] bg-[#FDF4F2] border border-[#B42318]/25 rounded-lg px-2.5 py-1.5 break-all"
              >
                {fcmError}
              </p>
            )}
          </div>
        )}

        <div className="pt-2 border-t gold-divider flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleTestNotification()}
            className="min-h-[42px] px-4 rounded-xl gold-button text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap"
          >
            <BellRing className="w-4 h-4" />
            <span>{push.testBtn}</span>
          </button>
          <button
            type="button"
            disabled={fcmChecking}
            onClick={() => void handleRefreshFcm()}
            className="min-h-[42px] px-4 rounded-xl border border-[#C9A86A] bg-[#FFFDF9] text-[#0F3D2E] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 text-[#9E7B3B] ${fcmChecking ? 'animate-spin' : ''}`} />
            <span>{push.fcmRefreshBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleCopyFcmToken()}
            className="min-h-[42px] px-4 rounded-xl border border-[#C9A86A] bg-[#FFFDF9] text-[#0F3D2E] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap"
          >
            <Copy className="w-4 h-4 text-[#9E7B3B]" />
            <span>{push.copyTokenBtn}</span>
          </button>
        </div>
      </section>

      {/* 3. Security & Privacy */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3 pb-3 border-b gold-divider">
          <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
              {s.securityTitle}
            </h2>
            <p className="text-xs text-[#5C6B64] mt-0.5">{s.securitySubtitle}</p>
          </div>
        </div>

        {/* PIN Lock */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#9E7B3B] shrink-0" />
              <span className="text-sm font-semibold text-[#0F3D2E]">{s.pinLock}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {settings.security.pinEnabled && (
                <>
                  <button
                    type="button"
                    onClick={onLockNow}
                    className="min-h-[36px] px-3 rounded-xl border border-[#C9A86A]/70 text-[#0F3D2E] text-xs font-semibold hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap"
                  >
                    {s.lockNow}
                  </button>
                  <button
                    type="button"
                    onClick={handleDisablePin}
                    className="min-h-[36px] px-3 rounded-xl border border-[#B42318]/45 text-[#B42318] text-xs font-semibold hover:bg-[#FDF4F2] transition-colors whitespace-nowrap"
                  >
                    {s.pinDisable}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowPinForm((prev) => !prev);
                  setPinError(null);
                }}
                className="min-h-[36px] px-3.5 rounded-xl gold-button text-xs whitespace-nowrap"
              >
                {settings.security.pinEnabled ? s.pinChange : s.pinSet}
              </button>
            </div>
          </div>

          {showPinForm && (
            <form
              onSubmit={(e) => void handleSavePin(e)}
              className="rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/55 p-4 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                    {s.pinEnterNew}
                  </span>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinStep1}
                    onChange={(e) => {
                      setPinStep1(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setPinError(null);
                    }}
                    placeholder={s.pinPlaceholder}
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#FFFDF9] border border-[#C9A86A]/70 text-[#0F3D2E] text-center tracking-[0.4em] font-bold tabular-nums"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                    {s.pinConfirmNew}
                  </span>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinStep2}
                    onChange={(e) => {
                      setPinStep2(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setPinError(null);
                    }}
                    placeholder={s.pinPlaceholder}
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#FFFDF9] border border-[#C9A86A]/70 text-[#0F3D2E] text-center tracking-[0.4em] font-bold tabular-nums"
                  />
                </label>
              </div>

              {pinError && (
                <p className="text-xs font-semibold text-[#B42318]" role="alert">
                  {pinError}
                </p>
              )}

              <div className="flex items-center gap-2">
                <button type="submit" className="min-h-[38px] px-4 rounded-xl gold-button text-xs">
                  {t.save}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPinForm(false);
                    setPinStep1('');
                    setPinStep2('');
                    setPinError(null);
                  }}
                  className="min-h-[38px] px-3 rounded-xl border border-[#C9A86A]/60 text-[#0F3D2E] text-xs font-semibold"
                >
                  {t.cancel}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Biometrics */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t gold-divider">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F3D2E]">
              <Fingerprint className="w-4 h-4 text-[#9E7B3B]" />
              <span>{s.biometricLock}</span>
            </span>
            {!biometricAvailable && (
              <p className="text-xs text-[#5C6B64] mt-0.5">{s.biometricUnsupported}</p>
            )}
          </div>
          {renderSwitch(
            settings.security.biometricEnabled,
            () => void handleToggleBiometric(),
            s.biometricLock,
          )}
        </div>

        {/* Hide Amounts */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t gold-divider">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F3D2E]">
              {settings.security.hideAmounts ? (
                <EyeOff className="w-4 h-4 text-[#9E7B3B]" />
              ) : (
                <Eye className="w-4 h-4 text-[#9E7B3B]" />
              )}
              <span>{s.hideAmountsLabel}</span>
            </span>
            <p className="text-xs text-[#5C6B64] mt-0.5">{s.hideAmountsDesc}</p>
          </div>
          {renderSwitch(
            settings.security.hideAmounts,
            () =>
              onUpdateSettings((prev) => ({
                ...prev,
                security: {
                  ...prev.security,
                  hideAmounts: !prev.security.hideAmounts,
                },
              })),
            s.hideAmountsLabel,
          )}
        </div>

        {/* Auto-lock on leave */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t gold-divider">
          <div className="min-w-0">
            <span className="block text-sm font-semibold text-[#0F3D2E]">
              {s.autoLockLabel}
            </span>
            <p className="text-xs text-[#5C6B64] mt-0.5">{s.autoLockDesc}</p>
          </div>
          {renderSwitch(
            settings.security.autoLockOnLeave,
            () =>
              onUpdateSettings((prev) => ({
                ...prev,
                security: {
                  ...prev.security,
                  autoLockOnLeave: !prev.security.autoLockOnLeave,
                },
              })),
            s.autoLockLabel,
          )}
        </div>

        {/* Recovery Phone (for PIN change verification only) */}
        <div className="pt-3 border-t gold-divider space-y-2.5">
          <div>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F3D2E]">
              <Phone className="w-4 h-4 text-[#9E7B3B] shrink-0" />
              <span>{push.recoveryPhoneTitle}</span>
            </span>
            <p className="text-xs text-[#5C6B64] mt-0.5">
              {push.recoveryPhoneDesc}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const sanitized = sanitizePhoneDigits(recoveryPhoneInput);
              onUpdateSettings((prev) => ({
                ...prev,
                security: {
                  ...prev.security,
                  recoveryPhone: sanitized,
                },
              }));
              setRecoveryPhoneInput(sanitized);
              onNotify(
                sanitized
                  ? `${push.recoveryPhoneSaved} (${sanitized})`
                  : push.recoveryPhoneCleared,
              );
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="tel"
              dir="ltr"
              value={recoveryPhoneInput}
              onChange={(e) => setRecoveryPhoneInput(e.target.value)}
              placeholder={push.recoveryPhonePlaceholder}
              aria-label={push.recoveryPhoneTitle}
              className={`flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/70 text-[#0F3D2E] text-sm font-bold tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40 ${
                isRtl ? 'text-right' : 'text-left'
              }`}
            />
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl gold-button text-sm whitespace-nowrap shrink-0"
            >
              {t.save}
            </button>
          </form>

          <p className="text-[11px] text-[#5C6B64] leading-relaxed">
            {push.recoveryPhoneHint}
          </p>
        </div>
      </section>

      {/* 4. Backup (Local JSON only — Google Drive declined by user) */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b gold-divider">
          <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
            {s.backupTitle}
          </h2>
          <p className="text-xs text-[#5C6B64] mt-0.5">{s.backupSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="min-h-[44px] px-4 rounded-xl gold-button text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{s.downloadBackup}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-4 rounded-xl border border-[#C9A86A] bg-[#FFFDF9] text-[#0F3D2E] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#EFE2C6]/65 transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>{s.restoreBackup}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <p className="text-xs text-[#5C6B64] bg-[#EFE2C6]/45 border border-[#C9A86A]/45 rounded-xl px-4 py-2.5 leading-relaxed">
          {s.googleDriveNote}
        </p>

        <div className="flex items-center justify-between gap-3 pt-2 border-t gold-divider">
          <div className="min-w-0">
            <span className="block text-sm font-semibold text-[#0F3D2E]">
              {s.weeklyAutoBackup}
            </span>
            <p className="text-xs text-[#5C6B64] mt-0.5">{s.weeklyAutoBackupDesc}</p>
          </div>
          {renderSwitch(
            settings.backup.weeklyAutoBackup,
            () =>
              onUpdateSettings((prev) => ({
                ...prev,
                backup: {
                  ...prev.backup,
                  weeklyAutoBackup: !prev.backup.weeklyAutoBackup,
                },
              })),
            s.weeklyAutoBackup,
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t gold-divider">
          <span className="text-[#5C6B64]">{s.lastBackupLabel}</span>
          <strong className="text-[#0F3D2E] tabular-nums">
            {settings.backup.lastBackupAt
              ? formatDateTime(settings.backup.lastBackupAt, settings.language)
              : settings.backup.lastWeeklySnapshotAt
              ? formatDateTime(settings.backup.lastWeeklySnapshotAt, settings.language)
              : s.noBackupYet}
          </strong>
        </div>
      </section>

      {/* 5. App Preferences: Currency, Theme, Reset All */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="pb-3 border-b gold-divider">
          <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
            {s.prefsTitle}
          </h2>
          <p className="text-xs text-[#5C6B64] mt-0.5">{s.prefsSubtitle}</p>
        </div>

        {/* Currency */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-[#0F3D2E]">
            {s.currencyLabel}
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { code: 'MAD', label: s.currencyMAD },
                { code: 'EUR', label: s.currencyEUR },
                { code: 'USD', label: s.currencyUSD },
              ] as { code: CurrencyCode; label: string }[]
            ).map((item) => {
              const active = settings.currency === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() =>
                    onUpdateSettings((prev) => ({ ...prev, currency: item.code }))
                  }
                  className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0F3D2E] text-[#F9F4EB] border-[#C9A86A]'
                      : 'bg-[#F9F4EB] text-[#0F3D2E] border-[#C9A86A]/45 hover:bg-[#EFE2C6]/65'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Theme */}
        <div className="space-y-3 pt-3 border-t gold-divider">
          <div className="flex items-center justify-between gap-2">
            <span className="block text-xs font-semibold text-[#0F3D2E]">
              {s.themeLabel}
            </span>
            <span className="text-[11px] font-semibold text-[#9E7B3B]">
              {resolveIsDarkTheme(settings) ? s.themeNowDark : s.themeNowLight}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings((prev) => ({ ...prev, theme: 'light' }))
              }
              className={`min-h-[44px] min-w-0 px-2 sm:px-4 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                settings.theme === 'light'
                  ? 'bg-[#0F3D2E] text-[#F9F4EB] border-[#C9A86A]'
                  : 'bg-[#F9F4EB] text-[#0F3D2E] border-[#C9A86A]/45 hover:bg-[#EFE2C6]/65'
              }`}
            >
              <Sun className="w-4 h-4 shrink-0" />
              <span className="truncate">{s.themeLight}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings((prev) => ({ ...prev, theme: 'dark' }))
              }
              className={`min-h-[44px] min-w-0 px-2 sm:px-4 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                settings.theme === 'dark'
                  ? 'bg-[#0F3D2E] text-[#F9F4EB] border-[#C9A86A]'
                  : 'bg-[#F9F4EB] text-[#0F3D2E] border-[#C9A86A]/45 hover:bg-[#EFE2C6]/65'
              }`}
            >
              <Moon className="w-4 h-4 shrink-0" />
              <span className="truncate">{s.themeDark}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings((prev) => ({ ...prev, theme: 'auto' }))
              }
              className={`min-h-[44px] min-w-0 px-2 sm:px-4 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                settings.theme === 'auto'
                  ? 'bg-[#0F3D2E] text-[#F9F4EB] border-[#C9A86A]'
                  : 'bg-[#F9F4EB] text-[#0F3D2E] border-[#C9A86A]/45 hover:bg-[#EFE2C6]/65'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span className="truncate">{s.themeAuto}</span>
            </button>
          </div>

          {settings.theme === 'auto' && (
            <div className="rounded-xl bg-[#F9F4EB] border border-[#C9A86A]/55 p-4 space-y-4">
              {/* Follow Phone System Toggle */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Smartphone className="w-4 h-4 text-[#9E7B3B] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#0F3D2E]">
                      {s.themeFollowSystem}
                    </p>
                    <p className="text-xs text-[#5C6B64] mt-0.5">
                      {s.themeFollowSystemDesc}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.themeSchedule.followSystem}
                  onClick={() =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      themeSchedule: {
                        ...prev.themeSchedule,
                        followSystem: !prev.themeSchedule.followSystem,
                      },
                    }))
                  }
                  className={`min-h-[36px] px-3.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    settings.themeSchedule.followSystem
                      ? 'bg-[#0F3D2E] text-[#F9F4EB] border-[#C9A86A]'
                      : 'bg-[#FFFDF9] text-[#5C6B64] border-[#C9A86A]/55 hover:bg-[#EFE2C6]/65'
                  }`}
                >
                  {settings.themeSchedule.followSystem ? t.on : t.off}
                </button>
              </div>

              {/* Manual Dark/Light Time Schedule */}
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t gold-divider transition-opacity ${
                  settings.themeSchedule.followSystem ? 'opacity-50' : 'opacity-100'
                }`}
              >
                <label className="block">
                  <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                    {s.themeDarkStart}
                  </span>
                  <input
                    type="time"
                    disabled={settings.themeSchedule.followSystem}
                    value={settings.themeSchedule.darkStart}
                    onChange={(e) =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        themeSchedule: {
                          ...prev.themeSchedule,
                          darkStart: e.target.value || '19:00',
                        },
                      }))
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF9] border border-[#C9A86A]/70 text-[#0F3D2E] text-sm font-bold tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40 disabled:cursor-not-allowed"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold text-[#0F3D2E] mb-1.5">
                    {s.themeDarkEnd}
                  </span>
                  <input
                    type="time"
                    disabled={settings.themeSchedule.followSystem}
                    value={settings.themeSchedule.darkEnd}
                    onChange={(e) =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        themeSchedule: {
                          ...prev.themeSchedule,
                          darkEnd: e.target.value || '07:00',
                        },
                      }))
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#FFFDF9] border border-[#C9A86A]/70 text-[#0F3D2E] text-sm font-bold tabular-nums focus:outline-none focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#C9A86A]/40 disabled:cursor-not-allowed"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Erase All Data */}
        <div className="pt-4 border-t gold-divider flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#B42318]">{s.dangerTitle}</p>
            <p className="text-xs text-[#5C6B64] mt-0.5">{s.dangerDesc}</p>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="min-h-[38px] px-3.5 rounded-xl bg-[#B42318] text-white whitespace-nowrap"
              >
                {s.resetConfirm}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[38px] px-3 rounded-xl border border-[#C9A86A] text-[#0F3D2E] whitespace-nowrap"
              >
                {t.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[40px] px-4 rounded-xl border border-[#B42318]/45 text-[#B42318] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#FDF4F2] transition-colors shrink-0 self-start sm:self-auto whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              <span>{s.resetAll}</span>
            </button>
          )}
        </div>
      </section>

      {/* 6. About */}
      <section className="gold-card rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2.5 pb-2 border-b gold-divider">
          <Info className="w-4 h-4 text-[#9E7B3B]" />
          <h2 className="font-display text-lg font-bold text-[#0F3D2E]">
            {s.aboutTitle}
          </h2>
        </div>

        <div className="divide-y gold-divider text-sm">
          <div className="py-2 flex items-center justify-between gap-2">
            <span className="text-[#5C6B64]">{s.aboutNameLabel}</span>
            <strong className="text-[#0F3D2E]">{t.appName}</strong>
          </div>
          <div className="py-2 flex items-center justify-between gap-2">
            <span className="text-[#5C6B64]">{s.aboutVersionLabel}</span>
            <strong className="text-[#0F3D2E] tabular-nums">{APP_VERSION}</strong>
          </div>
        </div>

        <p className="text-xs text-[#5C6B64] pt-1">{s.aboutStorageNote}</p>
      </section>
    </div>
  );
};
