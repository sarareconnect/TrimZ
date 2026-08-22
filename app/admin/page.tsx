import { cookies } from 'next/headers';
import AdminAuth from '@/components/admin/AdminAuth';
import AdminDashboard from '@/components/admin/AdminDashboard';

export const metadata = { title: 'Admin — Salon QR' };

export default async function AdminPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session');
  const isAuthenticated = session?.value === 'authenticated';

  return (
    <main className="max-w-md mx-auto min-h-screen bg-white shadow-xl">
      {isAuthenticated ? <AdminDashboard /> : <AdminAuth />}
    </main>
  );
}
