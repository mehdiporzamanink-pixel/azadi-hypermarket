'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { getConf } from '../lib/catalog';
import { clearCart, setCartOpen, setCoupon, totals, useCart, useCartOpen } from '../lib/cart';
import { PAYMENTS, SHOP, fa, isOpenNow, toLatinDigits, toman } from '../lib/shop';
import { AddControl, Icon, Pic, meta } from './ui';

const ME = 'azadi-me';
type Step = 'cart' | 'form' | 'sent';
type Via = 'wa' | 'sms';
const waLink = (text: string) => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;
const smsLink = (text: string) => `sms:${SHOP.phone}?body=${encodeURIComponent(text)}`;

export function CartDrawer() {
  const open = useCartOpen();
  const cart = useCart();
  const t = totals(cart);
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<Step>('cart');
  const [me, setMe] = useState({ name: '', phone: '', address: '', note: '', pay: PAYMENTS[0] as string });
  const [err, setErr] = useState('');
  const [order, setOrder] = useState('');
  const [via, setVia] = useState<Via>('wa');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) {
      d.showModal();
      try {
        const m = JSON.parse(localStorage.getItem(ME) ?? 'null');
        if (m) setMe((v) => ({ ...v, ...m, pay: PAYMENTS.includes(m.pay) ? m.pay : v.pay }));
      } catch { /* اطلاعات قبلی نداریم */ }
    }
    if (!open && d.open) d.close();
  }, [open]);

  const close = () => {
    setCartOpen(false);
    if (step === 'form') setStep('cart');
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    const by: Via = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value === 'sms' ? 'sms' : 'wa';
    const phone = toLatinDigits(me.phone).replace(/\D/g, '').replace(/^98/, '0');
    if (!/^09\d{9}$/.test(phone)) {
      setErr('شماره موبایل باید ۱۱ رقم باشه و با ۰۹ شروع بشه.');
      document.getElementById('f-phone')?.focus();
      return;
    }
    setErr('');
    try { localStorage.setItem(ME, JSON.stringify({ name: me.name, phone, address: me.address, pay: me.pay })); } catch { /* حالت خصوصی */ }
    const text = [
      'سفارش جدید از سایت آزادی', '',
      ...t.items.map((i, n) => `${fa(n + 1)}. ${i.p.name} × ${fa(i.qty)} = ${toman(i.total)}`), '',
      `جمع کالاها: ${toman(t.subtotal)} تومان`,
      ...(t.discount ? [`تخفیف ${cart.coupon!.code}: ${toman(t.discount)} تومان`] : []),
      `ارسال: ${t.delivery ? `${toman(t.delivery)} تومان` : 'رایگان'}`,
      `قابل پرداخت: ${toman(t.total)} تومان`, `روش پرداخت: ${me.pay}`, '',
      `نام: ${me.name.trim()}`, `موبایل: ${fa(phone)}`, `آدرس: ${me.address.trim()}`,
      ...(me.note.trim() ? [`توضیحات: ${me.note.trim()}`] : []),
    ].join('\n');
    setOrder(text);
    setCopied(false);
    setVia(by);
    setStep('sent');
    if (by === 'sms') location.href = smsLink(text);
    else window.open(waLink(text), '_blank', 'noopener');
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(order);
      setCopied(true);
    } catch { /* مرورگر اجازه نداد؛ متن سفارش بالای دکمه قابل انتخاب است */ }
  };

  return (
    <dialog ref={ref} className="drawer" aria-label="سبد خرید" onClose={close} onClick={(e) => { if (e.target === ref.current) close(); }}>
      <div className="drawer-in">
        <header>
          {step === 'form' && <button type="button" className="ico" aria-label="برگشت به سبد" onClick={() => setStep('cart')}><Icon name="back" /></button>}
          <h2>{step === 'cart' ? 'سبد خرید' : step === 'form' ? 'کجا بیاریم؟' : 'آخرین قدم'}</h2>
          <button type="button" className="ico" aria-label="بستن" onClick={close}><Icon name="close" /></button>
        </header>

        {step === 'cart' && (t.count === 0 ? (
          <div className="drawer-empty">
            {cart.gone.length > 0 && <p className="note">تموم شد و از سبدت برداشتیم: {cart.gone.join('، ')}</p>}
            <p>سبدت خالیه. از قفسه‌ها بردار یا لیست خریدت رو بنویس تا ما پیدا کنیم.</p>
            <a className="btn btn-orange" href="/#shelves" onClick={close}>رفتن به قفسه‌ها</a>
            <a className="btn btn-line" href="/#list" onClick={close}>نوشتن لیست خرید</a>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              {cart.gone.length > 0 && <p className="note">تموم شد و از سبدت برداشتیم: {cart.gone.join('، ')}</p>}
              <div className="free">
                <p>{t.toFree > 0 ? `${toman(t.toFree)} تومان دیگه تا ارسال رایگان` : 'ارسالت رایگانه'}</p>
                <div><i style={{ transform: `scaleX(${Math.min(1, 1 - t.toFree / getConf().freeDeliveryFrom)})` }} /></div>
              </div>
              <ul className="lines">
                {t.items.map(({ p, qty, total }) => (
                  <li key={p.id}>
                    <Pic p={p} size={64} eager />
                    <span>{p.name}<small>{meta(p)}{qty >= p.stock && ` (موجودی: ${fa(p.stock)})`}</small><b>{toman(total)}</b></span>
                    <AddControl p={p} fly={false} />
                  </li>
                ))}
              </ul>
              <Coupon />
            </div>
            <footer>
              <dl>
                <div><dt>جمع کالاها</dt><dd>{toman(t.subtotal)}</dd></div>
                {t.discount > 0 && <div><dt>تخفیف {cart.coupon!.code}</dt><dd>{toman(t.discount)}−</dd></div>}
                <div><dt>ارسال</dt><dd>{t.delivery ? toman(t.delivery) : 'رایگان'}</dd></div>
                <div className="sum"><dt>قابل پرداخت</dt><dd>{toman(t.total)} تومان</dd></div>
              </dl>
              <button type="button" className="btn btn-orange wide" onClick={() => setStep('form')}>ادامه و ثبت آدرس</button>
            </footer>
          </>
        ))}

        {step === 'form' && (
          <form className="order" onSubmit={submit}>
            <div className="drawer-body">
              <label>نام و نام خانوادگی<input required autoComplete="name" value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} /></label>
              <label>شماره موبایل<input id="f-phone" required inputMode="tel" autoComplete="tel" placeholder="۰۹۱۳۱۲۳۴۵۶۷" aria-invalid={!!err} aria-describedby="f-err" value={me.phone} onChange={(e) => { setMe({ ...me, phone: e.target.value }); setErr(''); }} /></label>
              <p id="f-err" className="err" role="alert">{err}</p>
              <label>آدرس در کرمان<textarea required rows={3} autoComplete="street-address" placeholder="خیابان، کوچه، پلاک، واحد" value={me.address} onChange={(e) => setMe({ ...me, address: e.target.value })} /></label>
              <label>توضیحات، اگه لازمه<textarea rows={2} placeholder="مثلاً: زنگ واحد ۳ خرابه" value={me.note} onChange={(e) => setMe({ ...me, note: e.target.value })} /></label>
              <fieldset className="pay">
                <legend>چطور پرداخت می‌کنی؟</legend>
                {PAYMENTS.map((x) => <label key={x}><input type="radio" name="pay" checked={me.pay === x} onChange={() => setMe({ ...me, pay: x })} />{x}</label>)}
              </fieldset>
              {me.pay === PAYMENTS[1] && <p className="note">شماره کارت رو بعد از رسیدن سفارش برات می‌فرستیم.</p>}
              {!isOpenNow(getConf()) && <p className="note">الان بسته‌ایم. سفارشت رو بفرست، از ساعت {fa(getConf().openHour)} صبح پیگیری می‌کنیم.</p>}
            </div>
            <footer>
              <button type="submit" value="wa" className="btn btn-orange wide">ارسال سفارش در واتساپ<span>{toman(t.total)} تومان</span></button>
              <button type="submit" value="sms" className="btn btn-line wide by-sms">واتساپ ندارم، با پیامک می‌فرستم</button>
            </footer>
          </form>
        )}

        {step === 'sent' && (
          <>
            <div className="drawer-body sent">
              <p>{via === 'sms' ? 'پیامک' : 'واتساپ'} با متن آماده‌ی سفارش باز شد. <b>دکمه‌ی ارسال رو اون‌جا بزن</b> تا سفارشت به دستمون برسه.</p>
              <pre>{order}</pre>
              <p>باز نشد؟</p>
              <div className="sent-alt">
                <a className="btn btn-line" href={waLink(order)} target="_blank" rel="noopener">با واتساپ بفرست</a>
                <a className="btn btn-line" href={smsLink(order)}>با پیامک بفرست</a>
                <button type="button" className="btn btn-line" onClick={copy}>{copied ? 'کپی شد' : 'کپی متن'}</button>
              </div>
            </div>
            <footer>
              <button type="button" className="btn btn-orange wide" onClick={() => { clearCart(); setStep('cart'); setCartOpen(false); }}>فرستادم، سبد رو خالی کن</button>
              <button type="button" className="link" onClick={() => setStep('cart')}>هنوز نه، برگرد به سبد</button>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}

function Coupon() {
  const { coupon } = useCart();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function apply(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/coupon', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) });
      if (r.ok) {
        const j = (await r.json()) as { code: string; percent: number };
        setCoupon({ code: j.code, percent: j.percent });
      } else setMsg('این کد معتبر نیست. املاش رو یه بار دیگه ببین.');
    } catch {
      setMsg('به سرور وصل نشدیم. اینترنتت رو چک کن و دوباره بزن.');
    }
    setBusy(false);
  }

  if (coupon)
    return (
      <p className="coupon-on">
        کد {coupon.code} فعاله، {fa(coupon.percent)}٪ تخفیف
        <button type="button" className="link" onClick={() => setCoupon(null)}>حذف کد</button>
      </p>
    );
  return (
    <form className="coupon" onSubmit={apply}>
      <input aria-label="کد تخفیف" placeholder="کد تخفیف داری؟" value={code} onChange={(e) => setCode(e.target.value)} dir="auto" />
      <button type="submit" className="btn btn-black" disabled={busy}>اعمال کد</button>
      {msg && <p className="err" role="alert">{msg}</p>}
    </form>
  );
}
