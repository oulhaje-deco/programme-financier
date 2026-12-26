import { AppLanguage, PageId } from '../types';

const VALID_PAGES: PageId[] = [
  'income',
  'wallets',
  'split',
  'expenses',
  'reports',
  'reality',
  'savings',
  'challenge',
  'settings',
];

export function parsePageParam(raw: string | null | undefined): PageId | null {
  if (!raw) return null;
  return VALID_PAGES.includes(raw as PageId) ? (raw as PageId) : null;
}

export interface PushLocaleStrings {
  promptTitle: string;
  promptDesc: string;
  promptAllowBtn: string;
  promptLaterBtn: string;
  promptBlockedToast: string;
  promptGrantedToast: string;
  promptUnsupportedToast: string;
  testBtn: string;
  testTitle: string;
  testBody: string;
  testSentToast: string;
  blockedNote: string;
  newExpenseToggleLabel: string;
  newExpenseToggleDesc: string;
  newExpenseNotifTitle: string;
  notificationsSubtitleSimple: string;
  copyTokenBtn: string;
  tokenCopiedToast: string;
  tokenSwMissingToast: string;
  tokenErrorToast: string;
  fcmStatusTitle: string;
  fcmPermLabel: string;
  fcmPermGranted: string;
  fcmPermDefault: string;
  fcmPermDenied: string;
  fcmPermUnsupported: string;
  fcmSwLabel: string;
  fcmSwActive: string;
  fcmSwMissing: string;
  fcmTokenLabel: string;
  fcmTokenReady: string;
  fcmTokenMissing: string;
  fcmIframeHint: string;
  fcmRefreshBtn: string;
  fcmRefreshedToast: string;
  fcmExpenseQueuedHint: string;
  recoveryPhoneTitle: string;
  recoveryPhoneDesc: string;
  recoveryPhonePlaceholder: string;
  recoveryPhoneSaved: string;
  recoveryPhoneCleared: string;
  recoveryPhoneHint: string;
}

export const PUSH_STRINGS: Record<AppLanguage, PushLocaleStrings> = {
  'ar-ma': {
    promptTitle: 'السماح بالإشعارات؟',
    promptDesc:
      'فعّل إشعارات Firebase (Push Notification) باش يوصلك إشعار مباشر ملي تزيد أي مصروف جديد.',
    promptAllowBtn: 'السماح بالإشعارات',
    promptLaterBtn: 'لاحقاً',
    promptBlockedToast: 'الإشعارات مسدودة من إعدادات المتصفح. فعّلها من القفل الفوق.',
    promptGrantedToast: 'تم تفعيل الإشعارات بنجاح ✅',
    promptUnsupportedToast: 'المتصفح ما كيدعمش الإشعارات الخارجية — غادي تبان داخل التطبيق.',
    testBtn: 'تجربة الإشعار دابا',
    testTitle: 'برنامجي المالي',
    testBody: 'إشعارات Firebase خدامة مزيان! ملي تزيد مصروف جديد غادي يوصلك إشعار هنا.',
    testSentToast: 'تم إرسال إشعار تجريبي — شوف الفوق فالشاشة',
    blockedNote: 'إشعارات المتصفح محظورة. باش توصل لفوق الشاشة، سمح بيها من إعدادات المتصفح.',
    newExpenseToggleLabel: 'إشعار ملي نزيد مصروف جديد',
    newExpenseToggleDesc: 'كيوصلك إشعار Push مباشر بتفاصيل المصروف اللي سجلتي.',
    newExpenseNotifTitle: 'مصروف جديد تسجّل',
    notificationsSubtitleSimple: 'إشعارات Firebase Cloud Messaging ملي تزيد مصروف جديد.',
    copyTokenBtn: 'نسخ رمز Firebase (FCM)',
    tokenCopiedToast: 'تم نسخ رمز الإشعارات بنجاح — لصقو فـ Firebase Console',
    tokenSwMissingToast: 'افتح رابط التطبيق المنشور (HTTPS) باش يتفعل رمز الإشعارات',
    tokenErrorToast: 'ما قدرناش نجيبو رمز FCM — تأكد من السماح بالإشعارات وجرّب مرة أخرى',
    fcmStatusTitle: 'حالة ربط Firebase Cloud Messaging',
    fcmPermLabel: 'إذن الإشعارات',
    fcmPermGranted: 'مسموح ✅',
    fcmPermDefault: 'باقي ما تعطاتش الموافقة',
    fcmPermDenied: 'محظور من المتصفح',
    fcmPermUnsupported: 'غير مدعوم فهاد المتصفح',
    fcmSwLabel: 'خدمة الخلفية (Service Worker)',
    fcmSwActive: 'شغالة ✅',
    fcmSwMissing: 'غير مفعلة بعد',
    fcmTokenLabel: 'رمز Firebase (FCM Token)',
    fcmTokenReady: 'جاهز ✅',
    fcmTokenMissing: 'غير متوفر بعد',
    fcmIframeHint:
      'ملاحظة: يلا كنتِ فاتح التطبيق داخل معاينة/إطار، بعض المتصفحات ما كتبينش الإشعارات الفوق. فتح رابط التطبيق مباشر فتاب جديد فالمتصفح باش توصل كاملة.',
    fcmRefreshBtn: 'تحديث وفحص Firebase',
    fcmRefreshedToast: 'تم فحص وتحديث ربط Firebase بنجاح ✅',
    fcmExpenseQueuedHint: 'عطِ الإذن دابا باش يوصلك إشعار هاد المصروف ومصاريفك الجاية.',
    recoveryPhoneTitle: 'رقم الهاتف لتأكيد تغيير رمز PIN',
    recoveryPhoneDesc: 'هاد الرقم كيبقى غير للأمان وتغيير الكود فقط (ما كيوصلو حتى إشعارات).',
    recoveryPhonePlaceholder: 'مثلاً: 06XXXXXXXX',
    recoveryPhoneSaved: 'تم حفظ رقم الهاتف للأمان بنجاح',
    recoveryPhoneCleared: 'تم مسح رقم الهاتف',
    recoveryPhoneHint: 'ملاحظة: إرسال كود SMS حقيقي كيحتاج ربط خدمة SMS (مثل Firebase Phone Auth).',
  },
  ar: {
    promptTitle: 'السماح بالإشعارات؟',
    promptDesc:
      'فعّل إشعارات Firebase (Push Notification) ليصلك إشعار فوري عند إضافة مصروف جديد فقط.',
    promptAllowBtn: 'السماح بالإشعارات',
    promptLaterBtn: 'لاحقاً',
    promptBlockedToast: 'تم حظر الإشعارات في المتصفح. يرجى تفعيلها من إعدادات الموقع.',
    promptGrantedToast: 'تم تفعيل الإشعارات بنجاح ✅',
    promptUnsupportedToast: 'المتصفح لا يدعم الإشعارات الخارجية — ستظهر داخل التطبيق فقط.',
    testBtn: 'تجربة الإشعار الآن',
    testTitle: 'برنامجي المالي',
    testBody: 'إشعارات Firebase تعمل بنجاح! سيصلك إشعار هنا عند إضافة مصروف جديد.',
    testSentToast: 'تم إرسال إشعار تجريبي — تحقق من أعلى الشاشة',
    blockedNote: 'إشعارات المتصفح محظورة حالياً. اسمح بها من إعدادات المتصفح لتظهر في أعلى الشاشة.',
    newExpenseToggleLabel: 'إشعار عند إضافة مصروف جديد',
    newExpenseToggleDesc: 'يصلك إشعار Push مباشر بتفاصيل المصروف الجديد.',
    newExpenseNotifTitle: 'تم تسجيل مصروف جديد',
    notificationsSubtitleSimple: 'إشعارات Firebase Cloud Messaging عند إضافة مصروف جديد فقط.',
    copyTokenBtn: 'نسخ رمز Firebase (FCM)',
    tokenCopiedToast: 'تم نسخ رمز الإشعارات بنجاح — الصقه في Firebase Console',
    tokenSwMissingToast: 'افتح رابط التطبيق المنشور (HTTPS) لتفعيل رمز الإشعارات',
    tokenErrorToast: 'تعذّر جلب رمز FCM — تأكد من السماح بالإشعارات وأعد المحاولة',
    fcmStatusTitle: 'حالة ربط Firebase Cloud Messaging',
    fcmPermLabel: 'إذن الإشعارات',
    fcmPermGranted: 'مسموح ✅',
    fcmPermDefault: 'بانتظار الموافقة',
    fcmPermDenied: 'محظور من المتصفح',
    fcmPermUnsupported: 'غير مدعوم',
    fcmSwLabel: 'خدمة الخلفية (Service Worker)',
    fcmSwActive: 'نشطة ✅',
    fcmSwMissing: 'غير نشطة بعد',
    fcmTokenLabel: 'رمز Firebase (FCM Token)',
    fcmTokenReady: 'جاهز ✅',
    fcmTokenMissing: 'غير متوفر بعد',
    fcmIframeHint:
      'ملاحظة: قد تخفي بعض المتصفحات إشعارات النظام داخل نافذة المعاينة. افتح رابط التطبيق مباشرة في تبويب جديد لاختبار كامل.',
    fcmRefreshBtn: 'تحديث وفحص Firebase',
    fcmRefreshedToast: 'تم تحديث ربط Firebase بنجاح ✅',
    fcmExpenseQueuedHint: 'اسمح بالإشعارات الآن ليصلك إشعار هذا المصروف والمصاريف القادمة.',
    recoveryPhoneTitle: 'رقم الهاتف لتأكيد تغيير رمز PIN',
    recoveryPhoneDesc: 'يُستخدم هذا الرقم للأمان وتغيير الرمز فقط ولا تُرسل إليه إشعارات.',
    recoveryPhonePlaceholder: 'مثال: 06XXXXXXXX',
    recoveryPhoneSaved: 'تم حفظ رقم الهاتف بنجاح',
    recoveryPhoneCleared: 'تم مسح رقم الهاتف',
    recoveryPhoneHint: 'ملاحظة: إرسال رمز SMS حقيقي يتطلب تفعيل خدمة SMS (مثل Firebase Phone Auth).',
  },
  fr: {
    promptTitle: 'Autoriser les notifications ?',
    promptDesc:
      'Activez les notifications push Firebase pour être alerté lorsque vous ajoutez une nouvelle dépense.',
    promptAllowBtn: 'Autoriser',
    promptLaterBtn: 'Plus tard',
    promptBlockedToast: 'Notifications bloquées dans le navigateur. Autorisez-les dans les paramètres.',
    promptGrantedToast: 'Notifications activées ✅',
    promptUnsupportedToast: 'Notifications système non prises en charge — alertes affichées dans l’app.',
    testBtn: 'Tester une notification',
    testTitle: 'Mon Programme Financier',
    testBody: 'Les notifications Firebase fonctionnent ! Vous serez alerté à chaque nouvelle dépense.',
    testSentToast: 'Notification de test envoyée',
    blockedNote: 'Les notifications sont bloquées par le navigateur. Autorisez-les dans les réglages du site.',
    newExpenseToggleLabel: 'Notification lors d’une nouvelle dépense',
    newExpenseToggleDesc: 'Affiche une notification push avec les détails de la dépense.',
    newExpenseNotifTitle: 'Nouvelle dépense enregistrée',
    notificationsSubtitleSimple: 'Firebase Cloud Messaging uniquement lors d’une nouvelle dépense.',
    copyTokenBtn: 'Copier le jeton Firebase (FCM)',
    tokenCopiedToast: 'Jeton FCM copié — collez-le dans Firebase Console',
    tokenSwMissingToast: 'Ouvrez l’URL publiée (HTTPS) pour activer le jeton FCM',
    tokenErrorToast: 'Impossible d’obtenir le jeton FCM — vérifiez la permission',
    fcmStatusTitle: 'État de Firebase Cloud Messaging',
    fcmPermLabel: 'Permission',
    fcmPermGranted: 'Autorisée ✅',
    fcmPermDefault: 'En attente',
    fcmPermDenied: 'Bloquée',
    fcmPermUnsupported: 'Non prise en charge',
    fcmSwLabel: 'Service Worker',
    fcmSwActive: 'Actif ✅',
    fcmSwMissing: 'Inactif',
    fcmTokenLabel: 'Jeton FCM',
    fcmTokenReady: 'Prêt ✅',
    fcmTokenMissing: 'Absent',
    fcmIframeHint:
      'Note : ouvrez l’URL de l’app directement dans un nouvel onglet pour voir les notifications système hors aperçu.',
    fcmRefreshBtn: 'Vérifier Firebase',
    fcmRefreshedToast: 'Connexion Firebase vérifiée ✅',
    fcmExpenseQueuedHint: 'Autorisez les notifications pour recevoir l’alerte de cette dépense.',
    recoveryPhoneTitle: 'Téléphone pour confirmer le changement de PIN',
    recoveryPhoneDesc: 'Utilisé uniquement pour la sécurité du code PIN (aucune notification envoyée).',
    recoveryPhonePlaceholder: 'Ex : 06XXXXXXXX',
    recoveryPhoneSaved: 'Numéro de téléphone enregistré',
    recoveryPhoneCleared: 'Numéro de téléphone supprimé',
    recoveryPhoneHint: 'Note : l’envoi réel de SMS nécessite un service SMS (ex. Firebase Phone Auth).',
  },
  en: {
    promptTitle: 'Allow notifications?',
    promptDesc:
      'Turn on Firebase push notifications to receive an alert when you add a new expense.',
    promptAllowBtn: 'Allow notifications',
    promptLaterBtn: 'Later',
    promptBlockedToast: 'Notifications are blocked in your browser. Enable them in site settings.',
    promptGrantedToast: 'Notifications enabled ✅',
    promptUnsupportedToast: 'Browser notifications unsupported — showing in-app alerts instead.',
    testBtn: 'Test notification now',
    testTitle: 'My Financial Plan',
    testBody: 'Firebase notifications work! You will get an alert whenever you add a new expense.',
    testSentToast: 'Test notification sent',
    blockedNote: 'Browser notifications are currently blocked. Allow them in your browser settings.',
    newExpenseToggleLabel: 'Notify when adding a new expense',
    newExpenseToggleDesc: 'Sends a push notification with your new expense details.',
    newExpenseNotifTitle: 'New expense added',
    notificationsSubtitleSimple: 'Firebase Cloud Messaging only when a new expense is added.',
    copyTokenBtn: 'Copy Firebase token (FCM)',
    tokenCopiedToast: 'FCM token copied — paste it in Firebase Console',
    tokenSwMissingToast: 'Open the published HTTPS URL to activate the FCM token',
    tokenErrorToast: 'Could not get FCM token — verify notification permission',
    fcmStatusTitle: 'Firebase Cloud Messaging status',
    fcmPermLabel: 'Permission',
    fcmPermGranted: 'Granted ✅',
    fcmPermDefault: 'Not granted yet',
    fcmPermDenied: 'Blocked',
    fcmPermUnsupported: 'Unsupported',
    fcmSwLabel: 'Service Worker',
    fcmSwActive: 'Active ✅',
    fcmSwMissing: 'Not active',
    fcmTokenLabel: 'FCM Token',
    fcmTokenReady: 'Ready ✅',
    fcmTokenMissing: 'Not generated yet',
    fcmIframeHint:
      'Note: inside a preview frame, some browsers suppress OS banners. Open the app URL directly in its own browser tab to test system popups.',
    fcmRefreshBtn: 'Verify Firebase',
    fcmRefreshedToast: 'Firebase connection verified ✅',
    fcmExpenseQueuedHint: 'Allow notifications now to receive an alert for this expense.',
    recoveryPhoneTitle: 'Phone number for PIN verification',
    recoveryPhoneDesc: 'Used only for PIN code change security (no notifications are sent to it).',
    recoveryPhonePlaceholder: 'e.g. 06XXXXXXXX',
    recoveryPhoneSaved: 'Phone number saved',
    recoveryPhoneCleared: 'Phone number removed',
    recoveryPhoneHint: 'Note: sending real SMS codes requires an SMS service (e.g. Firebase Phone Auth).',
  },
  es: {
    promptTitle: '¿Permitir notificaciones?',
    promptDesc:
      'Activa las notificaciones push de Firebase para recibir un aviso cuando añadas un nuevo gasto.',
    promptAllowBtn: 'Permitir',
    promptLaterBtn: 'Más tarde',
    promptBlockedToast: 'Notificaciones bloqueadas en el navegador. Actívalas en ajustes del sitio.',
    promptGrantedToast: 'Notificaciones activadas ✅',
    promptUnsupportedToast: 'El navegador no admite alertas externas; se mostrarán dentro de la app.',
    testBtn: 'Probar notificación ahora',
    testTitle: 'Mi Programa Financiero',
    testBody: '¡Firebase funciona! Recibirás un aviso al añadir un nuevo gasto.',
    testSentToast: 'Notificación de prueba enviada',
    blockedNote: 'Las notificaciones están bloqueadas. Permítelas en los ajustes del navegador.',
    newExpenseToggleLabel: 'Notificar al añadir un nuevo gasto',
    newExpenseToggleDesc: 'Envía una notificación push con los detalles del gasto.',
    newExpenseNotifTitle: 'Nuevo gasto registrado',
    notificationsSubtitleSimple: 'Firebase Cloud Messaging solo al añadir un nuevo gasto.',
    copyTokenBtn: 'Copiar token Firebase (FCM)',
    tokenCopiedToast: 'Token FCM copiado — pégalo en Firebase Console',
    tokenSwMissingToast: 'Abre la URL publicada (HTTPS) para activar el token FCM',
    tokenErrorToast: 'No se pudo obtener el token FCM — revisa el permiso',
    fcmStatusTitle: 'Estado de Firebase Cloud Messaging',
    fcmPermLabel: 'Permiso',
    fcmPermGranted: 'Concedido ✅',
    fcmPermDefault: 'Pendiente',
    fcmPermDenied: 'Bloqueado',
    fcmPermUnsupported: 'No compatible',
    fcmSwLabel: 'Service Worker',
    fcmSwActive: 'Activo ✅',
    fcmSwMissing: 'Inactivo',
    fcmTokenLabel: 'Token FCM',
    fcmTokenReady: 'Listo ✅',
    fcmTokenMissing: 'Pendiente',
    fcmIframeHint:
      'Nota: abre la URL de la app en una pestaña nueva del navegador para ver las notificaciones del sistema fuera de la vista previa.',
    fcmRefreshBtn: 'Verificar Firebase',
    fcmRefreshedToast: 'Conexión de Firebase verificada ✅',
    fcmExpenseQueuedHint: 'Permite las notificaciones ahora para recibir el aviso de este gasto.',
    recoveryPhoneTitle: 'Teléfono para confirmar el cambio de PIN',
    recoveryPhoneDesc: 'Solo se usa para la seguridad del PIN (no se envían notificaciones).',
    recoveryPhonePlaceholder: 'Ej.: 06XXXXXXXX',
    recoveryPhoneSaved: 'Número de teléfono guardado',
    recoveryPhoneCleared: 'Número de teléfono eliminado',
    recoveryPhoneHint: 'Nota: enviar códigos SMS reales requiere un servicio SMS (ej. Firebase Phone Auth).',
  },
};

export function sanitizePhoneDigits(phone: string): string {
  const arabicDigits: Record<string, string> = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  };
  return (phone || '')
    .replace(/[٠-٩۰-۹]/g, (d) => arabicDigits[d] ?? d)
    .replace(/[^\d+]/g, '')
    .trim();
}

export function isNotificationApiSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationApiSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (!isNotificationApiSupported()) return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

async function getActiveSwForNotification(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const rootReg = await navigator.serviceWorker.getRegistration('/');
    if (rootReg && rootReg.active) return rootReg;
    const fcmReg = await navigator.serviceWorker.getRegistration(
      '/firebase-cloud-messaging-push-scope',
    );
    if (fcmReg && fcmReg.active) return fcmReg;
    return null;
  } catch {
    return null;
  }
}

export async function showNativeNotification(options: {
  title: string;
  body: string;
  page: PageId;
  tag?: string;
  onFallbackNavigate?: (page: PageId) => void;
}): Promise<boolean> {
  if (!isNotificationApiSupported() || Notification.permission !== 'granted') {
    return false;
  }

  const tag = options.tag ?? `barnamaji-mali-${options.page}`;
  const url = `/?page=${encodeURIComponent(options.page)}`;

  try {
    const registration = await getActiveSwForNotification();
    if (registration && typeof registration.showNotification === 'function') {
      await registration.showNotification(options.title, {
        body: options.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag,
        renotify: true,
        dir: 'auto',
        data: { page: options.page, url },
      } as NotificationOptions);
      return true;
    }
  } catch {
    // Fall through to standard Notification constructor
  }

  try {
    const n = new Notification(options.title, {
      body: options.body,
      icon: '/pwa-192x192.png',
      tag,
    });
    n.onclick = () => {
      window.focus();
      if (options.onFallbackNavigate) {
        options.onFallbackNavigate(options.page);
      } else {
        window.location.href = url;
      }
      n.close();
    };
    return true;
  } catch {
    return false;
  }
}
