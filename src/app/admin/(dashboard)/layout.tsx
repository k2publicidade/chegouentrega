import { prisma } from '@/lib/prisma';
import AdminNav from '@/components/admin/AdminNav';
import { AdminLayoutClient } from '@/components/admin/AdminLayoutClient';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Toaster } from '@/components/ui/toaster';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Get authenticated user from Supabase
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  // Fetch admin user data using the auth user ID
  const administrator = await prisma.administrator.findUnique({
    where: { authUserId: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      condominiumId: true,
      active: true,
    },
  });

  if (!administrator) {
    // User exists in auth but not as admin - redirect to login
    redirect('/admin/login?error=no_profile');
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
