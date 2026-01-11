import { getAdminProfile } from '@/lib/admin-auth';
import AdminNav from '@/components/admin/AdminNav';
import { AdminLayoutClient } from '@/components/admin/AdminLayoutClient';
import { redirect } from 'next/navigation';
import { Toaster } from '@/components/ui/toaster';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const administrator = await getAdminProfile();

  if (!administrator) {
    redirect('/admin/login');
  }

  if (!administrator.active) {
    redirect('/admin/login?error=inactive');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      {/* Desktop Sidebar */}
      <AdminNav user={administrator} />

      {/* Main Container */}
      <div className="lg:pl-72">
        <AdminLayoutClient user={administrator}>
          <main className="min-h-screen">
            <div className="container mx-auto p-4 lg:p-6">
              {children}
            </div>
          </main>
        </AdminLayoutClient>
      </div>

      <Toaster />
    </div>
  );
}
