'use client';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { LogoMark } from '../ui';
import { ApiError, call, type AdminState } from './api';
import { Articles, Posts } from './Content';
import { ExcelTab } from './ExcelTab';
import { PhotosTab } from './PhotosTab';
import { ProductsTab } from './ProductsTab';
import { SettingsTab } from './SettingsTab';

const TABS = [
  ['excel', 'اکسل', 'M5 3h9l5 5v13H5V3ZM14 3v5h5M8.5 12l5 6M13.5 12l-5 6'],
  ['products', 'کالاها', 'M4 8l8-4 8 4v9l-8 4-8-4V8ZM4 8l8 4 8-4M12 12v9'],
  ['photos', 'عکس‌ها', 'M4 7.5h3.5L9 5h6l1.5 2.5H20V19H4V7.5ZM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z'],
  ['posts', 'پست‌ها', 'M4 4h16v16H4V4ZM10 8.5v7l6-3.5-6-3.5Z'],
  ['blog', 'بلاگ', 'M5 4h14v16H5V4ZM8.5 8.5h7M8.5 12h7M8.5 15.5h4'],
  ['settings', 'تنظیمات', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'],
] as const;
type Tab = (typeof TABS)[number][0];

export interface TabProps {
  s: AdminState;
  /** کار را انجام می‌دهد، پیام نشان می‌دهد و داده را تازه می‌کند. true یعنی شد */
  run: (job: () => Promise<unknown>, done: string | (() => string)) => Promise<boolean>;
  busy: boolean;
}

export function Admin() {
  const [s, setS] = useState<AdminState | null>(null);
  const [tab, setTab] = useState<Tab>('excel');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const say = useCallback((text: string, bad = false) => {
    setToast({ text, bad });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), bad ? 9000 : 4000);
  }, []);
  const load = useCallback(async () => { setS(await call<AdminState>('state')); }, []);

  useEffect(() => {
    const h = location.hash.slice(1) as Tab;
    if (TABS.some((t) => t[0] === h)) setTab(h);
    load().catch((e) => say(e.message, true));
  }, [load, say]);

  const run: TabProps['run'] = async (job, done) => {
    setBusy(true);
    try {
      await job();
      await load();
      say(typeof done === 'string' ? done : done());
      return true;
    } catch (e) {
      say(e instanceof ApiError ? e.message : 'یه چیزی درست پیش نرفت. دوباره امتحان کن.', true);
      return false;
    } finally { setBusy(false); }
  };

  const go = (t: Tab) => { setTab(t); history.replaceState(null, '', `#${t}`); scrollTo(0, 0); };
  let body: ReactNode = <p className="adm-wait">{toast?.bad ? toast.text : 'در حال آوردن اطلاعات فروشگاه…'}</p>;
  if (s) {
    const p = { s, run, busy };
    body = {
      excel: <ExcelTab {...p} go={go} />,
      products: <ProductsTab {...p} />,
      photos: <PhotosTab {...p} />,
      posts: <Posts {...p} />,
      blog: <Articles {...p} />,
      settings: <SettingsTab {...p} />,
    }[tab];
  }

  return (
    <div className="adm">
      <aside>
        <a className="adm-logo" href="/" target="_blank" rel="noopener"><LogoMark keyline /><span>پنل آزادی<small>دیدن سایت</small></span></a>
        <nav aria-label="بخش‌های پنل">
          {TABS.map(([id, name, d]) => (
            <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={d} /></svg>{name}
            </button>
          ))}
        </nav>
        <button type="button" className="adm-out" onClick={() => call('logout', {}).catch(() => {}).finally(() => location.reload())}>خروج</button>
      </aside>
      <main aria-busy={busy}>
        {s && !s.canWrite && <p className="adm-warn">انبار ذخیره‌سازی هنوز به سایت وصل نیست. می‌تونی همه‌چیز رو ببینی، ولی تغییرها ذخیره نمی‌شن.</p>}
        {body}
      </main>
      <div className={`adm-toast${toast?.bad ? ' bad' : ''}`} role="status" aria-live="polite" hidden={!toast}>{toast?.text}</div>
    </div>
  );
}
