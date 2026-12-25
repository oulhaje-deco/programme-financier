import { AppLanguage, CurrencyCode } from '../types';

export interface LanguageOption {
  code: AppLanguage;
  label: string;
  shortLabel: string;
  dir: 'rtl' | 'ltr';
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'ar-ma', label: 'العربية (الدارجة)', shortLabel: 'الدارجة', dir: 'rtl' },
  { code: 'ar', label: 'العربية الفصحى', shortLabel: 'العربية', dir: 'rtl' },
  { code: 'fr', label: 'Français', shortLabel: 'FR', dir: 'ltr' },
  { code: 'en', label: 'English', shortLabel: 'EN', dir: 'ltr' },
  { code: 'es', label: 'Español', shortLabel: 'ES', dir: 'ltr' },
];

export function getLanguageDir(lang: AppLanguage): 'rtl' | 'ltr' {
  return lang === 'ar-ma' || lang === 'ar' ? 'rtl' : 'ltr';
}

export function getCurrencySymbol(currency: CurrencyCode, lang: AppLanguage): string {
  if (currency === 'EUR') return '€';
  if (currency === 'USD') return '$';
  if (lang === 'ar-ma' || lang === 'ar') return 'درهم';
  return 'DH';
}

export interface TranslationDict {
  appName: string;
  appTagline: string;
  back: string;
  close: string;
  cancel: string;
  confirm: string;
  save: string;
  on: string;
  off: string;
  navIncomeTab: string;
  navWalletsTab: string;
  navAlertsBtn: string;
  navSettings: string;
  hideAmounts: string;
  showAmounts: string;
  sidebar: {
    income: string;
    incomeSub: string;
    wallets: string;
    walletsSub: string;
    split: string;
    splitSub: string;
    expenses: string;
    expensesSub: string;
    reports: string;
    reportsSub: string;
    reality: string;
    realitySub: string;
    savings: string;
    savingsSub: string;
    alerts: string;
    alertsSub: string;
    alertSettings: string;
    alertSettingsSub: string;
    settings: string;
    settingsSub: string;
  };
  mobileTabs: {
    income: string;
    split: string;
    expenses: string;
    reports: string;
    savings: string;
  };
  settings: {
    eyebrow: string;
    title: string;
    languageTitle: string;
    languageSubtitle: string;
    notificationsTitle: string;
    notificationsSubtitle: string;
    notificationsMaster: string;
    notifyNewIncome: string;
    notifyLargeExpense: string;
    largeExpenseThreshold: string;
    notifyMonthStart: string;
    reminderTime: string;
    securityTitle: string;
    securitySubtitle: string;
    pinLock: string;
    pinSet: string;
    pinChange: string;
    pinDisable: string;
    pinEnterNew: string;
    pinConfirmNew: string;
    pinPlaceholder: string;
    pinMismatch: string;
    pinInvalid: string;
    pinSaved: string;
    pinDisabledMsg: string;
    biometricLock: string;
    biometricUnsupported: string;
    biometricEnableFirstPin: string;
    biometricEnabledMsg: string;
    biometricDisabledMsg: string;
    biometricFailedMsg: string;
    hideAmountsLabel: string;
    hideAmountsDesc: string;
    autoLockLabel: string;
    autoLockDesc: string;
    lockNow: string;
    backupTitle: string;
    backupSubtitle: string;
    downloadBackup: string;
    restoreBackup: string;
    googleDriveNote: string;
    weeklyAutoBackup: string;
    weeklyAutoBackupDesc: string;
    lastBackupLabel: string;
    noBackupYet: string;
    backupSavedMsg: string;
    backupRestoreError: string;
    prefsTitle: string;
    prefsSubtitle: string;
    currencyLabel: string;
    currencyMAD: string;
    currencyEUR: string;
    currencyUSD: string;
    themeLabel: string;
    themeLight: string;
    themeDark: string;
    themeAuto: string;
    themeDarkStart: string;
    themeDarkEnd: string;
    themeFollowSystem: string;
    themeFollowSystemDesc: string;
    themeNowDark: string;
    themeNowLight: string;
    themeToggleQuick: string;
    dangerTitle: string;
    dangerDesc: string;
    resetAll: string;
    resetConfirm: string;
    aboutTitle: string;
    aboutNameLabel: string;
    aboutVersionLabel: string;
    aboutStorageNote: string;
    monthReminderAlert: string;
    largeExpenseAlert: string;
    newIncomeAlert: string;
  };
  lock: {
    title: string;
    subtitle: string;
    wrongPin: string;
    useBiometric: string;
    unlockBtn: string;
    deleteKey: string;
  };
}

const AR_MA: TranslationDict = {
  appName: 'برنامجي المالي',
  appTagline: 'إدارة الدخل المتغير للعمل الحر',
  back: 'رجوع',
  close: 'إغلاق',
  cancel: 'إلغاء',
  confirm: 'تأكيد',
  save: 'حفظ',
  on: 'مفعّل',
  off: 'متوقف',
  navIncomeTab: 'المداخيل',
  navWalletsTab: 'شحال عندي؟',
  navAlertsBtn: 'التنبيهات',
  navSettings: 'الإعدادات',
  hideAmounts: 'إخفاء المبالغ',
  showAmounts: 'إظهار المبالغ',
  sidebar: {
    income: 'الدخل المتغير',
    incomeSub: 'شحال دخلت اليوم؟',
    wallets: 'شحال عندي؟',
    walletsSub: 'المحافظ والتحويل',
    split: 'تقسيم الدخل',
    splitSub: 'فين غادي يمشي دخلي؟',
    expenses: 'النفقات اليومية',
    expensesSub: 'شنو صرفت اليوم؟',
    reports: 'التقارير',
    reportsSub: 'واش غادي مزيان؟',
    reality: 'النتيجة الحقيقية',
    realitySub: 'المخطط مقابل الواقع',
    savings: 'صفحة الادخار',
    savingsSub: 'التحديات والجدول',
    alerts: 'تنبيهات WhatsApp',
    alertsSub: 'الرسائل والإعدادات',
    alertSettings: 'إعدادات التنبيهات',
    alertSettingsSub: 'روابط WhatsApp التلقائية',
    settings: 'الإعدادات',
    settingsSub: 'اللغة، الأمان والمظهر',
  },
  mobileTabs: {
    income: 'الدخل',
    split: 'التقسيم',
    expenses: 'النفقات',
    reports: 'التقارير',
    savings: 'الادخار',
  },
  settings: {
    eyebrow: 'التخصيص · الحماية والنسخ الاحتياطي',
    title: 'الإعدادات',
    languageTitle: 'اللغة',
    languageSubtitle: 'ختار اللغة ديال التطبيق، وكيتبدل كلشي فـ البلاصة.',
    notificationsTitle: 'التنبيهات',
    notificationsSubtitle: 'تحكم فـ الإشعارات والتذكيرات المهمة ديال فلوسك.',
    notificationsMaster: 'تشغيل / طفي التنبيهات',
    notifyNewIncome: 'تنبيه ملي يدخل مدخول جديد',
    notifyLargeExpense: 'تنبيه ملي يخرج مصروف كبير',
    largeExpenseThreshold: 'الحد ديال المصروف الكبير',
    notifyMonthStart: 'تنبيه فـ أول الشهر يفكرني ندير التقسيم',
    reminderTime: 'الوقت ديال التنبيه',
    securityTitle: 'الأمان والخصوصية',
    securitySubtitle: 'احمي حسابك بكود سري، بصمة، أو إخفاء المبالغ قدام الناس.',
    pinLock: 'قفل التطبيق بكود PIN',
    pinSet: 'تعيين كود PIN',
    pinChange: 'تغيير الكود',
    pinDisable: 'إلغاء القفل',
    pinEnterNew: 'دخل كود من 4 أرقام',
    pinConfirmNew: 'عاود أكد الكود',
    pinPlaceholder: '••••',
    pinMismatch: 'الكودين ما متطابقينش، عاود جرب',
    pinInvalid: 'عافاك دخل 4 أرقام بالضبط',
    pinSaved: 'تم تفعيل قفل التطبيق بكود PIN',
    pinDisabledMsg: 'تم إلغاء قفل PIN',
    biometricLock: 'القفل بالبصمة',
    biometricUnsupported: 'هاد الجهاز ولا المتصفح ما كيدعمش البصمة دابا.',
    biometricEnableFirstPin: 'فعّل كود PIN أولاً باش تقدر تزيد البصمة كطريقة سريعة.',
    biometricEnabledMsg: 'تم تفعيل فتح التطبيق بالبصمة',
    biometricDisabledMsg: 'تم إلغاء فتح التطبيق بالبصمة',
    biometricFailedMsg: 'ما قدرناش نفعلو البصمة دابا، جرب مرة أخرى.',
    hideAmountsLabel: 'إخفاء المبالغ (****)',
    hideAmountsDesc: 'كيخفي جميع الأرقام فـ التطبيق ملي تكون مع الناس.',
    autoLockLabel: 'قفل تلقائي ملي نخرج من التطبيق',
    autoLockDesc: 'كيتقفل التطبيق بوحدو ملي كتسدو أو كتبدل التطبيق.',
    lockNow: 'قفل التطبيق دابا',
    backupTitle: 'النسخة الاحتياطية',
    backupSubtitle: 'حفظ بياناتك فـ ملف على تليفونك واسترجعها فـ أي وقت.',
    downloadBackup: 'تحميل نسخة احتياطية',
    restoreBackup: 'استعادة نسخة',
    googleDriveNote: 'المزامنة مع Google Drive ما مفعلاش بناءً على اختيارك؛ النسخة كتتحفظ بأمان فـ جهازك كملف JSON.',
    weeklyAutoBackup: 'حفظ تلقائي كل أسبوع',
    weeklyAutoBackupDesc: 'التطبيق كيدير نسخة داخلية أوتوماتيك كل 7 أيام فـ هاد الجهاز.',
    lastBackupLabel: 'تاريخ آخر نسخة احتياطية',
    noBackupYet: 'مازال ما خديتي حتى نسخة احتياطية',
    backupSavedMsg: 'تم تحميل النسخة الاحتياطية وحفظ التاريخ',
    backupRestoreError: 'هاد الملف ما صحيحش، اختار نسخة احتياطية صالحة',
    prefsTitle: 'تفضيلات التطبيق',
    prefsSubtitle: 'بدّل العملة والمظهر حسب اللي كيريحك.',
    currencyLabel: 'العملة',
    currencyMAD: 'درهم (MAD)',
    currencyEUR: 'أورو (€)',
    currencyUSD: 'دولار ($)',
    themeLabel: 'المظهر',
    themeLight: 'فاتح',
    themeDark: 'مظلم',
    themeAuto: 'تلقائي',
    themeDarkStart: 'منين يبدا الوضع المظلم',
    themeDarkEnd: 'منين يسالي و يرجع فاتح',
    themeFollowSystem: 'على حساب نظام الهاتف',
    themeFollowSystemDesc: 'إلا كان الهاتف مظلم، التطبيق يولي مظلم بوحدو.',
    themeNowDark: 'الوضع الحالي: مظلم',
    themeNowLight: 'الوضع الحالي: فاتح',
    themeToggleQuick: 'تبديل المظهر فاتح / مظلم',
    dangerTitle: 'مسح جميع البيانات',
    dangerDesc: 'هاد العملية كتمسح المداخيل، النفقات، المحافظ والتحديات من هاد الجهاز نهائياً.',
    resetAll: 'مسح جميع البيانات',
    resetConfirm: 'تأكيد المسح الكامل',
    aboutTitle: 'حول التطبيق',
    aboutNameLabel: 'اسم التطبيق',
    aboutVersionLabel: 'النسخة',
    aboutStorageNote: 'جميع بياناتك محفوظة محلياً فـ جهازك وخدام حتى بدون انترنت.',
    monthReminderAlert: 'بداية شهر جديد! ما تنساش تقسّم الدخل ديالك.',
    largeExpenseAlert: 'تنبيه مصروف كبير:',
    newIncomeAlert: 'دخل ليك مدخول جديد:',
  },
  lock: {
    title: 'برنامجي المالي مقفول',
    subtitle: 'دخل كود PIN باش تفتح التطبيق',
    wrongPin: 'الكود غلط، عاود جرب',
    useBiometric: 'فتح بالبصمة',
    unlockBtn: 'فتح',
    deleteKey: 'مسح',
  },
};

const AR: TranslationDict = {
  appName: 'برنامجي المالي',
  appTagline: 'إدارة الدخل المتغير للعمل الحر',
  back: 'رجوع',
  close: 'إغلاق',
  cancel: 'إلغاء',
  confirm: 'تأكيد',
  save: 'حفظ',
  on: 'مفعّل',
  off: 'متوقف',
  navIncomeTab: 'المداخيل',
  navWalletsTab: 'شحال عندي؟',
  navAlertsBtn: 'التنبيهات',
  navSettings: 'الإعدادات',
  hideAmounts: 'إخفاء المبالغ',
  showAmounts: 'إظهار المبالغ',
  sidebar: {
    income: 'الدخل المتغير',
    incomeSub: 'كم دخلت اليوم؟',
    wallets: 'شحال عندي؟',
    walletsSub: 'المحافظ والتحويل',
    split: 'تقسيم الدخل',
    splitSub: 'أين سيذهب دخلي؟',
    expenses: 'النفقات اليومية',
    expensesSub: 'ماذا أنفقت اليوم؟',
    reports: 'التقارير',
    reportsSub: 'هل أسير بشكل جيد؟',
    reality: 'النتيجة الحقيقية',
    realitySub: 'المخطط مقابل الواقع',
    savings: 'صفحة الادخار',
    savingsSub: 'التحديات والجدول',
    alerts: 'تنبيهات WhatsApp',
    alertsSub: 'الرسائل والإعدادات',
    alertSettings: 'إعدادات التنبيهات',
    alertSettingsSub: 'روابط WhatsApp التلقائية',
    settings: 'الإعدادات',
    settingsSub: 'اللغة، الأمان والمظهر',
  },
  mobileTabs: {
    income: 'الدخل',
    split: 'التقسيم',
    expenses: 'النفقات',
    reports: 'التقارير',
    savings: 'الادخار',
  },
  settings: {
    eyebrow: 'التخصيص · الحماية والنسخ الاحتياطي',
    title: 'الإعدادات',
    languageTitle: 'اللغة',
    languageSubtitle: 'اختر لغة التطبيق وسيتم التحديث فوراً.',
    notificationsTitle: 'التنبيهات',
    notificationsSubtitle: 'تحكم في الإشعارات والتذكيرات المالية المهمة.',
    notificationsMaster: 'تشغيل / إيقاف التنبيهات',
    notifyNewIncome: 'تنبيه عند تسجيل دخل جديد',
    notifyLargeExpense: 'تنبيه عند تسجيل مصروف كبير',
    largeExpenseThreshold: 'حد المصروف الكبير',
    notifyMonthStart: 'تذكير في بداية الشهر لتقسيم الدخل',
    reminderTime: 'وقت التنبيه',
    securityTitle: 'الأمان والخصوصية',
    securitySubtitle: 'احمِ بياناتك برمز PIN أو البصمة أو إخفاء المبالغ.',
    pinLock: 'قفل التطبيق برمز PIN',
    pinSet: 'تعيين رمز PIN',
    pinChange: 'تغيير الرمز',
    pinDisable: 'إلغاء القفل',
    pinEnterNew: 'أدخل رمزاً من 4 أرقام',
    pinConfirmNew: 'أعد تأكيد الرمز',
    pinPlaceholder: '••••',
    pinMismatch: 'الرمزان غير متطابقين',
    pinInvalid: 'يرجى إدخال 4 أرقام فقط',
    pinSaved: 'تم تفعيل القفل برمز PIN',
    pinDisabledMsg: 'تم إلغاء القفل برمز PIN',
    biometricLock: 'القفل بالبصمة',
    biometricUnsupported: 'هذا الجهاز أو المتصفح لا يدعم البصمة حالياً.',
    biometricEnableFirstPin: 'فعّل رمز PIN أولاً لإضافة البصمة.',
    biometricEnabledMsg: 'تم تفعيل الفتح بالبصمة',
    biometricDisabledMsg: 'تم إلغاء الفتح بالبصمة',
    biometricFailedMsg: 'تعذر تفعيل البصمة حالياً.',
    hideAmountsLabel: 'إخفاء المبالغ (****)',
    hideAmountsDesc: 'يخفي جميع الأرقام المالية عند التواجد مع الآخرين.',
    autoLockLabel: 'قفل تلقائي عند الخروج من التطبيق',
    autoLockDesc: 'يقفل التطبيق تلقائياً عند مغادرة الصفحة أو إغلاقها.',
    lockNow: 'قفل التطبيق الآن',
    backupTitle: 'النسخة الاحتياطية',
    backupSubtitle: 'احفظ بياناتك في ملف على جهازك واستعدها في أي وقت.',
    downloadBackup: 'تحميل نسخة احتياطية',
    restoreBackup: 'استعادة نسخة',
    googleDriveNote: 'المزامنة مع Google Drive غير مفعّلة بناءً على اختيارك؛ يتم حفظ النسخ الاحتياطية محلياً كملف JSON.',
    weeklyAutoBackup: 'حفظ تلقائي كل أسبوع',
    weeklyAutoBackupDesc: 'ينشئ التطبيق نسخة احتياطية داخلية كل 7 أيام.',
    lastBackupLabel: 'تاريخ آخر نسخة احتياطية',
    noBackupYet: 'لم يتم إنشاء أي نسخة احتياطية بعد',
    backupSavedMsg: 'تم تحميل النسخة الاحتياطية بنجاح',
    backupRestoreError: 'الملف غير صالح، يرجى اختيار نسخة احتياطية صحيحة',
    prefsTitle: 'تفضيلات التطبيق',
    prefsSubtitle: 'اختر العملة والمظهر المناسبين لك.',
    currencyLabel: 'العملة',
    currencyMAD: 'درهم (MAD)',
    currencyEUR: 'يورو (€)',
    currencyUSD: 'دولار ($)',
    themeLabel: 'المظهر',
    themeLight: 'فاتح',
    themeDark: 'داكن',
    themeAuto: 'تلقائي',
    themeDarkStart: 'بداية الوضع الداكن',
    themeDarkEnd: 'نهاية الوضع الداكن والعودة للفاتح',
    themeFollowSystem: 'حسب نظام الهاتف',
    themeFollowSystemDesc: 'إذا كان الهاتف داكناً يصبح التطبيق داكناً تلقائياً.',
    themeNowDark: 'الوضع الحالي: داكن',
    themeNowLight: 'الوضع الحالي: فاتح',
    themeToggleQuick: 'تبديل المظهر فاتح / داكن',
    dangerTitle: 'مسح جميع البيانات',
    dangerDesc: 'يمسح هذا الإجراء جميع السجلات والمحافظ والتحديات من هذا الجهاز نهائياً.',
    resetAll: 'مسح جميع البيانات',
    resetConfirm: 'تأكيد المسح الكامل',
    aboutTitle: 'حول التطبيق',
    aboutNameLabel: 'اسم التطبيق',
    aboutVersionLabel: 'الإصدار',
    aboutStorageNote: 'جميع بياناتك محفوظة محلياً وتعمل دون الحاجة إلى إنترنت.',
    monthReminderAlert: 'بداية شهر جديد! لا تنسَ تقسيم دخلك.',
    largeExpenseAlert: 'تنبيه مصروف كبير:',
    newIncomeAlert: 'تم تسجيل دخل جديد:',
  },
  lock: {
    title: 'التطبيق مقفول',
    subtitle: 'أدخل رمز PIN للفتح',
    wrongPin: 'الرمز غير صحيح',
    useBiometric: 'الفتح بالبصمة',
    unlockBtn: 'فتح',
    deleteKey: 'مسح',
  },
};

const FR: TranslationDict = {
  appName: 'Mon App Finances',
  appTagline: 'Gestion des revenus variables',
  back: 'Retour',
  close: 'Fermer',
  cancel: 'Annuler',
  confirm: 'Confirmer',
  save: 'Enregistrer',
  on: 'Activé',
  off: 'Désactivé',
  navIncomeTab: 'Revenus',
  navWalletsTab: 'Mes soldes',
  navAlertsBtn: 'Alertes',
  navSettings: 'Paramètres',
  hideAmounts: 'Masquer les montants',
  showAmounts: 'Afficher les montants',
  sidebar: {
    income: 'Revenus variables',
    incomeSub: 'Combien aujourd’hui ?',
    wallets: 'Mes soldes',
    walletsSub: 'Portefeuilles & virements',
    split: 'Répartition',
    splitSub: 'Où va mon revenu ?',
    expenses: 'Dépenses',
    expensesSub: 'Qu’ai-je dépensé ?',
    reports: 'Rapports',
    reportsSub: 'Suis-je sur la bonne voie ?',
    reality: 'Bilan réel',
    realitySub: 'Prévu vs Réel',
    savings: 'Épargne',
    savingsSub: 'Défis & grille',
    alerts: 'Alertes WhatsApp',
    alertsSub: 'Messages & réglages',
    alertSettings: 'Réglages des alertes',
    alertSettingsSub: 'Liens wa.me automatiques',
    settings: 'Paramètres',
    settingsSub: 'Langue, sécurité & thème',
  },
  mobileTabs: {
    income: 'Revenus',
    split: 'Partage',
    expenses: 'Dépenses',
    reports: 'Rapports',
    savings: 'Épargne',
  },
  settings: {
    eyebrow: 'Personnalisation · Sécurité & Sauvegarde',
    title: 'Paramètres',
    languageTitle: 'Langue',
    languageSubtitle: 'Choisissez la langue de l’application, tout change instantanément.',
    notificationsTitle: 'Notifications',
    notificationsSubtitle: 'Gérez vos rappels et alertes financières.',
    notificationsMaster: 'Activer / désactiver les notifications',
    notifyNewIncome: 'Alerte à chaque nouveau revenu',
    notifyLargeExpense: 'Alerte lors d’une grosse dépense',
    largeExpenseThreshold: 'Seuil de grosse dépense',
    notifyMonthStart: 'Rappel de répartition en début de mois',
    reminderTime: 'Heure du rappel',
    securityTitle: 'Sécurité et confidentialité',
    securitySubtitle: 'Protégez vos données avec un code PIN, la biométrie ou le mode discret.',
    pinLock: 'Verrouiller avec un code PIN',
    pinSet: 'Définir un PIN',
    pinChange: 'Changer le PIN',
    pinDisable: 'Désactiver le PIN',
    pinEnterNew: 'Entrez un code à 4 chiffres',
    pinConfirmNew: 'Confirmez le code',
    pinPlaceholder: '••••',
    pinMismatch: 'Les deux codes ne correspondent pas',
    pinInvalid: 'Veuillez entrer exactement 4 chiffres',
    pinSaved: 'Verrouillage PIN activé',
    pinDisabledMsg: 'Verrouillage PIN désactivé',
    biometricLock: 'Déverrouillage biométrique',
    biometricUnsupported: 'Cet appareil ou navigateur ne prend pas en charge la biométrie.',
    biometricEnableFirstPin: 'Activez d’abord un code PIN avant la biométrie.',
    biometricEnabledMsg: 'Biométrie activée',
    biometricDisabledMsg: 'Biométrie désactivée',
    biometricFailedMsg: 'Impossible d’activer la biométrie.',
    hideAmountsLabel: 'Masquer les montants (****)',
    hideAmountsDesc: 'Cache tous les chiffres lorsque vous êtes en public.',
    autoLockLabel: 'Verrouillage auto en quittant l’app',
    autoLockDesc: 'Verrouille automatiquement l’application dès qu’elle passe en arrière-plan.',
    lockNow: 'Verrouiller maintenant',
    backupTitle: 'Sauvegarde',
    backupSubtitle: 'Téléchargez une copie de vos données et restaurez-les à tout moment.',
    downloadBackup: 'Télécharger une sauvegarde',
    restoreBackup: 'Restaurer une sauvegarde',
    googleDriveNote: 'La synchronisation Google Drive est désactivée selon votre choix ; les sauvegardes restent stockées en fichier JSON sur votre appareil.',
    weeklyAutoBackup: 'Sauvegarde auto hebdomadaire',
    weeklyAutoBackupDesc: 'Enregistre une copie locale automatique tous les 7 jours.',
    lastBackupLabel: 'Dernière sauvegarde',
    noBackupYet: 'Aucune sauvegarde créée pour le moment',
    backupSavedMsg: 'Sauvegarde téléchargée avec succès',
    backupRestoreError: 'Fichier invalide, choisissez une sauvegarde JSON valide',
    prefsTitle: 'Préférences',
    prefsSubtitle: 'Changez la devise et le thème selon vos préférences.',
    currencyLabel: 'Devise',
    currencyMAD: 'Dirham (MAD)',
    currencyEUR: 'Euro (€)',
    currencyUSD: 'Dollar ($)',
    themeLabel: 'Apparence',
    themeLight: 'Clair',
    themeDark: 'Sombre',
    themeAuto: 'Automatique',
    themeDarkStart: 'Début du mode sombre',
    themeDarkEnd: 'Fin et retour au mode clair',
    themeFollowSystem: 'Selon le système du téléphone',
    themeFollowSystemDesc: 'Si le téléphone est sombre, l’application suit automatiquement.',
    themeNowDark: 'Actuel : sombre',
    themeNowLight: 'Actuel : clair',
    themeToggleQuick: 'Changer thème clair / sombre',
    dangerTitle: 'Effacer toutes les données',
    dangerDesc: 'Supprime définitivement tous les revenus, dépenses, portefeuilles et défis de cet appareil.',
    resetAll: 'Tout effacer',
    resetConfirm: 'Confirmer la suppression',
    aboutTitle: 'À propos',
    aboutNameLabel: 'Nom de l’application',
    aboutVersionLabel: 'Version',
    aboutStorageNote: 'Toutes vos données sont enregistrées localement et fonctionnent hors ligne.',
    monthReminderAlert: 'Nouveau mois ! Pensez à répartir vos revenus.',
    largeExpenseAlert: 'Alerte grosse dépense :',
    newIncomeAlert: 'Nouveau revenu enregistré :',
  },
  lock: {
    title: 'Application verrouillée',
    subtitle: 'Entrez votre code PIN pour déverrouiller',
    wrongPin: 'Code PIN incorrect',
    useBiometric: 'Déverrouiller avec empreinte',
    unlockBtn: 'Ouvrir',
    deleteKey: 'Effacer',
  },
};

const EN: TranslationDict = {
  appName: 'My Finance App',
  appTagline: 'Variable income manager',
  back: 'Back',
  close: 'Close',
  cancel: 'Cancel',
  confirm: 'Confirm',
  save: 'Save',
  on: 'On',
  off: 'Off',
  navIncomeTab: 'Income',
  navWalletsTab: 'My Balances',
  navAlertsBtn: 'Alerts',
  navSettings: 'Settings',
  hideAmounts: 'Hide amounts',
  showAmounts: 'Show amounts',
  sidebar: {
    income: 'Variable Income',
    incomeSub: 'What came in today?',
    wallets: 'My Balances',
    walletsSub: 'Wallets & transfers',
    split: 'Income Split',
    splitSub: 'Where does it go?',
    expenses: 'Daily Expenses',
    expensesSub: 'What did I spend?',
    reports: 'Reports',
    reportsSub: 'Am I on track?',
    reality: 'Actual Results',
    realitySub: 'Planned vs Actual',
    savings: 'Savings',
    savingsSub: 'Challenges & grid',
    alerts: 'WhatsApp Alerts',
    alertsSub: 'Messages & options',
    alertSettings: 'Alert settings',
    alertSettingsSub: 'Automatic wa.me links',
    settings: 'Settings',
    settingsSub: 'Language, security & theme',
  },
  mobileTabs: {
    income: 'Income',
    split: 'Split',
    expenses: 'Expenses',
    reports: 'Reports',
    savings: 'Savings',
  },
  settings: {
    eyebrow: 'Preferences · Security & Backup',
    title: 'Settings',
    languageTitle: 'Language',
    languageSubtitle: 'Choose the app language and everything updates immediately.',
    notificationsTitle: 'Notifications',
    notificationsSubtitle: 'Control your financial alerts and reminders.',
    notificationsMaster: 'Enable / disable notifications',
    notifyNewIncome: 'Alert when new income arrives',
    notifyLargeExpense: 'Alert on large expense',
    largeExpenseThreshold: 'Large expense threshold',
    notifyMonthStart: 'Remind me to split at month start',
    reminderTime: 'Reminder time',
    securityTitle: 'Security & Privacy',
    securitySubtitle: 'Protect your app with a PIN, biometrics, or hidden amounts.',
    pinLock: 'Lock app with PIN',
    pinSet: 'Set PIN',
    pinChange: 'Change PIN',
    pinDisable: 'Disable PIN',
    pinEnterNew: 'Enter a 4-digit PIN',
    pinConfirmNew: 'Confirm PIN',
    pinPlaceholder: '••••',
    pinMismatch: 'PINs do not match',
    pinInvalid: 'Please enter exactly 4 digits',
    pinSaved: 'PIN lock enabled',
    pinDisabledMsg: 'PIN lock disabled',
    biometricLock: 'Biometric unlock',
    biometricUnsupported: 'Biometrics are not available on this device or browser.',
    biometricEnableFirstPin: 'Enable a PIN first before turning on biometrics.',
    biometricEnabledMsg: 'Biometric unlock enabled',
    biometricDisabledMsg: 'Biometric unlock disabled',
    biometricFailedMsg: 'Could not enable biometrics right now.',
    hideAmountsLabel: 'Hide amounts (****)',
    hideAmountsDesc: 'Replaces all amounts with **** when around other people.',
    autoLockLabel: 'Auto-lock when leaving the app',
    autoLockDesc: 'Locks the app automatically when you switch tabs or leave.',
    lockNow: 'Lock now',
    backupTitle: 'Backup',
    backupSubtitle: 'Save a full copy of your data locally and restore anytime.',
    downloadBackup: 'Download backup',
    restoreBackup: 'Restore backup',
    googleDriveNote: 'Google Drive sync is disabled per your choice; backups are saved safely as local JSON files on your device.',
    weeklyAutoBackup: 'Automatic weekly backup',
    weeklyAutoBackupDesc: 'Saves an internal snapshot on this device every 7 days.',
    lastBackupLabel: 'Last backup date',
    noBackupYet: 'No backup taken yet',
    backupSavedMsg: 'Backup downloaded successfully',
    backupRestoreError: 'Invalid file. Choose a valid JSON backup.',
    prefsTitle: 'App Preferences',
    prefsSubtitle: 'Customize your currency and appearance.',
    currencyLabel: 'Currency',
    currencyMAD: 'Dirham (MAD)',
    currencyEUR: 'Euro (€)',
    currencyUSD: 'Dollar ($)',
    themeLabel: 'Appearance',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeAuto: 'Auto',
    themeDarkStart: 'Dark mode starts at',
    themeDarkEnd: 'Back to light mode at',
    themeFollowSystem: 'Match phone system',
    themeFollowSystemDesc: 'Automatically turns dark when your phone uses dark mode.',
    themeNowDark: 'Currently: Dark',
    themeNowLight: 'Currently: Light',
    themeToggleQuick: 'Toggle light / dark theme',
    dangerTitle: 'Erase all data',
    dangerDesc: 'Permanently deletes all incomes, expenses, wallets, and challenges on this device.',
    resetAll: 'Erase all data',
    resetConfirm: 'Confirm erase all',
    aboutTitle: 'About',
    aboutNameLabel: 'App name',
    aboutVersionLabel: 'Version',
    aboutStorageNote: 'All data stays locally on your device and works offline.',
    monthReminderAlert: 'New month! Remember to split your income.',
    largeExpenseAlert: 'Large expense alert:',
    newIncomeAlert: 'New income added:',
  },
  lock: {
    title: 'App locked',
    subtitle: 'Enter your PIN to unlock',
    wrongPin: 'Incorrect PIN',
    useBiometric: 'Unlock with biometrics',
    unlockBtn: 'Unlock',
    deleteKey: 'Delete',
  },
};

const ES: TranslationDict = {
  appName: 'Mi App Financiera',
  appTagline: 'Gestión de ingresos variables',
  back: 'Volver',
  close: 'Cerrar',
  cancel: 'Cancelar',
  confirm: 'Confirmar',
  save: 'Guardar',
  on: 'Activado',
  off: 'Desactivado',
  navIncomeTab: 'Ingresos',
  navWalletsTab: 'Mis saldos',
  navAlertsBtn: 'Alertas',
  navSettings: 'Ajustes',
  hideAmounts: 'Ocultar importes',
  showAmounts: 'Mostrar importes',
  sidebar: {
    income: 'Ingresos variables',
    incomeSub: '¿Cuánto entró hoy?',
    wallets: 'Mis saldos',
    walletsSub: 'Carteras y transferencias',
    split: 'Reparto',
    splitSub: '¿Adónde va mi ingreso?',
    expenses: 'Gastos diarios',
    expensesSub: '¿En qué gasté hoy?',
    reports: 'Informes',
    reportsSub: '¿Voy por buen camino?',
    reality: 'Resultado real',
    realitySub: 'Previsto vs Real',
    savings: 'Ahorro',
    savingsSub: 'Retos y tabla',
    alerts: 'Alertas WhatsApp',
    alertsSub: 'Mensajes y opciones',
    alertSettings: 'Ajustes de alertas',
    alertSettingsSub: 'Enlaces wa.me automáticos',
    settings: 'Ajustes',
    settingsSub: 'Idioma, seguridad y tema',
  },
  mobileTabs: {
    income: 'Ingresos',
    split: 'Reparto',
    expenses: 'Gastos',
    reports: 'Informes',
    savings: 'Ahorro',
  },
  settings: {
    eyebrow: 'Preferencias · Seguridad y Copia',
    title: 'Ajustes',
    languageTitle: 'Idioma',
    languageSubtitle: 'Elige el idioma de la aplicación y todo cambia al instante.',
    notificationsTitle: 'Notificaciones',
    notificationsSubtitle: 'Controla tus alertas y recordatorios financieros.',
    notificationsMaster: 'Activar / desactivar notificaciones',
    notifyNewIncome: 'Alerta al registrar un nuevo ingreso',
    notifyLargeExpense: 'Alerta ante un gasto grande',
    largeExpenseThreshold: 'Límite de gasto grande',
    notifyMonthStart: 'Recordarme repartir al inicio de mes',
    reminderTime: 'Hora del recordatorio',
    securityTitle: 'Seguridad y privacidad',
    securitySubtitle: 'Protege tus datos con PIN, biometría o importes ocultos.',
    pinLock: 'Bloquear la app con PIN',
    pinSet: 'Configurar PIN',
    pinChange: 'Cambiar PIN',
    pinDisable: 'Desactivar PIN',
    pinEnterNew: 'Introduce un código de 4 dígitos',
    pinConfirmNew: 'Confirma el código',
    pinPlaceholder: '••••',
    pinMismatch: 'Los códigos no coinciden',
    pinInvalid: 'Introduce exactamente 4 dígitos',
    pinSaved: 'Bloqueo PIN activado',
    pinDisabledMsg: 'Bloqueo PIN desactivado',
    biometricLock: 'Desbloqueo biométrico',
    biometricUnsupported: 'La biometría no está disponible en este dispositivo.',
    biometricEnableFirstPin: 'Activa primero un PIN antes de usar la biometría.',
    biometricEnabledMsg: 'Biometría activada',
    biometricDisabledMsg: 'Biometría desactivada',
    biometricFailedMsg: 'No se pudo activar la biometría.',
    hideAmountsLabel: 'Ocultar importes (****)',
    hideAmountsDesc: 'Oculta todas las cifras cuando estás con otras personas.',
    autoLockLabel: 'Bloqueo automático al salir',
    autoLockDesc: 'Bloquea la app automáticamente al cambiar de pestaña o salir.',
    lockNow: 'Bloquear ahora',
    backupTitle: 'Copia de seguridad',
    backupSubtitle: 'Guarda una copia local de tus datos y restáurala cuando quieras.',
    downloadBackup: 'Descargar copia',
    restoreBackup: 'Restaurar copia',
    googleDriveNote: 'La sincronización con Google Drive está desactivada según tu elección; las copias se guardan localmente en JSON.',
    weeklyAutoBackup: 'Copia automática semanal',
    weeklyAutoBackupDesc: 'Guarda una copia interna automática cada 7 días.',
    lastBackupLabel: 'Última copia de seguridad',
    noBackupYet: 'Aún no hay copias de seguridad',
    backupSavedMsg: 'Copia descargada con éxito',
    backupRestoreError: 'Archivo inválido. Elige una copia JSON válida.',
    prefsTitle: 'Preferencias',
    prefsSubtitle: 'Elige tu moneda y apariencia.',
    currencyLabel: 'Moneda',
    currencyMAD: 'Dirham (MAD)',
    currencyEUR: 'Euro (€)',
    currencyUSD: 'Dólar ($)',
    themeLabel: 'Apariencia',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    themeAuto: 'Automático',
    themeDarkStart: 'Inicio del modo oscuro',
    themeDarkEnd: 'Volver a modo claro',
    themeFollowSystem: 'Según el sistema del teléfono',
    themeFollowSystemDesc: 'Si el teléfono está oscuro, la app cambia automáticamente.',
    themeNowDark: 'Actual: oscuro',
    themeNowLight: 'Actual: claro',
    themeToggleQuick: 'Cambiar tema claro / oscuro',
    dangerTitle: 'Borrar todos los datos',
    dangerDesc: 'Elimina definitivamente ingresos, gastos, carteras y retos de este dispositivo.',
    resetAll: 'Borrar todo',
    resetConfirm: 'Confirmar borrado',
    aboutTitle: 'Acerca de',
    aboutNameLabel: 'Nombre de la app',
    aboutVersionLabel: 'Versión',
    aboutStorageNote: 'Todos los datos se guardan localmente y funcionan sin conexión.',
    monthReminderAlert: '¡Nuevo mes! Recuerda repartir tus ingresos.',
    largeExpenseAlert: 'Alerta de gasto grande:',
    newIncomeAlert: 'Nuevo ingreso registrado:',
  },
  lock: {
    title: 'App bloqueada',
    subtitle: 'Introduce tu PIN para abrir',
    wrongPin: 'PIN incorrecto',
    useBiometric: 'Desbloquear con huella',
    unlockBtn: 'Abrir',
    deleteKey: 'Borrar',
  },
};

export const TRANSLATIONS: Record<AppLanguage, TranslationDict> = {
  'ar-ma': AR_MA,
  ar: AR,
  fr: FR,
  en: EN,
  es: ES,
};

export const APP_VERSION = 'v1.4.0';
