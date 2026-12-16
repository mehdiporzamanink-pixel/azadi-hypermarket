import type { Metadata } from 'next';
import { Admin } from '../../components/admin/Admin';
import { Login } from '../../components/admin/Login';
import { adminReady, isAdmin } from '../../server/auth';
import './admin.css';

export const metadata: Metadata = { title: 'پنل مدیریت', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  return (await isAdmin()) ? <Admin /> : <Login ready={adminReady()} />;
}
