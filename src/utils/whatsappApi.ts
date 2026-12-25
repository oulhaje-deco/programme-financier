import { WhatsAppAlertSettings } from '../types';

export type WhatsAppAlertId =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'challenge'
  | 'ratio'
  | 'variable';

export interface WhatsAppServerStatus {
  configured: boolean;
  provider: 'meta' | 'twilio' | 'none';
  templateConfigured?: boolean;
  scheduled: boolean;
  enabledCount?: number;
  timezone: string;
}

export interface WhatsAppSendResult {
  ok: boolean;
  provider?: 'meta' | 'twilio' | 'none';
  error?: string;
  errorCode?: string | number;
}

const ARABIC_DIGITS: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

export async function fetchWhatsAppStatus(): Promise<WhatsAppServerStatus | null> {
  try {
    const res = await fetch('/api/whatsapp/status', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return (await res.json()) as WhatsAppServerStatus;
  } catch {
    return null;
  }
}

export async function syncWhatsAppSchedule(params: {
  phoneNumber: string;
  settings: WhatsAppAlertSettings;
  previews: { id: WhatsAppAlertId; key: keyof WhatsAppAlertSettings; message: string }[];
}): Promise<WhatsAppServerStatus | null> {
  const asciiPhone = params.phoneNumber.replace(/[٠-٩۰-۹]/g, (d) => ARABIC_DIGITS[d] ?? d);
  const cleanPhone = asciiPhone.replace(/[^\d]/g, '');
  if (cleanPhone.length < 9) return null;

  const enabledAlerts: WhatsAppAlertId[] = [];
  const alerts: Partial<Record<WhatsAppAlertId, string>> = {};

  for (const item of params.previews) {
    if (params.settings[item.key]) {
      enabledAlerts.push(item.id);
      alerts[item.id] = item.message;
    }
  }

  let timezone = 'Africa/Casablanca';
  try {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (detected) timezone = detected;
  } catch {
    // Keep Africa/Casablanca fallback
  }

  try {
    const res = await fetch('/api/whatsapp/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phoneNumber: params.phoneNumber,
        enabledAlerts,
        alerts,
        timezone,
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      ok?: boolean;
      configured: boolean;
      provider: 'meta' | 'twilio' | 'none';
      templateConfigured?: boolean;
      enabledCount: number;
      timezone: string;
    };
    return {
      configured: json.configured,
      provider: json.provider,
      templateConfigured: json.templateConfigured,
      scheduled: json.enabledCount > 0,
      enabledCount: json.enabledCount,
      timezone: json.timezone,
    };
  } catch {
    return null;
  }
}

export async function sendWhatsAppAlertNow(params: {
  phoneNumber: string;
  message: string;
  alertId?: WhatsAppAlertId | 'test';
}): Promise<WhatsAppSendResult> {
  try {
    const res = await fetch('/api/whatsapp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = (await res.json()) as WhatsAppSendResult;
    if (!res.ok) {
      return {
        ok: false,
        provider: data.provider,
        error: data.error || 'تعذر إرسال الرسالة دابا.',
      };
    }
    return data;
  } catch {
    return {
      ok: false,
      error: 'ما كاينش اتصال بالسيرفر دابا. ملي يرجع الانترنت جرب مرة أخرى.',
    };
  }
}
