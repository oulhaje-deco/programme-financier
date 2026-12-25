import { WaEventId } from '../types';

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

export function normalizeWaPhone(raw: string): string {
  if (!raw) return '';
  const ascii = raw.replace(/[٠-٩۰-۹]/g, (d) => ARABIC_DIGITS[d] ?? d);
  let digits = ascii.replace(/[^\d]/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('0') && digits.length === 10) {
    digits = `212${digits.slice(1)}`;
  }
  return digits;
}

export function buildWaMeUrl(phone: string, message: string): string {
  const cleanPhone = normalizeWaPhone(phone);
  const encoded = encodeURIComponent(message);
  if (cleanPhone.length >= 9) {
    return `https://wa.me/${cleanPhone}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function openWaMeLink(url: string): void {
  if (typeof document === 'undefined') return;
  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    window.setTimeout(() => {
      anchor.remove();
    }, 100);
  } catch {
    // Fallback banner stays visible so user can tap the link directly
  }
}

export interface WaEventMeta {
  id: WaEventId;
  title: string;
  description: string;
}

export const WA_EVENT_LIST: WaEventMeta[] = [
  {
    id: 'challengeComplete',
    title: 'ملي نسالي تحدي',
    description: 'كيفتح WhatsApp برسالة تهنئة ملي تكمل 100% من أي تحدي ادخار.',
  },
  {
    id: 'newExpense',
    title: 'ملي نزيد مصروف جديد',
    description: 'كيفتح WhatsApp بتفاصيل المصروف الجديد (المبلغ، القسم، المحفظة).',
  },
  {
    id: 'newIncome',
    title: 'ملي نزيد دخل جديد',
    description: 'كيفتح WhatsApp بتفاصيل الدخل الجديد والمصدر والتاريخ.',
  },
  {
    id: 'paymentDue',
    title: 'ملي يقرب موعد دفع',
    description: 'كيفكرك فـ WhatsApp إلا قرب موعد شي دفع محدد (3 أيام أو أقل).',
  },
  {
    id: 'financialGoal',
    title: 'ملي نوصل لهدف مالي',
    description: 'كيفتح WhatsApp برسالة مبروك ملي يوصل مجموع فلوسك للهدف اللي حددتي.',
  },
  {
    id: 'dailyWeeklySummary',
    title: 'ملخص يومي / أسبوعي',
    description: 'كيجهز ليك ملخص اليوم أو السيمانة (الدخل، المصاريف، الباقي) للإرسال.',
  },
];

export interface WaEventMessageContext {
  challengeName?: string;
  challengeTarget?: string;
  expenseTitle?: string;
  expenseAmount?: string;
  expenseCategory?: string;
  expenseWallet?: string;
  expenseDate?: string;
  incomeAmount?: string;
  incomeSource?: string;
  incomeDate?: string;
  incomeNote?: string;
  paymentTitle?: string;
  paymentAmount?: string;
  paymentDate?: string;
  goalAmount?: string;
  currentTotal?: string;
  summaryPeriod?: 'daily' | 'weekly';
  summaryIncome?: string;
  summaryExpenses?: string;
  summaryNet?: string;
}

export function buildWaEventMessage(
  eventId: WaEventId | 'test',
  ctx: WaEventMessageContext = {},
  language: 'ar-ma' | 'ar' | 'fr' | 'en' | 'es' = 'ar-ma',
): string {
  if (language === 'fr') {
    switch (eventId) {
      case 'challengeComplete':
        return [
          'Bravo ! Défi d’épargne terminé 🎉',
          `Défi : ${ctx.challengeName || 'Défi d’épargne'}`,
          `Montant atteint : ${ctx.challengeTarget || '—'}`,
          '100% des cases complétées !',
        ].join('\n');
      case 'newExpense':
        return [
          'Nouvelle dépense enregistrée 💸',
          `Objet : ${ctx.expenseTitle || 'Dépense'}`,
          `Montant : ${ctx.expenseAmount || '—'}`,
          `Catégorie : ${ctx.expenseCategory || '—'}`,
          ctx.expenseWallet ? `Portefeuille : ${ctx.expenseWallet}` : '',
          ctx.expenseDate ? `Date : ${ctx.expenseDate}` : '',
        ].filter(Boolean).join('\n');
      case 'newIncome':
        return [
          'Nouveau revenu enregistré 💰',
          `Montant : +${ctx.incomeAmount || '—'}`,
          `Source : ${ctx.incomeSource || '—'}`,
          ctx.incomeDate ? `Date : ${ctx.incomeDate}` : '',
          ctx.incomeNote ? `Note : ${ctx.incomeNote}` : '',
        ].filter(Boolean).join('\n');
      case 'paymentDue':
        return [
          'Rappel de paiement imminent ⏰',
          `Paiement : ${ctx.paymentTitle || 'Facture'}`,
          ctx.paymentAmount ? `Montant : ${ctx.paymentAmount}` : '',
          `Échéance : ${ctx.paymentDate || 'bientôt'}`,
          'Pensez à préparer ce montant à temps.',
        ].filter(Boolean).join('\n');
      case 'financialGoal':
        return [
          'Félicitations ! Objectif financier atteint 🏆',
          `Objectif : ${ctx.goalAmount || '—'}`,
          `Total actuel : ${ctx.currentTotal || '—'}`,
          'Continuez sur cette belle lancée !',
        ].join('\n');
      case 'dailyWeeklySummary': {
        const label = ctx.summaryPeriod === 'weekly' ? 'de la semaine' : 'du jour';
        return [
          `Résumé ${label} 📊`,
          `Revenus : ${ctx.summaryIncome || '—'}`,
          `Dépenses : ${ctx.summaryExpenses || '—'}`,
          `Solde : ${ctx.summaryNet || '—'}`,
        ].join('\n');
      }
      case 'test':
        return 'Test depuis Mon Programme Financier : les alertes WhatsApp via wa.me fonctionnent ✅';
    }
  }

  if (language === 'en') {
    switch (eventId) {
      case 'challengeComplete':
        return [
          'Congrats! Savings challenge completed 🎉',
          `Challenge: ${ctx.challengeName || 'Savings challenge'}`,
          `Target reached: ${ctx.challengeTarget || '—'}`,
          '100% of squares completed!',
        ].join('\n');
      case 'newExpense':
        return [
          'New expense logged 💸',
          `Item: ${ctx.expenseTitle || 'Expense'}`,
          `Amount: ${ctx.expenseAmount || '—'}`,
          `Category: ${ctx.expenseCategory || '—'}`,
          ctx.expenseWallet ? `Wallet: ${ctx.expenseWallet}` : '',
          ctx.expenseDate ? `Date: ${ctx.expenseDate}` : '',
        ].filter(Boolean).join('\n');
      case 'newIncome':
        return [
          'New income logged 💰',
          `Amount: +${ctx.incomeAmount || '—'}`,
          `Source: ${ctx.incomeSource || '—'}`,
          ctx.incomeDate ? `Date: ${ctx.incomeDate}` : '',
          ctx.incomeNote ? `Note: ${ctx.incomeNote}` : '',
        ].filter(Boolean).join('\n');
      case 'paymentDue':
        return [
          'Upcoming payment reminder ⏰',
          `Payment: ${ctx.paymentTitle || 'Bill'}`,
          ctx.paymentAmount ? `Amount: ${ctx.paymentAmount}` : '',
          `Due date: ${ctx.paymentDate || 'soon'}`,
          'Make sure the funds are ready on time.',
        ].filter(Boolean).join('\n');
      case 'financialGoal':
        return [
          'Congrats! Financial goal reached 🏆',
          `Goal: ${ctx.goalAmount || '—'}`,
          `Current total: ${ctx.currentTotal || '—'}`,
          'Keep up the great momentum!',
        ].join('\n');
      case 'dailyWeeklySummary': {
        const label = ctx.summaryPeriod === 'weekly' ? 'Weekly' : 'Daily';
        return [
          `${label} Summary 📊`,
          `Income: ${ctx.summaryIncome || '—'}`,
          `Expenses: ${ctx.summaryExpenses || '—'}`,
          `Net: ${ctx.summaryNet || '—'}`,
        ].join('\n');
      }
      case 'test':
        return 'Test from My Financial Program: WhatsApp alerts via wa.me are working ✅';
    }
  }

  if (language === 'es') {
    switch (eventId) {
      case 'challengeComplete':
        return [
          '¡Felicidades! Reto de ahorro completado 🎉',
          `Reto: ${ctx.challengeName || 'Reto de ahorro'}`,
          `Meta alcanzada: ${ctx.challengeTarget || '—'}`,
          '¡100% de las casillas completadas!',
        ].join('\n');
      case 'newExpense':
        return [
          'Nuevo gasto registrado 💸',
          `Concepto: ${ctx.expenseTitle || 'Gasto'}`,
          `Monto: ${ctx.expenseAmount || '—'}`,
          `Categoría: ${ctx.expenseCategory || '—'}`,
          ctx.expenseWallet ? `Billetera: ${ctx.expenseWallet}` : '',
          ctx.expenseDate ? `Fecha: ${ctx.expenseDate}` : '',
        ].filter(Boolean).join('\n');
      case 'newIncome':
        return [
          'Nuevo ingreso registrado 💰',
          `Monto: +${ctx.incomeAmount || '—'}`,
          `Fuente: ${ctx.incomeSource || '—'}`,
          ctx.incomeDate ? `Fecha: ${ctx.incomeDate}` : '',
          ctx.incomeNote ? `Nota: ${ctx.incomeNote}` : '',
        ].filter(Boolean).join('\n');
      case 'paymentDue':
        return [
          'Recordatorio de pago próximo ⏰',
          `Pago: ${ctx.paymentTitle || 'Factura'}`,
          ctx.paymentAmount ? `Monto: ${ctx.paymentAmount}` : '',
          `Vencimiento: ${ctx.paymentDate || 'pronto'}`,
          'Ten el dinero listo a tiempo.',
        ].filter(Boolean).join('\n');
      case 'financialGoal':
        return [
          '¡Felicidades! Meta financiera alcanzada 🏆',
          `Meta: ${ctx.goalAmount || '—'}`,
          `Total actual: ${ctx.currentTotal || '—'}`,
          '¡Sigue así!',
        ].join('\n');
      case 'dailyWeeklySummary': {
        const label = ctx.summaryPeriod === 'weekly' ? 'semanal' : 'diario';
        return [
          `Resumen ${label} 📊`,
          `Ingresos: ${ctx.summaryIncome || '—'}`,
          `Gastos: ${ctx.summaryExpenses || '—'}`,
          `Neto: ${ctx.summaryNet || '—'}`,
        ].join('\n');
      }
      case 'test':
        return 'Prueba desde Mi Programa Financiero: las alertas WhatsApp vía wa.me funcionan ✅';
    }
  }

  if (language === 'ar') {
    switch (eventId) {
      case 'challengeComplete':
        return [
          'مبروك! أتممت تحدي الادخار في برنامجي المالي 🎉',
          `التحدي: ${ctx.challengeName || 'تحدي الادخار'}`,
          `المبلغ المحقق: ${ctx.challengeTarget || '—'}`,
          'اكتملت 100% من المربعات!',
        ].join('\n');
      case 'newExpense':
        return [
          'تم تسجيل مصروف جديد في برنامجي المالي 💸',
          `البند: ${ctx.expenseTitle || 'مصروف'}`,
          `المبلغ: ${ctx.expenseAmount || '—'}`,
          `الفئة: ${ctx.expenseCategory || '—'}`,
          ctx.expenseWallet ? `المحفظة: ${ctx.expenseWallet}` : '',
          ctx.expenseDate ? `التاريخ: ${ctx.expenseDate}` : '',
        ].filter(Boolean).join('\n');
      case 'newIncome':
        return [
          'تم تسجيل دخل جديد في برنامجي المالي 💰',
          `المبلغ: +${ctx.incomeAmount || '—'}`,
          `المصدر: ${ctx.incomeSource || '—'}`,
          ctx.incomeDate ? `التاريخ: ${ctx.incomeDate}` : '',
          ctx.incomeNote ? `ملاحظة: ${ctx.incomeNote}` : '',
        ].filter(Boolean).join('\n');
      case 'paymentDue':
        return [
          'تذكير بموعد دفع قريب ⏰',
          `الدفعة: ${ctx.paymentTitle || 'فاتورة'}`,
          ctx.paymentAmount ? `المبلغ: ${ctx.paymentAmount}` : '',
          `تاريخ الاستحقاق: ${ctx.paymentDate || 'قريباً'}`,
          'يرجى تجهيز المبلغ في وقته.',
        ].filter(Boolean).join('\n');
      case 'financialGoal':
        return [
          'مبروك! وصلت إلى هدفك المالي 🏆',
          `الهدف المحدد: ${ctx.goalAmount || '—'}`,
          `الإجمالي الحالي: ${ctx.currentTotal || '—'}`,
          'واصل بنفس الوتيرة!',
        ].join('\n');
      case 'dailyWeeklySummary': {
        const label = ctx.summaryPeriod === 'weekly' ? 'الأسبوع' : 'اليوم';
        return [
          `ملخص ${label} من برنامجي المالي 📊`,
          `الدخل: ${ctx.summaryIncome || '—'}`,
          `المصاريف: ${ctx.summaryExpenses || '—'}`,
          `الصافي: ${ctx.summaryNet || '—'}`,
        ].join('\n');
      }
      case 'test':
        return 'تجربة من تطبيق برنامجي المالي: تنبيهات WhatsApp عبر wa.me تعمل بنجاح ✅';
    }
  }

  switch (eventId) {
    case 'challengeComplete':
      return [
        'مبروك! ساليت تحدي الادخار فـ برنامجي المالي 🎉',
        `التحدي: ${ctx.challengeName || 'تحدي الادخار'}`,
        `المبلغ المحقق: ${ctx.challengeTarget || '—'}`,
        'كملت 100% من المربعات، تبارك الله!',
      ].join('\n');

    case 'newExpense':
      return [
        'تسجّل مصروف جديد فـ برنامجي المالي 💸',
        `شنو شريت: ${ctx.expenseTitle || 'مصروف'}`,
        `المبلغ: ${ctx.expenseAmount || '—'}`,
        `القسم: ${ctx.expenseCategory || '—'}`,
        ctx.expenseWallet ? `منين: ${ctx.expenseWallet}` : '',
        ctx.expenseDate ? `التاريخ: ${ctx.expenseDate}` : '',
      ]
        .filter(Boolean)
        .join('\n');

    case 'newIncome':
      return [
        'تسجّل دخل جديد فـ برنامجي المالي 💰',
        `المبلغ: +${ctx.incomeAmount || '—'}`,
        `المصدر: ${ctx.incomeSource || '—'}`,
        ctx.incomeDate ? `التاريخ: ${ctx.incomeDate}` : '',
        ctx.incomeNote ? `ملاحظة: ${ctx.incomeNote}` : '',
      ]
        .filter(Boolean)
        .join('\n');

    case 'paymentDue':
      return [
        'تذكير بموعد دفع قريب ⏰',
        `الدفع: ${ctx.paymentTitle || 'فاتورة / التزام'}`,
        ctx.paymentAmount ? `المبلغ: ${ctx.paymentAmount}` : '',
        `الموعد: ${ctx.paymentDate || 'قريب'}`,
        'وجد الفلوس ديالو فـ وقتو.',
      ]
        .filter(Boolean)
        .join('\n');

    case 'financialGoal':
      return [
        'مبروك! وصلتي لهدفك المالي فـ برنامجي المالي 🏆',
        `الهدف المحدد: ${ctx.goalAmount || '—'}`,
        `المجموع الحالي: ${ctx.currentTotal || '—'}`,
        'استمر على نفس الوتيرة!',
      ].join('\n');

    case 'dailyWeeklySummary': {
      const label = ctx.summaryPeriod === 'weekly' ? 'هاد السيمانة' : 'اليوم';
      return [
        `ملخص ${label} من برنامجي المالي 📊`,
        `الدخل: ${ctx.summaryIncome || '—'}`,
        `المصاريف: ${ctx.summaryExpenses || '—'}`,
        `الصافي: ${ctx.summaryNet || '—'}`,
      ].join('\n');
    }

    case 'test':
      return 'تجربة من تطبيق برنامجي المالي: إشعارات WhatsApp عبر wa.me خدامة مزيان ✅';
  }
}
