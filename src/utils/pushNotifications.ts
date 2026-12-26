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
  notificationsSubtitleSimple: string;

  groupTransactions: string;
  groupBudgetGoals: string;
  groupDebts: string;
  groupSchedules: string;
  groupSecurity: string;

  newExpenseToggleLabel: string;
  newExpenseNotifTitle: string;
  newIncomeToggleLabel: string;
  newIncomeNotifTitle: string;
  deleteEntryToggleLabel: string;
  deleteExpenseNotifTitle: string;
  deleteIncomeNotifTitle: string;
  editEntryToggleLabel: string;
  editExpenseNotifTitle: string;
  largeExpenseToggleLabel: string;
  largeExpenseThresholdLabel: string;
  largeExpenseNotifTitle: string;
  largeExpenseNotifBody: (title: string, amount: string, threshold: string) => string;

  budgetNearToggleLabel: string;
  budgetNearNotifTitle: string;
  budgetNearNotifBody: (cat: string, pct: number, spent: string, planned: string) => string;
  budgetExceededToggleLabel: string;
  budgetExceededNotifTitle: string;
  budgetExceededNotifBody: (cat: string, spent: string, planned: string) => string;
  goalReachedToggleLabel: string;
  goalReachedNotifTitle: string;
  goalReachedNotifBody: (name: string) => string;
  goalNearToggleLabel: string;
  goalNearNotifTitle: string;
  goalNearNotifBody: (name: string, pct: number) => string;

  debtAddedToggleLabel: string;
  debtPaidToggleLabel: string;
  debtReminderToggleLabel: string;
  debtsPendingNote: string;

  dailyReminderToggleLabel: string;
  dailyReminderTimeLabel: string;
  dailyReminderNotifTitle: string;
  dailyReminderNotifBody: string;
  weeklySummaryToggleLabel: string;
  weeklySummaryNotifTitle: string;
  weeklySummaryNotifBody: (expense: string, income: string) => string;
  monthlySummaryToggleLabel: string;
  monthlySummaryNotifTitle: string;
  monthlySummaryNotifBody: (expense: string, income: string) => string;
  scheduledNote: string;

  pinChangedToggleLabel: string;
  pinChangedNotifTitle: string;
  pinChangedNotifBody: string;
  newDeviceToggleLabel: string;
  newDevicePendingNote: string;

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
      'فعّل إشعارات Firebase باش توصلك التنبيهات اللي تختارها داخل التطبيق وفـ الهاتف.',
    promptAllowBtn: 'السماح بالإشعارات',
    promptLaterBtn: 'لاحقاً',
    promptBlockedToast: 'الإشعارات مسدودة من إعدادات المتصفح. فعّلها من القفل الفوق.',
    promptGrantedToast: 'تم تفعيل الإشعارات بنجاح ✅',
    promptUnsupportedToast: 'المتصفح ما كيدعمش الإشعارات الخارجية — غادي تبان داخل التطبيق.',
    testBtn: 'تجربة الإشعار دابا',
    testTitle: 'برنامجي المالي',
    testBody: 'إشعارات Firebase خدامة مزيان! اختار من لتحت التنبيهات اللي بغيتي توصلك.',
    testSentToast: 'تم إرسال إشعار تجريبي — شوف الفوق فالشاشة',
    blockedNote: 'إشعارات المتصفح محظورة. باش توصل لفوق الشاشة، سمح بيها من إعدادات المتصفح.',
    notificationsSubtitleSimple:
      'كل تنبيه عندو زر ديالو بوحدو — كيبان داخل التطبيق + Push Notification فالهاتف.',

    groupTransactions: 'المصاريف والدخل',
    groupBudgetGoals: 'الميزانية والأهداف',
    groupDebts: 'الديون',
    groupSchedules: 'التذكيرات والملخصات',
    groupSecurity: 'الأمان',

    newExpenseToggleLabel: 'ملي نزيد مصروف جديد',
    newExpenseNotifTitle: 'مصروف جديد تسجّل',
    newIncomeToggleLabel: 'ملي نزيد دخل جديد',
    newIncomeNotifTitle: 'دخل جديد تسجّل',
    deleteEntryToggleLabel: 'ملي نمسح مصروف ولا دخل',
    deleteExpenseNotifTitle: 'تم مسح مصروف',
    deleteIncomeNotifTitle: 'تم مسح دخل',
    editEntryToggleLabel: 'ملي نعدل مصروف ولا دخل',
    editExpenseNotifTitle: 'تم تعديل مصروف',
    largeExpenseToggleLabel: 'ملي نصرف مبلغ كبير',
    largeExpenseThresholdLabel: 'المبلغ الأدنى للتنبيه',
    largeExpenseNotifTitle: 'مصروف كبير',
    largeExpenseNotifBody: (title, amount, threshold) =>
      `${title}: صرفتي ${amount} (كثر من ${threshold}).`,

    budgetNearToggleLabel: 'ملي نقرب نوصل لـ 80% ديال الميزانية',
    budgetNearNotifTitle: 'قربتي توصل لـ 80% من الميزانية',
    budgetNearNotifBody: (cat, pct, spent, planned) =>
      `${cat}: وصلتي لـ ${pct}% (${spent} من ${planned}).`,
    budgetExceededToggleLabel: 'ملي نفوت الميزانية',
    budgetExceededNotifTitle: 'فتي حد الميزانية',
    budgetExceededNotifBody: (cat, spent, planned) =>
      `${cat}: صرفتي ${spent} وفُتي ${planned}.`,
    goalReachedToggleLabel: 'ملي نوصل للهدف ديال الادخار',
    goalReachedNotifTitle: 'مبروك! وصلتي للهدف',
    goalReachedNotifBody: (name) => `كمّلتي تحدي الادخار: ${name}.`,
    goalNearToggleLabel: 'ملي نقرب نوصل للهدف ديال الادخار',
    goalNearNotifTitle: 'قربتي توصل للهدف',
    goalNearNotifBody: (name, pct) => `تحدي ${name}: وصلتي لـ ${pct}%.`,

    debtAddedToggleLabel: 'ملي نزيد دين جديد',
    debtPaidToggleLabel: 'ملي نخلص دين',
    debtReminderToggleLabel: 'ملي يجي وقت تذكير الدين',
    debtsPendingNote: 'الإعدادات محفوظة — التنبيهات ديال الديون غادي تفعل أوتوماتيك ملي تزاد صفحة الديون.',

    dailyReminderToggleLabel: 'تذكير يومي في الليل باش نسجل المصاريف',
    dailyReminderTimeLabel: 'وقت التذكير اليومي',
    dailyReminderNotifTitle: 'تذكير يومي',
    dailyReminderNotifBody: 'ما تنساش تسجل مصاريف اليوم قبل ما تنعس.',
    weeklySummaryToggleLabel: 'ملخص أسبوعي — شحال صرفت هاد الأسبوع',
    weeklySummaryNotifTitle: 'الملخص الأسبوعي',
    weeklySummaryNotifBody: (expense, income) =>
      `صرفتي هاد الأسبوع: ${expense} | الدخل: ${income}.`,
    monthlySummaryToggleLabel: 'ملخص شهري — شحال صرفت هاد الشهر',
    monthlySummaryNotifTitle: 'الملخص الشهري',
    monthlySummaryNotifBody: (expense, income) =>
      `صرفتي هاد الشهر: ${expense} | الدخل: ${income}.`,
    scheduledNote:
      'ملاحظة: التذكير اليومي والملخصات كتخدم ملي يكون التطبيق محلول فالمتصفح.',

    pinChangedToggleLabel: 'ملي نبدل الكود ديالي (PIN)',
    pinChangedNotifTitle: 'تم تغيير رمز PIN',
    pinChangedNotifBody: 'تبدّل الكود ديال الأمان بنجاح. يلا ما كنتيش أنت، بدّلو فوراً.',
    newDeviceToggleLabel: 'ملي ندخل من جهاز جديد',
    newDevicePendingNote: 'الإعداد محفوظ — هاد التنبيه كيحتاج ربط حساب سحابي بين الأجهزة.',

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
    fcmExpenseQueuedHint: 'عطِ الإذن دابا باش يوصلك هاد الإشعار والتنبيهات الجاية.',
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
      'فعّل إشعارات Firebase لتصلك التنبيهات التي تختارها داخل التطبيق وعلى الهاتف.',
    promptAllowBtn: 'السماح بالإشعارات',
    promptLaterBtn: 'لاحقاً',
    promptBlockedToast: 'تم حظر الإشعارات في المتصفح. يرجى تفعيلها من إعدادات الموقع.',
    promptGrantedToast: 'تم تفعيل الإشعارات بنجاح ✅',
    promptUnsupportedToast: 'المتصفح لا يدعم الإشعارات الخارجية — ستظهر داخل التطبيق فقط.',
    testBtn: 'تجربة الإشعار الآن',
    testTitle: 'برنامجي المالي',
    testBody: 'إشعارات Firebase تعمل بنجاح! اختر التنبيهات المطلوبة من الأسفل.',
    testSentToast: 'تم إرسال إشعار تجريبي — تحقق من أعلى الشاشة',
    blockedNote: 'إشعارات المتصفح محظورة حالياً. اسمح بها من إعدادات المتصفح لتظهر في أعلى الشاشة.',
    notificationsSubtitleSimple:
      'لكل تنبيه زر خاص به — يظهر داخل التطبيق + إشعار Push على الهاتف.',

    groupTransactions: 'المصاريف والدخل',
    groupBudgetGoals: 'الميزانية والأهداف',
    groupDebts: 'الديون',
    groupSchedules: 'التذكيرات والملخصات',
    groupSecurity: 'الأمان',

    newExpenseToggleLabel: 'عند إضافة مصروف جديد',
    newExpenseNotifTitle: 'تم تسجيل مصروف جديد',
    newIncomeToggleLabel: 'عند إضافة دخل جديد',
    newIncomeNotifTitle: 'تم تسجيل دخل جديد',
    deleteEntryToggleLabel: 'عند حذف مصروف أو دخل',
    deleteExpenseNotifTitle: 'تم حذف مصروف',
    deleteIncomeNotifTitle: 'تم حذف دخل',
    editEntryToggleLabel: 'عند تعديل مصروف أو دخل',
    editExpenseNotifTitle: 'تم تعديل مصروف',
    largeExpenseToggleLabel: 'عند صرف مبلغ كبير',
    largeExpenseThresholdLabel: 'الحد الأدنى للمصروف الكبير',
    largeExpenseNotifTitle: 'مصروف كبير',
    largeExpenseNotifBody: (title, amount, threshold) =>
      `${title}: أنفقت ${amount} (أكثر من ${threshold}).`,

    budgetNearToggleLabel: 'عند الاقتراب من 80% من الميزانية',
    budgetNearNotifTitle: 'اقتربت من 80% من الميزانية',
    budgetNearNotifBody: (cat, pct, spent, planned) =>
      `${cat}: وصلت إلى ${pct}% (${spent} من ${planned}).`,
    budgetExceededToggleLabel: 'عند تجاوز الميزانية',
    budgetExceededNotifTitle: 'تم تجاوز حد الميزانية',
    budgetExceededNotifBody: (cat, spent, planned) =>
      `${cat}: أنفقت ${spent} وتجاوزت ${planned}.`,
    goalReachedToggleLabel: 'عند الوصول إلى هدف الادخار',
    goalReachedNotifTitle: 'مبروك! حققت هدفك',
    goalReachedNotifBody: (name) => `أكملت تحدي الادخار: ${name}.`,
    goalNearToggleLabel: 'عند الاقتراب من هدف الادخار',
    goalNearNotifTitle: 'اقتربت من هدف الادخار',
    goalNearNotifBody: (name, pct) => `تحدي ${name}: وصلت إلى ${pct}%.`,

    debtAddedToggleLabel: 'عند إضافة دين جديد',
    debtPaidToggleLabel: 'عند سداد دين',
    debtReminderToggleLabel: 'عند حلول وقت تذكير الدين',
    debtsPendingNote: 'الإعدادات محفوظة — ستعمل تنبيهات الديون تلقائياً عند إضافة قسم الديون.',

    dailyReminderToggleLabel: 'تذكير يومي في الليل لتسجيل المصاريف',
    dailyReminderTimeLabel: 'وقت التذكير اليومي',
    dailyReminderNotifTitle: 'تذكير يومي',
    dailyReminderNotifBody: 'لا تنسَ تسجيل مصاريف اليوم قبل النوم.',
    weeklySummaryToggleLabel: 'ملخص أسبوعي — كم أنفقت هذا الأسبوع',
    weeklySummaryNotifTitle: 'الملخص الأسبوعي',
    weeklySummaryNotifBody: (expense, income) =>
      `المصاريف هذا الأسبوع: ${expense} | الدخل: ${income}.`,
    monthlySummaryToggleLabel: 'ملخص شهري — كم أنفقت هذا الشهر',
    monthlySummaryNotifTitle: 'الملخص الشهري',
    monthlySummaryNotifBody: (expense, income) =>
      `المصاريف هذا الشهر: ${expense} | الدخل: ${income}.`,
    scheduledNote:
      'ملاحظة: التذكير اليومي والملخصات تعمل عندما يكون التطبيق مفتوحاً في المتصفح.',

    pinChangedToggleLabel: 'عند تغيير الرمز السري (PIN)',
    pinChangedNotifTitle: 'تم تغيير رمز PIN',
    pinChangedNotifBody: 'تم تحديث رمز الأمان بنجاح.',
    newDeviceToggleLabel: 'عند تسجيل الدخول من جهاز جديد',
    newDevicePendingNote: 'الإعداد محفوظ — يتطلب هذا التنبيه حساباً سحابياً للمزامنة بين الأجهزة.',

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
    fcmExpenseQueuedHint: 'اسمح بالإشعارات الآن ليصلك هذا الإشعار والتنبيهات القادمة.',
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
      'Activez les notifications Firebase pour recevoir vos alertes dans l’app et sur le téléphone.',
    promptAllowBtn: 'Autoriser',
    promptLaterBtn: 'Plus tard',
    promptBlockedToast: 'Notifications bloquées dans le navigateur. Autorisez-les dans les paramètres.',
    promptGrantedToast: 'Notifications activées ✅',
    promptUnsupportedToast: 'Notifications système non prises en charge — alertes affichées dans l’app.',
    testBtn: 'Tester une notification',
    testTitle: 'Mon Programme Financier',
    testBody: 'Les notifications Firebase fonctionnent ! Choisissez vos alertes ci-dessous.',
    testSentToast: 'Notification de test envoyée',
    blockedNote: 'Les notifications sont bloquées par le navigateur. Autorisez-les dans les réglages du site.',
    notificationsSubtitleSimple:
      'Chaque alerte possède son propre bouton — affichage dans l’app + Push.',

    groupTransactions: 'Dépenses et revenus',
    groupBudgetGoals: 'Budget et objectifs',
    groupDebts: 'Dettes',
    groupSchedules: 'Rappels et résumés',
    groupSecurity: 'Sécurité',

    newExpenseToggleLabel: 'Quand j’ajoute une dépense',
    newExpenseNotifTitle: 'Nouvelle dépense enregistrée',
    newIncomeToggleLabel: 'Quand j’ajoute un revenu',
    newIncomeNotifTitle: 'Nouveau revenu enregistré',
    deleteEntryToggleLabel: 'Quand je supprime une dépense ou un revenu',
    deleteExpenseNotifTitle: 'Dépense supprimée',
    deleteIncomeNotifTitle: 'Revenu supprimé',
    editEntryToggleLabel: 'Quand je modifie une dépense ou un revenu',
    editExpenseNotifTitle: 'Dépense modifiée',
    largeExpenseToggleLabel: 'Lors d’une dépense importante',
    largeExpenseThresholdLabel: 'Seuil de dépense importante',
    largeExpenseNotifTitle: 'Dépense importante',
    largeExpenseNotifBody: (title, amount, threshold) =>
      `${title} : ${amount} dépensés (au-dessus de ${threshold}).`,

    budgetNearToggleLabel: 'À 80 % du budget',
    budgetNearNotifTitle: '80 % du budget atteints',
    budgetNearNotifBody: (cat, pct, spent, planned) =>
      `${cat} : ${pct} % (${spent} sur ${planned}).`,
    budgetExceededToggleLabel: 'Quand je dépasse le budget',
    budgetExceededNotifTitle: 'Budget dépassé',
    budgetExceededNotifBody: (cat, spent, planned) =>
      `${cat} : ${spent} dépensés sur ${planned}.`,
    goalReachedToggleLabel: 'Quand j’atteins un objectif d’épargne',
    goalReachedNotifTitle: 'Objectif atteint !',
    goalReachedNotifBody: (name) => `Défi d’épargne terminé : ${name}.`,
    goalNearToggleLabel: 'À l’approche d’un objectif d’épargne',
    goalNearNotifTitle: 'Objectif presque atteint',
    goalNearNotifBody: (name, pct) => `Défi ${name} : ${pct} %.`,

    debtAddedToggleLabel: 'Quand j’ajoute une dette',
    debtPaidToggleLabel: 'Quand je rembourse une dette',
    debtReminderToggleLabel: 'À l’heure du rappel de dette',
    debtsPendingNote: 'Préférences enregistrées — actives dès l’ajout du module des dettes.',

    dailyReminderToggleLabel: 'Rappel quotidien le soir pour noter les dépenses',
    dailyReminderTimeLabel: 'Heure du rappel quotidien',
    dailyReminderNotifTitle: 'Rappel quotidien',
    dailyReminderNotifBody: 'Pensez à enregistrer vos dépenses du jour.',
    weeklySummaryToggleLabel: 'Résumé hebdomadaire — dépenses de la semaine',
    weeklySummaryNotifTitle: 'Résumé hebdomadaire',
    weeklySummaryNotifBody: (expense, income) =>
      `Dépenses : ${expense} | Revenus : ${income}.`,
    monthlySummaryToggleLabel: 'Résumé mensuel — dépenses du mois',
    monthlySummaryNotifTitle: 'Résumé mensuel',
    monthlySummaryNotifBody: (expense, income) =>
      `Dépenses : ${expense} | Revenus : ${income}.`,
    scheduledNote:
      'Note : les rappels et résumés s’affichent lorsque l’app est ouverte dans le navigateur.',

    pinChangedToggleLabel: 'Quand je change mon code PIN',
    pinChangedNotifTitle: 'Code PIN modifié',
    pinChangedNotifBody: 'Votre code de sécurité a été mis à jour.',
    newDeviceToggleLabel: 'Connexion depuis un nouvel appareil',
    newDevicePendingNote: 'Préférence enregistrée — nécessite un compte cloud multi-appareils.',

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
    fcmExpenseQueuedHint: 'Autorisez les notifications pour recevoir cette alerte.',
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
      'Enable Firebase notifications to receive your chosen alerts in-app and on your phone.',
    promptAllowBtn: 'Allow notifications',
    promptLaterBtn: 'Later',
    promptBlockedToast: 'Notifications are blocked in your browser. Enable them in site settings.',
    promptGrantedToast: 'Notifications enabled ✅',
    promptUnsupportedToast: 'Browser notifications unsupported — showing in-app alerts instead.',
    testBtn: 'Test notification now',
    testTitle: 'My Financial Plan',
    testBody: 'Firebase notifications work! Choose your alerts below.',
    testSentToast: 'Test notification sent',
    blockedNote: 'Browser notifications are currently blocked. Allow them in your browser settings.',
    notificationsSubtitleSimple:
      'Every alert has its own switch — shown in-app + Push Notification.',

    groupTransactions: 'Expenses & Income',
    groupBudgetGoals: 'Budget & Savings Goals',
    groupDebts: 'Debts',
    groupSchedules: 'Reminders & Summaries',
    groupSecurity: 'Security',

    newExpenseToggleLabel: 'When adding a new expense',
    newExpenseNotifTitle: 'New expense added',
    newIncomeToggleLabel: 'When adding new income',
    newIncomeNotifTitle: 'New income added',
    deleteEntryToggleLabel: 'When deleting an expense or income',
    deleteExpenseNotifTitle: 'Expense deleted',
    deleteIncomeNotifTitle: 'Income deleted',
    editEntryToggleLabel: 'When editing an expense or income',
    editExpenseNotifTitle: 'Expense updated',
    largeExpenseToggleLabel: 'On a large expense',
    largeExpenseThresholdLabel: 'Large expense threshold',
    largeExpenseNotifTitle: 'Large expense alert',
    largeExpenseNotifBody: (title, amount, threshold) =>
      `${title}: ${amount} spent (above ${threshold}).`,

    budgetNearToggleLabel: 'When reaching 80% of budget',
    budgetNearNotifTitle: '80% of budget reached',
    budgetNearNotifBody: (cat, pct, spent, planned) =>
      `${cat}: ${pct}% (${spent} of ${planned}).`,
    budgetExceededToggleLabel: 'When exceeding budget',
    budgetExceededNotifTitle: 'Budget exceeded',
    budgetExceededNotifBody: (cat, spent, planned) =>
      `${cat}: ${spent} spent over ${planned}.`,
    goalReachedToggleLabel: 'When reaching a savings goal',
    goalReachedNotifTitle: 'Goal reached!',
    goalReachedNotifBody: (name) => `Savings challenge completed: ${name}.`,
    goalNearToggleLabel: 'When nearing a savings goal',
    goalNearNotifTitle: 'Almost at your savings goal',
    goalNearNotifBody: (name, pct) => `${name}: ${pct}% reached.`,

    debtAddedToggleLabel: 'When adding a new debt',
    debtPaidToggleLabel: 'When paying off a debt',
    debtReminderToggleLabel: 'When a debt reminder is due',
    debtsPendingNote: 'Saved — debt alerts activate once a debts section is added.',

    dailyReminderToggleLabel: 'Daily evening reminder to log expenses',
    dailyReminderTimeLabel: 'Daily reminder time',
    dailyReminderNotifTitle: 'Daily reminder',
    dailyReminderNotifBody: 'Don’t forget to log today’s expenses.',
    weeklySummaryToggleLabel: 'Weekly summary — spent this week',
    weeklySummaryNotifTitle: 'Weekly summary',
    weeklySummaryNotifBody: (expense, income) =>
      `Spent: ${expense} | Income: ${income}.`,
    monthlySummaryToggleLabel: 'Monthly summary — spent this month',
    monthlySummaryNotifTitle: 'Monthly summary',
    monthlySummaryNotifBody: (expense, income) =>
      `Spent: ${expense} | Income: ${income}.`,
    scheduledNote:
      'Note: daily reminders and summaries trigger while the app is open in your browser.',

    pinChangedToggleLabel: 'When changing my PIN code',
    pinChangedNotifTitle: 'PIN code changed',
    pinChangedNotifBody: 'Your security PIN was updated.',
    newDeviceToggleLabel: 'When signing in from a new device',
    newDevicePendingNote: 'Saved — requires a cloud account across devices.',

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
    fcmExpenseQueuedHint: 'Allow notifications now to receive this alert.',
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
      'Activa las notificaciones de Firebase para recibir tus alertas en la app y en el teléfono.',
    promptAllowBtn: 'Permitir',
    promptLaterBtn: 'Más tarde',
    promptBlockedToast: 'Notificaciones bloqueadas en el navegador. Actívalas en ajustes del sitio.',
    promptGrantedToast: 'Notificaciones activadas ✅',
    promptUnsupportedToast: 'El navegador no admite alertas externas; se mostrarán dentro de la app.',
    testBtn: 'Probar notificación ahora',
    testTitle: 'Mi Programa Financiero',
    testBody: '¡Firebase funciona! Elige tus alertas abajo.',
    testSentToast: 'Notificación de prueba enviada',
    blockedNote: 'Las notificaciones están bloqueadas. Permítelas en los ajustes del navegador.',
    notificationsSubtitleSimple:
      'Cada alerta tiene su propio botón — dentro de la app + Push.',

    groupTransactions: 'Gastos e ingresos',
    groupBudgetGoals: 'Presupuesto y objetivos',
    groupDebts: 'Deudas',
    groupSchedules: 'Recordatorios y resúmenes',
    groupSecurity: 'Seguridad',

    newExpenseToggleLabel: 'Al añadir un nuevo gasto',
    newExpenseNotifTitle: 'Nuevo gasto registrado',
    newIncomeToggleLabel: 'Al añadir un nuevo ingreso',
    newIncomeNotifTitle: 'Nuevo ingreso registrado',
    deleteEntryToggleLabel: 'Al eliminar un gasto o ingreso',
    deleteExpenseNotifTitle: 'Gasto eliminado',
    deleteIncomeNotifTitle: 'Ingreso eliminado',
    editEntryToggleLabel: 'Al editar un gasto o ingreso',
    editExpenseNotifTitle: 'Gasto actualizado',
    largeExpenseToggleLabel: 'Al registrar un gasto grande',
    largeExpenseThresholdLabel: 'Límite de gasto grande',
    largeExpenseNotifTitle: 'Gasto grande',
    largeExpenseNotifBody: (title, amount, threshold) =>
      `${title}: ${amount} gastados (más de ${threshold}).`,

    budgetNearToggleLabel: 'Al llegar al 80% del presupuesto',
    budgetNearNotifTitle: '80% del presupuesto alcanzado',
    budgetNearNotifBody: (cat, pct, spent, planned) =>
      `${cat}: ${pct}% (${spent} de ${planned}).`,
    budgetExceededToggleLabel: 'Al superar el presupuesto',
    budgetExceededNotifTitle: 'Presupuesto superado',
    budgetExceededNotifBody: (cat, spent, planned) =>
      `${cat}: ${spent} gastados sobre ${planned}.`,
    goalReachedToggleLabel: 'Al alcanzar un objetivo de ahorro',
    goalReachedNotifTitle: '¡Objetivo cumplido!',
    goalReachedNotifBody: (name) => `Reto de ahorro completado: ${name}.`,
    goalNearToggleLabel: 'Al acercarme a un objetivo de ahorro',
    goalNearNotifTitle: 'Cerca de tu objetivo',
    goalNearNotifBody: (name, pct) => `${name}: ${pct}%.`,

    debtAddedToggleLabel: 'Al añadir una nueva deuda',
    debtPaidToggleLabel: 'Al pagar una deuda',
    debtReminderToggleLabel: 'A la hora del recordatorio de deuda',
    debtsPendingNote: 'Guardado — se activará cuando exista el módulo de deudas.',

    dailyReminderToggleLabel: 'Recordatorio diario por la noche para anotar gastos',
    dailyReminderTimeLabel: 'Hora del recordatorio diario',
    dailyReminderNotifTitle: 'Recordatorio diario',
    dailyReminderNotifBody: 'No olvides registrar los gastos de hoy.',
    weeklySummaryToggleLabel: 'Resumen semanal — cuánto gasté esta semana',
    weeklySummaryNotifTitle: 'Resumen semanal',
    weeklySummaryNotifBody: (expense, income) =>
      `Gastos: ${expense} | Ingresos: ${income}.`,
    monthlySummaryToggleLabel: 'Resumen mensual — cuánto gasté este mes',
    monthlySummaryNotifTitle: 'Resumen mensual',
    monthlySummaryNotifBody: (expense, income) =>
      `Gastos: ${expense} | Ingresos: ${income}.`,
    scheduledNote:
      'Nota: los recordatorios y resúmenes se envían con la app abierta en el navegador.',

    pinChangedToggleLabel: 'Al cambiar mi código PIN',
    pinChangedNotifTitle: 'Código PIN cambiado',
    pinChangedNotifBody: 'Tu PIN de seguridad ha sido actualizado.',
    newDeviceToggleLabel: 'Al entrar desde un dispositivo nuevo',
    newDevicePendingNote: 'Guardado — requiere cuenta en la nube entre dispositivos.',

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
    fcmExpenseQueuedHint: 'Permite las notificaciones ahora para recibir esta alerta.',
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
