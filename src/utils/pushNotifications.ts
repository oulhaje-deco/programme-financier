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
  'alerts',
  'alert-settings',
  'settings',
];

export function parsePageParam(raw: string | null | undefined): PageId | null {
  if (!raw) return null;
  return VALID_PAGES.includes(raw as PageId) ? (raw as PageId) : null;
}

export interface PushLocaleStrings {
  promptTitle: string;
  promptDesc: string;
  promptBullets: [string, string, string, string];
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
  dailyExpensesLabel: string;
  dailyExpensesTitle: string;
  dailyExpensesBody: string;
  budget80Label: string;
  budget80Title: string;
  budget80Body: string;
  goalReachedLabel: string;
  goalReachedTitle: string;
  goalReachedBody: string;
  fridayBackupLabel: string;
  fridayBackupTitle: string;
  fridayBackupBody: string;
  dailyTimeHint: string;
  enabledBadge: string;
  disabledBadge: string;
  copyTokenBtn: string;
  tokenCopiedToast: string;
  tokenSwMissingToast: string;
  tokenErrorToast: string;
}

export const PUSH_STRINGS: Record<AppLanguage, PushLocaleStrings> = {
  'ar-ma': {
    promptTitle: 'السماح بالإشعارات؟',
    promptDesc:
      'فعّل إشعارات التليفون باش توصلك تنبيهات مجانية بحال التطبيقات الكبيرة وملي تكليكي عليها تدخلك نيشان للصفحة المناسبة:',
    promptBullets: [
      'كل يوم مع 20:00: فكر تدخل مصاريف اليوم 💰',
      'إلا وصلات الميزانية 80%: قربتي توصلي لحد الميزانية ⚠️',
      'إلا وصلتي للهدف: برافو وصلتي للهدف 🎉',
      'كل جمعة: دير حفظ نسخة احتياطية',
    ],
    promptAllowBtn: 'السماح بالإشعارات',
    promptLaterBtn: 'لاحقاً',
    promptBlockedToast: 'الإشعارات مسدودة من إعدادات المتصفح. فعّلها من القفل الفوق.',
    promptGrantedToast: 'تم تفعيل الإشعارات بنجاح ✅',
    promptUnsupportedToast: 'المتصفح ما كيدعمش الإشعارات الخارجية — غادي تبان غير داخل التطبيق.',
    testBtn: 'تجربة الإشعار دابا',
    testTitle: 'برنامجي المالي',
    testBody: 'الإشعارات خدامة مزيان! كليكي هنا باش تشوف كيفاش كيدخلك نيشان للصفحة 🎉',
    testSentToast: 'تم إرسال إشعار تجريبي — شوف الفوق فالشاشة',
    blockedNote: 'إشعارات المتصفح محظورة. باش توصل لفوق الشاشة، سمح بيها من إعدادات المتصفح.',
    dailyExpensesLabel: 'تذكير يومي بمصاريف اليوم',
    dailyExpensesTitle: 'فكر تدخل مصاريف اليوم 💰',
    dailyExpensesBody: 'دقيقة وحدة باش تقيد مصاريفك ديال اليوم وتبقى الميزانية مضبوطة.',
    budget80Label: 'تنبيه إلا وصلات الميزانية 80%',
    budget80Title: 'قربتي توصلي لحد الميزانية ⚠️',
    budget80Body: 'وصلتي لـ 80% أو أكثر من ميزانية هاد الشهر — شوف التفاصيل فالتقارير.',
    goalReachedLabel: 'تنبيه ملي توصل للهدف',
    goalReachedTitle: 'برافو وصلتي للهدف 🎉',
    goalReachedBody: 'مبروك عليك الإنجاز! كليكي باش تشوف الأهداف والتحديات ديالك.',
    fridayBackupLabel: 'تذكير كل جمعة بالنسخة الاحتياطية',
    fridayBackupTitle: 'دير حفظ نسخة احتياطية',
    fridayBackupBody: 'اليوم الجمعة — خد نسخة JSON باش تحمي جميع البيانات ديالك.',
    dailyTimeHint: 'وقت التذكير اليومي',
    enabledBadge: 'مفعّل',
    disabledBadge: 'مطفي',
    copyTokenBtn: 'نسخ رمز Firebase (FCM)',
    tokenCopiedToast: 'تم نسخ رمز الإشعارات بنجاح — لصقو فـ Firebase Console',
    tokenSwMissingToast: 'افتح رابط التطبيق المنشور (HTTPS) باش يتفعل رمز الإشعارات',
    tokenErrorToast: 'ما قدرناش نجيبو رمز FCM — تأكد من السماح بالإشعارات وجرّب مرة أخرى',
  },
  ar: {
    promptTitle: 'السماح بالإشعارات؟',
    promptDesc:
      'فعّل إشعارات الجهاز لتصلك تنبيهات مجانية فورية، وعند الضغط عليها ستفتح الصفحة المطلوبة مباشرة:',
    promptBullets: [
      'يومياً الساعة 20:00: تذكير بإدخال مصاريف اليوم 💰',
      'عند بلوغ الميزانية 80%: اقتربت من حد الميزانية ⚠️',
      'عند الوصول للهدف: مبروك حققت هدفك 🎉',
      'كل جمعة: حفظ نسخة احتياطية',
    ],
    promptAllowBtn: 'السماح بالإشعارات',
    promptLaterBtn: 'لاحقاً',
    promptBlockedToast: 'تم حظر الإشعارات في المتصفح. يرجى تفعيلها من إعدادات الموقع.',
    promptGrantedToast: 'تم تفعيل الإشعارات بنجاح ✅',
    promptUnsupportedToast: 'المتصفح لا يدعم الإشعارات الخارجية — ستظهر داخل التطبيق فقط.',
    testBtn: 'تجربة الإشعار الآن',
    testTitle: 'برنامجي المالي',
    testBody: 'الإشعارات تعمل بنجاح! اضغط هنا لفتح الصفحة مباشرة 🎉',
    testSentToast: 'تم إرسال إشعار تجريبي — تحقق من أعلى الشاشة',
    blockedNote: 'إشعارات المتصفح محظورة حالياً. اسمح بها من إعدادات المتصفح لتظهر في أعلى الشاشة.',
    dailyExpensesLabel: 'تذكير يومي بمصاريف اليوم',
    dailyExpensesTitle: 'فكر تدخل مصاريف اليوم 💰',
    dailyExpensesBody: 'سجّل مصاريف اليوم للحفاظ على توازن ميزانيتك.',
    budget80Label: 'تنبيه عند بلوغ 80% من الميزانية',
    budget80Title: 'قربتي توصلي لحد الميزانية ⚠️',
    budget80Body: 'وصلت إلى 80% أو أكثر من ميزانية الشهر — راجع التفاصيل في التقارير.',
    goalReachedLabel: 'تنبيه عند تحقيق الهدف',
    goalReachedTitle: 'برافو وصلتي للهدف 🎉',
    goalReachedBody: 'أحسنت! اضغط لعرض أهدافك وتحدياتك.',
    fridayBackupLabel: 'تذكير كل جمعة بالنسخة الاحتياطية',
    fridayBackupTitle: 'دير حفظ نسخة احتياطية',
    fridayBackupBody: 'اليوم الجمعة — احفظ نسخة JSON لحماية بياناتك.',
    dailyTimeHint: 'وقت التذكير اليومي',
    enabledBadge: 'مفعّل',
    disabledBadge: 'متوقف',
    copyTokenBtn: 'نسخ رمز Firebase (FCM)',
    tokenCopiedToast: 'تم نسخ رمز الإشعارات بنجاح — الصقه في Firebase Console',
    tokenSwMissingToast: 'افتح رابط التطبيق المنشور (HTTPS) لتفعيل رمز الإشعارات',
    tokenErrorToast: 'تعذّر جلب رمز FCM — تأكد من السماح بالإشعارات وأعد المحاولة',
  },
  fr: {
    promptTitle: 'Autoriser les notifications ?',
    promptDesc:
      'Activez les alertes gratuites sur votre téléphone. Un appui ouvre directement la bonne page :',
    promptBullets: [
      'Chaque jour à 20:00 : pensez à saisir vos dépenses 💰',
      'Budget à 80 % : proche de votre limite ⚠️',
      'Objectif atteint : bravo 🎉',
      'Chaque vendredi : faites une sauvegarde',
    ],
    promptAllowBtn: 'Autoriser',
    promptLaterBtn: 'Plus tard',
    promptBlockedToast: 'Notifications bloquées dans le navigateur. Autorisez-les dans les paramètres.',
    promptGrantedToast: 'Notifications activées ✅',
    promptUnsupportedToast: 'Notifications système non prises en charge — alertes affichées dans l’app.',
    testBtn: 'Tester une notification',
    testTitle: 'Mon Programme Financier',
    testBody: 'Les notifications fonctionnent ! Touchez pour ouvrir la page 🎉',
    testSentToast: 'Notification de test envoyée',
    blockedNote: 'Les notifications sont bloquées par le navigateur. Autorisez-les dans les réglages du site.',
    dailyExpensesLabel: 'Rappel quotidien des dépenses',
    dailyExpensesTitle: 'Pensez à saisir vos dépenses du jour 💰',
    dailyExpensesBody: 'Une minute pour noter vos dépenses et garder le contrôle.',
    budget80Label: 'Alerte à 80 % du budget',
    budget80Title: 'Vous approchez de la limite du budget ⚠️',
    budget80Body: 'Vous avez atteint 80 % ou plus du budget du mois. Consultez les rapports.',
    goalReachedLabel: 'Alerte objectif atteint',
    goalReachedTitle: 'Bravo, objectif atteint 🎉',
    goalReachedBody: 'Félicitations ! Touchez pour voir vos objectifs et défis.',
    fridayBackupLabel: 'Rappel sauvegarde chaque vendredi',
    fridayBackupTitle: 'Faites une sauvegarde',
    fridayBackupBody: 'C’est vendredi — exportez un fichier JSON pour protéger vos données.',
    dailyTimeHint: 'Heure du rappel quotidien',
    enabledBadge: 'Activé',
    disabledBadge: 'Désactivé',
    copyTokenBtn: 'Copier le jeton Firebase (FCM)',
    tokenCopiedToast: 'Jeton FCM copié — collez-le dans Firebase Console',
    tokenSwMissingToast: 'Ouvrez l’URL publiée (HTTPS) pour activer le jeton FCM',
    tokenErrorToast: 'Impossible d’obtenir le jeton FCM — vérifiez la permission',
  },
  en: {
    promptTitle: 'Allow notifications?',
    promptDesc:
      'Turn on free phone notifications. Tapping an alert takes you straight to the right page:',
    promptBullets: [
      'Daily at 20:00: log today’s expenses 💰',
      'Budget at 80%: close to your limit ⚠️',
      'Goal reached: congrats 🎉',
      'Every Friday: save a backup',
    ],
    promptAllowBtn: 'Allow notifications',
    promptLaterBtn: 'Later',
    promptBlockedToast: 'Notifications are blocked in your browser. Enable them in site settings.',
    promptGrantedToast: 'Notifications enabled ✅',
    promptUnsupportedToast: 'Browser notifications unsupported — showing in-app alerts instead.',
    testBtn: 'Test notification now',
    testTitle: 'My Financial Plan',
    testBody: 'Notifications work! Tap to jump right into the app 🎉',
    testSentToast: 'Test notification sent',
    blockedNote: 'Browser notifications are currently blocked. Allow them in your browser settings.',
    dailyExpensesLabel: 'Daily expenses reminder',
    dailyExpensesTitle: 'Remember to log today’s expenses 💰',
    dailyExpensesBody: 'Take a moment to record today’s spending and stay on track.',
    budget80Label: 'Alert at 80% of budget',
    budget80Title: 'Approaching your budget limit ⚠️',
    budget80Body: 'You have used 80% or more of this month’s budget — check Reports.',
    goalReachedLabel: 'Alert when goal is reached',
    goalReachedTitle: 'Congrats, you reached your goal 🎉',
    goalReachedBody: 'Great job! Tap to view your savings challenges.',
    fridayBackupLabel: 'Friday backup reminder',
    fridayBackupTitle: 'Save a backup',
    fridayBackupBody: 'It’s Friday — export a JSON backup to keep your data safe.',
    dailyTimeHint: 'Daily reminder time',
    enabledBadge: 'On',
    disabledBadge: 'Off',
    copyTokenBtn: 'Copy Firebase token (FCM)',
    tokenCopiedToast: 'FCM token copied — paste it in Firebase Console',
    tokenSwMissingToast: 'Open the published HTTPS URL to activate the FCM token',
    tokenErrorToast: 'Could not get FCM token — verify notification permission',
  },
  es: {
    promptTitle: '¿Permitir notificaciones?',
    promptDesc:
      'Activa alertas gratuitas en tu teléfono. Al tocarlas, irás directo a la página correcta:',
    promptBullets: [
      'Cada día a las 20:00: registra los gastos de hoy 💰',
      'Presupuesto al 80 %: cerca del límite ⚠️',
      'Meta alcanzada: ¡bravo! 🎉',
      'Cada viernes: guarda una copia de seguridad',
    ],
    promptAllowBtn: 'Permitir',
    promptLaterBtn: 'Más tarde',
    promptBlockedToast: 'Notificaciones bloqueadas en el navegador. Actívalas en ajustes del sitio.',
    promptGrantedToast: 'Notificaciones activadas ✅',
    promptUnsupportedToast: 'El navegador no admite alertas externas; se mostrarán dentro de la app.',
    testBtn: 'Probar notificación ahora',
    testTitle: 'Mi Programa Financiero',
    testBody: '¡Las notificaciones funcionan! Toca para ir directo a la app 🎉',
    testSentToast: 'Notificación de prueba enviada',
    blockedNote: 'Las notificaciones están bloqueadas. Permítelas en los ajustes del navegador.',
    dailyExpensesLabel: 'Recordatorio diario de gastos',
    dailyExpensesTitle: 'Recuerda registrar los gastos de hoy 💰',
    dailyExpensesBody: 'Tómate un minuto para anotar tus gastos y mantener tu presupuesto.',
    budget80Label: 'Aviso al llegar al 80 % del presupuesto',
    budget80Title: 'Te acercas al límite del presupuesto ⚠️',
    budget80Body: 'Has usado el 80 % o más del presupuesto del mes. Revisa Informes.',
    goalReachedLabel: 'Aviso al alcanzar la meta',
    goalReachedTitle: '¡Bravo, alcanzaste la meta! 🎉',
    goalReachedBody: '¡Felicidades! Toca para ver tus metas y retos.',
    fridayBackupLabel: 'Recordatorio de copia cada viernes',
    fridayBackupTitle: 'Guarda una copia de seguridad',
    fridayBackupBody: 'Es viernes — exporta una copia JSON para proteger tus datos.',
    dailyTimeHint: 'Hora del recordatorio diario',
    enabledBadge: 'Activado',
    disabledBadge: 'Desactivado',
    copyTokenBtn: 'Copiar token Firebase (FCM)',
    tokenCopiedToast: 'Token FCM copiado — pégalo en Firebase Console',
    tokenSwMissingToast: 'Abre la URL publicada (HTTPS) para activar el token FCM',
    tokenErrorToast: 'No se pudo obtener el token FCM — revisa el permiso',
  },
};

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
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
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
