import type { ReactNode } from 'react';
import { Chrome } from '../../components/Chrome';

/** اگر صفحه‌ای موقع قطعی انبار ساخته شد، حداکثر شش ساعت بعد دوباره ساخته شود */
export const revalidate = 21600;

export default function SiteLayout({ children }: { children: ReactNode }) { return <Chrome>{children}</Chrome>; }
