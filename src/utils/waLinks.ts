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
): string {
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
