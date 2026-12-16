/**
 * ۴۰ کالای ویترین: بسته‌ی سه‌بعدی اختصاصی دارند و روی قفسه‌های ماکت چیده می‌شوند.
 * قیمت و موجودی واقعی از اکسل می‌آید (src/server/data.ts)، نه از این فایل.
 */
import type { CategoryId } from '../lib/classify';

export type Shape =
  | 'box' | 'carton' | 'can' | 'bottle' | 'flask' | 'spray'
  | 'jar' | 'tub' | 'pouch' | 'cone';

export type Motif =
  | 'wave' | 'sun' | 'leaf' | 'dots' | 'rings' | 'fruit' | 'grain' | 'stripes' | 'cubes' | 'fish' | 'bubbles' | 'peaks';

export interface PackSpec {
  shape: Shape;
  /** ابعاد تقریبی به دسی‌متر: عرض، ارتفاع، عمق */
  size: [number, number, number];
  /** زمینه، رنگ دوم، نوشته */
  colors: [string, string, string];
  /** رنگ محتوا یا بدنه، وقتی با برچسب فرق دارد */
  body?: string;
  cap?: string;
  /** نوشته‌ی روی بسته */
  word: string;
  motif: Motif;
}

export interface Showpiece {
  id: string;
  name: string;
  brand: string;
  amount: string;
  category: CategoryId;
  /** کلمه‌هایی که مردم توی لیست خریدشان می‌نویسند */
  tags: string;
  pack: PackSpec;
}

export const PRODUCTS: Showpiece[] = [
  // لبنیات و صبحانه
  { id: '133300020290020', name: 'کره', brand: 'برادران', amount: '۱۰۰ گرم', category: 'dairy', tags: 'صبحانه',
    pack: { shape: 'box', size: [1.25, 0.62, 0.75], colors: ['#FFD84A', '#FFFFFF', '#8A3B00'], word: 'کره', motif: 'sun' } },
  { id: '6260074040010', name: 'خامه صبحانه آرسیل', brand: 'رامک', amount: '۱۰۰ گرم', category: 'dairy', tags: 'سرشیر',
    pack: { shape: 'tub', size: [0.95, 0.62, 0.95], colors: ['#FFFFFF', '#E5486B', '#A3123A'], cap: '#E5486B', word: 'خامه', motif: 'wave' } },
  { id: '6260405201400', name: 'پنیر سفید نیم‌چرب', brand: 'صباح', amount: '۴۰۰ گرم', category: 'dairy', tags: 'پنیر صبحانه',
    pack: { shape: 'tub', size: [1.25, 0.8, 1.25], colors: ['#FFFFFF', '#1E7FC9', '#0C4C86'], cap: '#1E7FC9', word: 'پنیر', motif: 'cubes' } },
  { id: '6260161576941', name: 'پنیر پارمسان پودری', brand: 'کاله', amount: '۱۰۰ گرم', category: 'dairy', tags: 'پنیر پاستا',
    pack: { shape: 'pouch', size: [1.05, 1.4, 0.42], colors: ['#0F6B4A', '#F4C542', '#FFFFFF'], word: 'پارمسان', motif: 'dots' } },
  { id: '6260667302532', name: 'شیر نیم‌چرب تازه ESL', brand: 'رامک', amount: '۹۴۶ میلی‌لیتر', category: 'dairy', tags: 'لبنیات پاکتی',
    pack: { shape: 'carton', size: [0.78, 1.75, 0.78], colors: ['#FFFFFF', '#2B8FE0', '#0B4E8F'], cap: '#2B8FE0', word: 'شیر', motif: 'wave' } },
  { id: '6260161527226', name: 'ماست همزده پرچرب سون', brand: 'کاله', amount: '۹۰۰ گرم', category: 'dairy', tags: '',
    pack: { shape: 'tub', size: [1.2, 1.2, 1.2], colors: ['#FFFFFF', '#2E9E5B', '#14623A'], cap: '#2E9E5B', word: 'ماست', motif: 'wave' } },

  // خواربار و اساسی
  { id: '112100291170011', name: 'لوبیا عروس محلی', brand: 'کشکول', amount: '۸۰۰ گرم', category: 'pantry', tags: 'حبوبات لوبیا',
    pack: { shape: 'pouch', size: [1.15, 1.6, 0.55], colors: ['#7B2436', '#F3E3C8', '#FFFFFF'], word: 'لوبیا', motif: 'grain' } },
  { id: '112200291170002', name: 'عدس محلی ایرانی', brand: 'کشکول', amount: '۸۰۰ گرم', category: 'pantry', tags: 'حبوبات عدسی',
    pack: { shape: 'pouch', size: [1.15, 1.6, 0.55], colors: ['#6B7A2A', '#F3E3C8', '#FFFFFF'], word: 'عدس', motif: 'grain' } },
  { id: '6260005121962', name: 'قند', brand: 'مک شاین', amount: '۵ کیلوگرم', category: 'pantry', tags: 'قند حبه',
    pack: { shape: 'box', size: [1.5, 1.45, 1.1], colors: ['#E9F3FB', '#D42B2B', '#B01818'], word: 'قند', motif: 'cubes' } },
  { id: '6260100321069', name: 'ماکارونی فوسیلی سبزیجات', brand: 'تک ماکارون', amount: '۵۰۰ گرم', category: 'pantry', tags: 'پاستا فرمی پیچی',
    pack: { shape: 'pouch', size: [1.2, 1.65, 0.6], colors: ['#F2B21B', '#C4281C', '#7A1208'], word: 'ماکارونی', motif: 'stripes' } },
  { id: '6260301200590', name: 'روغن آفتابگردان ویتامین D', brand: 'نینا', amount: '۸۱۰ گرم', category: 'pantry', tags: 'روغن مایع سرخ کردنی پخت',
    pack: { shape: 'bottle', size: [0.82, 2.1, 0.82], colors: ['#FFF3C4', '#F29B0C', '#9A4B00'], body: '#F5B82E', cap: '#E2231A', word: 'روغن', motif: 'sun' } },
  { id: '166100109870003', name: 'نمک دریا', brand: 'ام سی', amount: '', category: 'pantry', tags: 'نمک',
    pack: { shape: 'box', size: [0.85, 1.35, 0.5], colors: ['#1B63B5', '#8FD0F5', '#FFFFFF'], word: 'نمک', motif: 'wave' } },

  // نوشیدنی
  { id: '6262238767870', name: 'نوشابه کولا', brand: 'کوکاکولا', amount: '۱٫۵ لیتر', category: 'drinks', tags: 'نوشابه مشکی کوکا',
    pack: { shape: 'bottle', size: [0.88, 2.5, 0.88], colors: ['#E0141E', '#FFFFFF', '#FFFFFF'], body: '#2A0E08', cap: '#E0141E', word: 'کولا', motif: 'wave' } },
  { id: '160290390600070', name: 'نوشیدنی آلبالو با بذر ریحان', brand: 'رزوتی', amount: '', category: 'drinks', tags: 'آبمیوه شربت تخم شربتی',
    pack: { shape: 'bottle', size: [0.64, 1.5, 0.64], colors: ['#FBE3E8', '#B0102F', '#8A0A22'], body: '#B91F3C', cap: '#1B1B1B', word: 'آلبالو', motif: 'fruit' } },
  { id: '6260100681385', name: 'نوشیدنی دارک مالت', brand: 'ایچ', amount: '', category: 'drinks', tags: 'ماءالشعیر دلستر مالت',
    pack: { shape: 'can', size: [0.64, 1.3, 0.64], colors: ['#2B1A10', '#D9A441', '#F6D992'], word: 'مالت', motif: 'grain' } },
  { id: '6260418703304', name: 'کافی‌میکس ۳ در ۱ استرانگ', brand: 'نسکافه', amount: '۲۴ عددی', category: 'drinks', tags: 'قهوه فوری نسکافه',
    pack: { shape: 'box', size: [1.5, 1.6, 0.7], colors: ['#7A1A12', '#D9231C', '#FFFFFF'], word: 'کافی‌میکس', motif: 'rings' } },
  { id: '6261609001643', name: 'نوشیدنی توت‌فرنگی', brand: 'ایستک', amount: '۳۲۰ میلی‌لیتر', category: 'drinks', tags: 'دلستر ماءالشعیر آبمیوه',
    pack: { shape: 'can', size: [0.62, 1.35, 0.62], colors: ['#F04B5F', '#FFD0D6', '#FFFFFF'], word: 'توت‌فرنگی', motif: 'fruit' } },
  { id: '6260698600041', name: 'چای سیاه شکسته سیلان معطر', brand: 'سوفیا', amount: '۴۵۰ گرم', category: 'drinks', tags: 'چایی چای خشک',
    pack: { shape: 'box', size: [1.05, 1.55, 0.75], colors: ['#124734', '#D8B24A', '#F7E7B4'], word: 'چای', motif: 'leaf' } },

  // تنقلات و شیرینی
  { id: '6261847502209', name: 'اسنک کرانچی پنیری', brand: 'چی‌توز', amount: '۹۰ گرم', category: 'snacks', tags: 'پفک کرانچی',
    pack: { shape: 'pouch', size: [1.2, 1.7, 0.62], colors: ['#F58A07', '#E1251B', '#FFFFFF'], word: 'کرانچی', motif: 'stripes' } },
  { id: '6260002932776', name: 'چیپس دل‌مزه نمکی', brand: 'مزمز', amount: '۹۰ گرم', category: 'snacks', tags: 'چیپس ساده',
    pack: { shape: 'pouch', size: [1.2, 1.7, 0.62], colors: ['#FFCE1F', '#1D5FBF', '#12397A'], word: 'چیپس', motif: 'rings' } },
  { id: '6260022850654', name: 'فان‌کیک با مغز شکلات', brand: 'درنا', amount: '۳۵ گرم', category: 'snacks', tags: 'کیک کیک شکلاتی',
    pack: { shape: 'pouch', size: [1.45, 0.95, 0.5], colors: ['#5B2C83', '#F3B6D6', '#FFFFFF'], word: 'کیک', motif: 'dots' } },
  { id: '6261715200763', name: 'شکلات نارگیلی باربارا', brand: 'شونیز', amount: '۲۲ گرم', category: 'snacks', tags: 'شکلات نارگیل',
    pack: { shape: 'pouch', size: [1.65, 0.72, 0.36], colors: ['#1B8FB3', '#FFFFFF', '#FFFFFF'], word: 'نارگیلی', motif: 'wave' } },
  { id: '6262238895368', name: 'کراکر هفت‌غله', brand: 'فیبورا', amount: '۳۱۵ گرم', category: 'snacks', tags: 'بیسکویت رژیمی',
    pack: { shape: 'box', size: [1.7, 1.1, 0.6], colors: ['#E8C48A', '#8A5420', '#5B3210'], word: 'کراکر', motif: 'grain' } },
  { id: '6267277700598', name: 'ویفر کرم‌دار شکلاتی', brand: 'ان ان نظری', amount: '۵۵ گرم', category: 'snacks', tags: 'ویفر بیسکویت',
    pack: { shape: 'pouch', size: [1.7, 0.75, 0.38], colors: ['#6A3517', '#F2C46D', '#FFF1D6'], word: 'ویفر', motif: 'stripes' } },

  // کنسرو و چاشنی
  { id: '161100376860004', name: 'تن ماهی در روغن زیتون', brand: 'ساحل', amount: '', category: 'canned', tags: 'تن ماهی تون کنسرو',
    pack: { shape: 'can', size: [1.2, 0.58, 1.2], colors: ['#0E5FA8', '#F5C518', '#FFFFFF'], word: 'تن ماهی', motif: 'fish' } },
  { id: '6260170202480', name: 'سس پستو ریحان', brand: 'رشد', amount: '۲۲۰ گرم', category: 'canned', tags: 'سس پاستا',
    pack: { shape: 'jar', size: [0.82, 1.15, 0.82], colors: ['#F6F1DC', '#3E7A2B', '#24501A'], body: '#4F7F2E', cap: '#1E1E1E', word: 'پستو', motif: 'leaf' } },
  { id: '6260273715276', name: 'رب گوجه‌فرنگی', brand: 'اصالت', amount: '۶۸۰ گرم', category: 'canned', tags: 'رب گوجه',
    pack: { shape: 'can', size: [1.0, 1.3, 1.0], colors: ['#D4201A', '#FFFFFF', '#FFFFFF'], word: 'رب', motif: 'fruit' } },
  { id: '163100157800008', name: 'خیارشور', brand: 'صداقت', amount: '۱٫۵ کیلوگرم', category: 'canned', tags: 'ترشی شور',
    pack: { shape: 'jar', size: [1.15, 1.6, 1.15], colors: ['#FFFFFF', '#3B8C3F', '#1C5A22'], body: '#8AA83C', cap: '#2F7A34', word: 'خیارشور', motif: 'leaf' } },
  { id: '6261747301131', name: 'شیره انگور', brand: 'شیررضا', amount: '۴۵۰ گرم', category: 'canned', tags: 'شیره صبحانه',
    pack: { shape: 'jar', size: [0.88, 1.2, 0.88], colors: ['#F3E6FA', '#5E2A78', '#431A58'], body: '#3A140C', cap: '#C9A13B', word: 'شیره', motif: 'fruit' } },
  { id: '6263555000176', name: 'کنسرو لوبیا چیتی در سس گوجه', brand: 'پیک', amount: '۴۲۰ گرم', category: 'canned', tags: 'لوبیا کنسرو لوبیا',
    pack: { shape: 'can', size: [0.95, 1.15, 0.95], colors: ['#F08A1D', '#7C1E14', '#FFFFFF'], word: 'لوبیا', motif: 'grain' } },

  // شوینده و بهداشتی
  { id: '204824', name: 'شامپو کودک بابل پارتی بنفش', brand: 'شون', amount: '', category: 'cleaning', tags: 'شامپو بچه حمام',
    pack: { shape: 'flask', size: [0.95, 1.75, 0.55], colors: ['#F0E2FF', '#FF7BB5', '#5A2A9A'], body: '#9A6BE0', cap: '#FF7BB5', word: 'شامپو', motif: 'bubbles' } },
  { id: '6260526425440', name: 'شامپو موی رنگ‌شده', brand: 'داو', amount: '۴۰۰ میلی‌لیتر', category: 'cleaning', tags: 'شامپو مو حمام',
    pack: { shape: 'flask', size: [0.85, 1.95, 0.5], colors: ['#FFFFFF', '#B4245C', '#1C3F73'], body: '#F7F7F9', cap: '#B4245C', word: 'شامپو', motif: 'wave' } },
  { id: '6260001403550', name: 'مایع ظرفشویی لیمویی', brand: 'هوم کر', amount: '۱ لیتر', category: 'cleaning', tags: 'مایع ظرفشویی ریکا پریل ظرف',
    pack: { shape: 'flask', size: [0.95, 2.05, 0.6], colors: ['#FFF59A', '#2E9E3F', '#12602A'], body: '#E6E01F', cap: '#2E9E3F', word: 'ظرفشویی', motif: 'fruit' } },
  { id: '6260016340666', name: 'شیشه‌پاک‌کن', brand: 'رایت من', amount: '', category: 'cleaning', tags: 'شیشه شور پاک کننده',
    pack: { shape: 'spray', size: [0.9, 2.0, 0.55], colors: ['#E3F4FF', '#1274C4', '#0A4A86'], body: '#45AEEA', cap: '#1274C4', word: 'شیشه', motif: 'bubbles' } },
  { id: '6260897856119', name: 'فویل آلومینیوم', brand: '', amount: '', category: 'cleaning', tags: 'فویل آشپزخانه',
    pack: { shape: 'box', size: [2.2, 0.5, 0.5], colors: ['#AEBAC6', '#E2551B', '#1C1917'], word: 'فویل', motif: 'stripes' } },
  { id: '6266935400320', name: 'کیسه فریزر', brand: 'زیگزاگ', amount: '۲۰۰ عددی', category: 'cleaning', tags: 'کیسه پلاستیک فریزر',
    pack: { shape: 'box', size: [1.5, 0.85, 0.7], colors: ['#16A0A0', '#FFFFFF', '#FFFFFF'], word: 'کیسه فریزر', motif: 'peaks' } },

  // پروتئینی و منجمد
  { id: '130000', name: 'بستنی پریمارس نارگیلی', brand: 'میهن', amount: '', category: 'frozen', tags: 'بستنی چوبی',
    pack: { shape: 'pouch', size: [0.85, 1.7, 0.4], colors: ['#12325E', '#8ED0F2', '#FFFFFF'], word: 'بستنی', motif: 'peaks' } },
  { id: '6260887100109', name: 'پنیر پیتزا موزارلا رنده‌شده', brand: 'دالیا', amount: '۵۰۰ گرم', category: 'frozen', tags: 'پنیر پیتزا',
    pack: { shape: 'pouch', size: [1.3, 1.55, 0.5], colors: ['#1C1917', '#F7C52B', '#FFFFFF'], word: 'موزارلا', motif: 'stripes' } },
  { id: '6264078401150', name: 'بستنی حصیری زعفرانی', brand: 'دومینو', amount: '۷۵ گرم', category: 'frozen', tags: 'بستنی زعفرانی قیفی',
    pack: { shape: 'cone', size: [0.95, 1.7, 0.95], colors: ['#F6B21A', '#8C1D18', '#5E100C'], cap: '#8C1D18', word: 'زعفرانی', motif: 'peaks' } },
  { id: '6260274469062', name: 'همبرگر مخصوص ۶۰٪ گوشت', brand: 'دمس', amount: '۵۰۰ گرم', category: 'frozen', tags: 'همبرگر گوشت برگر',
    pack: { shape: 'box', size: [1.35, 1.35, 0.6], colors: ['#A51C1C', '#F3C13A', '#FFFFFF'], word: 'همبرگر', motif: 'rings' } },
];

export const PRODUCT_BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));
export const inCategory = (c: CategoryId) => PRODUCTS.filter((p) => p.category === c);

/** نام کامل برای فاکتور، سئو و صفحه‌ی کالا */
export const fullName = (p: Showpiece) =>
  [p.name, p.brand, p.amount].filter(Boolean).join(' ');
