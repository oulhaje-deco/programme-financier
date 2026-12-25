import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import {createServer} from 'http';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_ALERT_IDS = [
  'daily',
  'weekly',
  'monthly',
  'yearly',
  'challenge',
  'ratio',
  'variable',
  'test',
] as const;

type AlertId = (typeof ALLOWED_ALERT_IDS)[number];

interface ScheduledAlertPayload {
  phoneNumber: string;
  enabledAlerts: AlertId[];
  alerts: Partial<Record<AlertId, string>>;
  timezone: string;
  updatedAt: string;
}

type ProviderType = 'meta' | 'twilio' | 'none';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DEFAULT_TIMEZONE = 'Africa/Casablanca';
const MAX_MESSAGE_LENGTH = 4000;
const MAX_SUBSCRIBERS = 500;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_IP = 20;
const RATE_LIMIT_MAX_PHONE = 6;
const SCHEDULE_RATE_LIMIT_MAX = 40;

const ipRateLimitHits = new Map<string, number[]>();
const phoneRateLimitHits = new Map<string, number[]>();
const scheduleRateLimitHits = new Map<string, number[]>();
const lastSentKeys = new Set<string>();
const scheduledSubscribers = new Map<string, ScheduledAlertPayload>();

const ARABIC_DIGIT_MAP: Record<string, string> = {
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

function detectProvider(): ProviderType {
  if (
    process.env.WHATSAPP_ACCESS_TOKEN?.trim() &&
    process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()
  ) {
    return 'meta';
  }
  if (
    process.env.TWILIO_ACCOUNT_SID?.trim() &&
    process.env.TWILIO_AUTH_TOKEN?.trim() &&
    process.env.TWILIO_WHATSAPP_FROM?.trim()
  ) {
    return 'twilio';
  }
  return 'none';
}

function maskPhone(digits: string): string {
  if (digits.length <= 4) return '****';
  return `***${digits.slice(-4)}`;
}

function sanitizePhone(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const ascii = raw.replace(/[٠-٩۰-۹]/g, (d) => ARABIC_DIGIT_MAP[d] ?? d);
  let digits = ascii.replace(/[^\d]/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('0') && digits.length === 10) {
    digits = `212${digits.slice(1)}`;
  }
  if (!/^\d{10,15}$/.test(digits)) {
    return null;
  }
  return digits;
}

function sanitizeMessage(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_MESSAGE_LENGTH) {
    return null;
  }
  return trimmed;
}

function sanitizeTimezone(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_TIMEZONE;
  const candidate = raw.trim();
  if (!candidate || candidate.length > 64) return DEFAULT_TIMEZONE;
  try {
    Intl.DateTimeFormat('en-US', {timeZone: candidate});
    return candidate;
  } catch {
    return DEFAULT_TIMEZONE;
  }
}

function splitMessageForTwilio(text: string, maxLen: number): string[] {
  if (text.length <= maxLen) return [text];
  const segments = text.split('\n\n────────\n\n');
  const chunks: string[] = [];
  let current = '';

  const pushPart = (part: string) => {
    if (part.length <= maxLen) {
      chunks.push(part);
      return;
    }
    for (let i = 0; i < part.length; i += maxLen) {
      chunks.push(part.slice(i, i + maxLen));
    }
  };

  for (const seg of segments) {
    const candidate = current ? `${current}\n\n────────\n\n${seg}` : seg;
    if (candidate.length <= maxLen) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      if (seg.length <= maxLen) {
        current = seg;
      } else {
        pushPart(seg);
        current = '';
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function isAllowedAlertId(value: unknown): value is AlertId {
  return (
    typeof value === 'string' &&
    (ALLOWED_ALERT_IDS as readonly string[]).includes(value)
  );
}

function checkRateLimit(
  store: Map<string, number[]>,
  key: string,
  maxHits: number,
): boolean {
  const now = Date.now();
  const hits = (store.get(key) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (hits.length >= maxHits) {
    store.set(key, hits);
    return false;
  }
  hits.push(now);
  store.set(key, hits);
  if (store.size > 1000) {
    for (const [k, v] of store.entries()) {
      if (v.every((ts) => now - ts >= RATE_LIMIT_WINDOW_MS)) {
        store.delete(k);
      }
    }
  }
  return true;
}

function formatSafeMetaError(status: number, body: unknown): {
  logDetail: string;
  userMessage: string;
} {
  const errObj =
    body && typeof body === 'object' && 'error' in body
      ? ((body as {error?: Record<string, unknown>}).error ?? {})
      : {};
  const code = typeof errObj.code === 'number' ? errObj.code : status;
  const rawMsg =
    typeof errObj.message === 'string'
      ? errObj.message.slice(0, 200)
      : `HTTP ${status}`;

  if (code === 190) {
    return {
      logDetail: `Meta code=${code} (${rawMsg})`,
      userMessage:
        'انتهت صلاحية WHATSAPP_ACCESS_TOKEN أو غير صحيح. جدد التوكن فـ إعدادات Secrets ديال السيرفر.',
    };
  }
  if (code === 131047 || code === 131026) {
    return {
      logDetail: `Meta code=${code} (${rawMsg})`,
      userMessage:
        'خاص تصيفط رسالة أولاً من رقمك لرقم WhatsApp Business باش تتفتح نافذة 24 ساعة، أو استعمل Template معتمد (WHATSAPP_TEMPLATE_NAME).',
    };
  }
  if (code === 131030) {
    return {
      logDetail: `Meta code=${code} (${rawMsg})`,
      userMessage:
        'هاد الرقم مازال ما مسجّلش فـ قائمة الأرقام المسموح بها (Allowed Test Recipients) فـ Meta App ديالك.',
    };
  }
  if (code === 100) {
    return {
      logDetail: `Meta code=${code} (${rawMsg})`,
      userMessage:
        'تحقق من WHATSAPP_PHONE_NUMBER_ID وصيغة الرقم الدولي فـ إعدادات Meta Cloud API.',
    };
  }
  return {
    logDetail: `Meta status=${status} code=${code} (${rawMsg})`,
    userMessage: `فشل الإرسال عبر Meta Cloud API (رمز الخطأ: ${code}). تحقق من إعدادات الحساب والتوكن.`,
  };
}

function formatSafeTwilioError(status: number, body: unknown): {
  logDetail: string;
  userMessage: string;
} {
  const errObj = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  const code = typeof errObj.code === 'number' ? errObj.code : status;
  const rawMsg =
    typeof errObj.message === 'string'
      ? errObj.message.slice(0, 200)
      : `HTTP ${status}`;

  if (code === 20003 || status === 401) {
    return {
      logDetail: `Twilio code=${code} (${rawMsg})`,
      userMessage:
        'بيانات Twilio غير صحيحة (TWILIO_ACCOUNT_SID أو TWILIO_AUTH_TOKEN). تحقق منهم فـ Secrets.',
    };
  }
  if (code === 63015 || code === 63016) {
    return {
      logDetail: `Twilio code=${code} (${rawMsg})`,
      userMessage:
        'خاص الرقم ينضم أولاً لـ Twilio Sandbox أو يفتح نافذة 24 ساعة قبل الإرسال.',
    };
  }
  return {
    logDetail: `Twilio status=${status} code=${code} (${rawMsg})`,
    userMessage: `فشل الإرسال عبر Twilio WhatsApp (رمز الخطأ: ${code}). تحقق من إعدادات الحساب.`,
  };
}

async function sendWhatsAppMessage(
  toDigits: string,
  message: string,
  options?: {useTemplateIfConfigured?: boolean},
): Promise<{
  ok: boolean;
  provider: ProviderType;
  error?: string;
  errorCode?: string | number;
}> {
  const provider = detectProvider();
  const masked = maskPhone(toDigits);

  if (provider === 'meta') {
    const token = process.env.WHATSAPP_ACCESS_TOKEN!.trim();
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim();
    const rawVersion = (process.env.WHATSAPP_API_VERSION || 'v21.0').trim();
    const apiVersion = /^v\d+\.\d+$/.test(rawVersion) ? rawVersion : 'v21.0';
    const endpoint = `https://graph.facebook.com/${apiVersion}/${encodeURIComponent(phoneNumberId)}/messages`;

    const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim();
    const templateLang = (process.env.WHATSAPP_TEMPLATE_LANG || 'ar').trim() || 'ar';

    const payload =
      options?.useTemplateIfConfigured && templateName
        ? {
            messaging_product: 'whatsapp',
            to: toDigits,
            type: 'template',
            template: {
              name: templateName,
              language: {code: templateLang},
            },
          }
        : {
            messaging_product: 'whatsapp',
            to: toDigits,
            type: 'text',
            text: {body: message},
          };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      let errBody: unknown = null;
      try {
        errBody = await response.json();
      } catch {
        errBody = null;
      }
      const {logDetail, userMessage} = formatSafeMetaError(response.status, errBody);
      console.error(`[WhatsApp] Send failed to ${masked}: ${logDetail}`);
      return {
        ok: false,
        provider,
        error: userMessage,
        errorCode: response.status,
      };
    }
    console.log(`[WhatsApp] Sent via meta to ${masked}`);
    return {ok: true, provider};
  }

  if (provider === 'twilio') {
    const accountSid = process.env.TWILIO_ACCOUNT_SID!.trim();
    const authToken = process.env.TWILIO_AUTH_TOKEN!.trim();
    const fromValue = process.env.TWILIO_WHATSAPP_FROM!.trim();
    const normalizedFrom = fromValue.startsWith('whatsapp:')
      ? fromValue
      : `whatsapp:${fromValue}`;
    const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`;
    const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

    const chunks = splitMessageForTwilio(message, 1550);
    for (const chunk of chunks) {
      const form = new URLSearchParams({
        From: normalizedFrom,
        To: `whatsapp:+${toDigits}`,
        Body: chunk,
      });

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basicAuth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        let errBody: unknown = null;
        try {
          errBody = await response.json();
        } catch {
          errBody = null;
        }
        const {logDetail, userMessage} = formatSafeTwilioError(response.status, errBody);
        console.error(`[WhatsApp] Send failed to ${masked}: ${logDetail}`);
        return {
          ok: false,
          provider,
          error: userMessage,
          errorCode: response.status,
        };
      }
    }
    console.log(`[WhatsApp] Sent via twilio to ${masked}`);
    return {ok: true, provider};
  }

  return {
    ok: false,
    provider: 'none',
    error:
      'الإرسال الأوتوماتيكي مازال ما مربوطش بالسيرفر. زيد WHATSAPP_ACCESS_TOKEN و WHATSAPP_PHONE_NUMBER_ID (Meta) أو بيانات Twilio فـ إعدادات Secrets ثم عاود شغّل السيرفر.',
    errorCode: 'NOT_CONFIGURED',
  };
}

function getZonedDateParts(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }
  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const hour = Number(map.hour === '24' ? '0' : map.hour);
  const minute = Number(map.minute);
  const weekday = map.weekday; // Sun, Mon, ...
  const daysInMonth = new Date(year, month, 0).getDate();
  const dateKey = `${map.year}-${map.month}-${map.day}`;

  return {
    year,
    month,
    day,
    hour,
    minute,
    weekday,
    daysInMonth,
    dateKey,
  };
}

function getDueAlertIds(now: Date, state: ScheduledAlertPayload): AlertId[] {
  const parts = getZonedDateParts(now, state.timezone);
  // All scheduled alerts fire at 21:00 local time
  if (parts.hour !== 21 || parts.minute > 4) {
    return [];
  }

  const due: AlertId[] = [];
  for (const id of state.enabledAlerts) {
    const key = `${state.phoneNumber}:${id}:${parts.dateKey}`;
    if (lastSentKeys.has(key)) continue;

    if (id === 'daily' || id === 'challenge' || id === 'ratio' || id === 'variable') {
      due.push(id);
    } else if (id === 'weekly' && parts.weekday === 'Sun') {
      due.push(id);
    } else if (id === 'monthly' && parts.day === parts.daysInMonth) {
      due.push(id);
    } else if (id === 'yearly' && parts.month === 12 && parts.day === 31) {
      due.push(id);
    }
  }
  return due;
}

async function runSchedulerTick() {
  if (scheduledSubscribers.size === 0) return;
  if (detectProvider() === 'none') return;

  const now = new Date();
  for (const state of scheduledSubscribers.values()) {
    const parts = getZonedDateParts(now, state.timezone);
    const dueIds = getDueAlertIds(now, state);
    if (dueIds.length === 0) continue;

    for (const id of dueIds) {
      const body = sanitizeMessage(state.alerts[id]);
      if (!body) continue;
      try {
        const result = await sendWhatsAppMessage(state.phoneNumber, body, {
          useTemplateIfConfigured: true,
        });
        if (result.ok) {
          lastSentKeys.add(`${state.phoneNumber}:${id}:${parts.dateKey}`);
        } else {
          console.error(
            `[WhatsApp Scheduler] Alert '${id}' failed for ${maskPhone(state.phoneNumber)}: ${result.errorCode ?? 'error'}`,
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'unknown error';
        console.error(
          `[WhatsApp Scheduler] Network error for ${maskPhone(state.phoneNumber)} (${id}): ${msg}`,
        );
      }
    }
  }

  // Keep memory bounded
  if (lastSentKeys.size > 2000) {
    const keep = Array.from(lastSentKeys).slice(-800);
    lastSentKeys.clear();
    for (const k of keep) {
      lastSentKeys.add(k);
    }
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '32kb'}));

  app.get('/api/whatsapp/status', (_req: Request, res: Response) => {
    const provider = detectProvider();
    res.json({
      configured: provider !== 'none',
      provider,
      templateConfigured: Boolean(process.env.WHATSAPP_TEMPLATE_NAME?.trim()),
      scheduled: scheduledSubscribers.size > 0,
      timezone: DEFAULT_TIMEZONE,
    });
  });

  app.post('/api/whatsapp/schedule', (req: Request, res: Response) => {
    const clientKey = req.ip || 'local';
    if (!checkRateLimit(scheduleRateLimitHits, clientKey, SCHEDULE_RATE_LIMIT_MAX)) {
      res.status(429).json({
        ok: false,
        error: 'طلبات كثيرة فـ وقت قصير. جرب من بعد شوية.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const phone = sanitizePhone(body?.phoneNumber);
    if (!phone) {
      res.status(400).json({
        ok: false,
        error: 'رقم WhatsApp غير صحيح. عافاك دخل رقم مغربي أو دولي صحيح.',
      });
      return;
    }

    const rawEnabled = Array.isArray(body?.enabledAlerts) ? body.enabledAlerts : [];
    const enabledAlerts = Array.from(
      new Set(rawEnabled.filter((id): id is AlertId => isAllowedAlertId(id) && id !== 'test')),
    );

    const rawAlerts =
      body?.alerts && typeof body.alerts === 'object'
        ? (body.alerts as Record<string, unknown>)
        : {};
    const sanitizedAlerts: Partial<Record<AlertId, string>> = {};
    for (const id of enabledAlerts) {
      const msg = sanitizeMessage(rawAlerts[id]);
      if (msg) {
        sanitizedAlerts[id] = msg;
      }
    }

    const timezone = sanitizeTimezone(body?.timezone);

    if (enabledAlerts.length === 0) {
      scheduledSubscribers.delete(phone);
    } else {
      if (!scheduledSubscribers.has(phone) && scheduledSubscribers.size >= MAX_SUBSCRIBERS) {
        const oldestKey = scheduledSubscribers.keys().next().value;
        if (oldestKey) scheduledSubscribers.delete(oldestKey);
      }
      scheduledSubscribers.set(phone, {
        phoneNumber: phone,
        enabledAlerts,
        alerts: sanitizedAlerts,
        timezone,
        updatedAt: new Date().toISOString(),
      });
    }

    const provider = detectProvider();
    res.json({
      ok: true,
      configured: provider !== 'none',
      provider,
      templateConfigured: Boolean(process.env.WHATSAPP_TEMPLATE_NAME?.trim()),
      enabledCount: enabledAlerts.length,
      timezone,
    });
  });

  app.post('/api/whatsapp/send', async (req: Request, res: Response) => {
    const clientKey = req.ip || 'local';
    if (!checkRateLimit(ipRateLimitHits, clientKey, RATE_LIMIT_MAX_IP)) {
      res.status(429).json({
        ok: false,
        error: 'وصلتي للحد الأقصى ديال الإرسال فـ هاد الوقت. جرب من بعد شوية.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const phone = sanitizePhone(body?.phoneNumber);
    if (!phone) {
      res.status(400).json({
        ok: false,
        error: 'رقم WhatsApp غير صحيح.',
      });
      return;
    }

    if (!checkRateLimit(phoneRateLimitHits, phone, RATE_LIMIT_MAX_PHONE)) {
      res.status(429).json({
        ok: false,
        error: 'تم إرسال بزاف ديال الرسائل لهاد الرقم دابا. تسنى شوية وعاود جرب.',
      });
      return;
    }

    const message = sanitizeMessage(body?.message);
    if (!message) {
      res.status(400).json({
        ok: false,
        error: 'الرسالة فارغة أو طويلة بزاف.',
      });
      return;
    }

    const alertId = body?.alertId;
    if (alertId !== undefined && !isAllowedAlertId(alertId)) {
      res.status(400).json({
        ok: false,
        error: 'نوع التنبيه غير صالح.',
      });
      return;
    }

    try {
      const result = await sendWhatsAppMessage(phone, message, {
        useTemplateIfConfigured: alertId !== 'test',
      });
      if (!result.ok) {
        const statusCode = result.provider === 'none' ? 503 : 502;
        res.status(statusCode).json(result);
        return;
      }
      res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unknown error';
      console.error(`[WhatsApp] Request error for ${maskPhone(phone)}: ${msg}`);
      res.status(502).json({
        ok: false,
        provider: detectProvider(),
        error: 'تعذر الاتصال بخدمة WhatsApp دابا. حاول مرة أخرى.',
      });
    }
  });

  const httpServer = createServer(app);

  if (!IS_PROD) {
    const hmrEnabled = process.env.DISABLE_HMR !== 'true';
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrEnabled,
        ws: hmrEnabled ? {server: httpServer} : false,
        watch: hmrEnabled ? {} : null,
      },
      appType: 'spa',
    });
    if (!hmrEnabled) {
      // Unregister any stale dev-mode Service Worker that may have been cached earlier.
      app.get('/dev-sw.js', (_req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.end(
          `self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',async()=>{const ks=await caches.keys();await Promise.all(ks.map((k)=>caches.delete(k)));await self.registration.unregister();});`,
        );
      });
      // Stub vite-plugin-pwa's virtual dev entry point so cached HTML tabs never call import.meta.hot.send().
      app.use('/@vite-plugin-pwa/pwa-entry-point-loaded', (_req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.end('export default function registerDevSW() {}');
      });
      // Vite 8 middlewareMode still injects /@vite/client that tries to connect
      // to port 24678 even when hmr/ws are false. Skip WS connect, stub createConnection,
      // guard send(), avoid SendBeforeConnectError, and prevent browser/proxy caching.
      app.use('/@vite/client', async (_req: Request, res: Response, next) => {
        try {
          const transformed = await vite.transformRequest('/@vite/client');
          if (!transformed?.code) {
            next();
            return;
          }
          const patched = transformed.code
            .replace('transport.connect(createHMRHandler(handleMessage));', 'void 0;')
            .replace(
              'else throw new SendBeforeConnectError("send was called before connect");',
              'else return;',
            )
            .replace(
              /createConnection:\s*\(\)\s*=>\s*new WebSocket\([^)]*\)/g,
              'createConnection: () => ({ readyState: 3, addEventListener() {}, removeEventListener() {}, send() {}, close() {} })',
            )
            .replace('ws.send(JSON.stringify(data));', 'ws?.send(JSON.stringify(data));');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.end(patched);
        } catch {
          next();
        }
      });
    }
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).end();
      }
    });
  }

  setInterval(() => {
    void runSchedulerTick();
  }, 60 * 1000);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

void startServer();
