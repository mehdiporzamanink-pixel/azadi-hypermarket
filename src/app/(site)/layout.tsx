import type { ReactNode } from 'react';
import { Chrome } from '../../components/Chrome';

export default function SiteLayout({ children }: { children: ReactNode }) { return <Chrome>{children}</Chrome>; }
