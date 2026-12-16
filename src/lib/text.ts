const FA = '۰۱۲۳۴۵۶۷۸۹';
export const fa = (v: string | number) => String(v).replace(/\d/g, (d) => FA[+d]);
export const toman = (n: number) => fa(Math.round(n).toLocaleString('en-US')).replace(/,/g, '٬');
export const toLatinDigits = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

/** یک‌دست کردن متن برای جستجو و قفسه‌بندی، نه برای نمایش */
export const normalize = (s: string) =>
  toLatinDigits(s)
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/[أإ]/g, 'ا').replace(/آ/g, 'ا')
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[\u200C\u200F\u200E]/g, ' ')
    .replace(/[^\p{L}\p{N}.% ]/gu, ' ')
    .replace(/([\u0600-\u06FF])(\d)/g, '$1 $2').replace(/(\d)([\u0600-\u06FF])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

/** رقم‌ها را فارسی می‌کند، جز وقتی به حرف لاتین چسبیده‌اند (مثل 5in1) */
export const faName = (s: string) => s.replace(/(?<![A-Za-z\d.])\d+([.]\d+)?(?![A-Za-z\d])/g, (d) => fa(d.replace('.', '٫')));

/** تمیزکاری اسم اکسل برای نمایش: فاصله‌های اضافه، حروف عربی، علامت درصد خراب‌شده */
export const cleanName = (s: string) =>
  s.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ـ+/g, '')
    .replace(/(\d)\?/g, '$1٪').replace(/(\d) ?%/g, '$1٪')
    .replace(/([\u0600-\u065F\u066E-\u06EF])(\d)/g, '$1 $2').replace(/(\d)([\u0621-\u064A\u067E-\u06CC])/g, '$1 $2')
    .replace(/(\d)در (\d)/g, '$1 در $2')
    .replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')')
    .replace(/^[\s.\u200c]+|[\s.\u200c]+$/g, '');
