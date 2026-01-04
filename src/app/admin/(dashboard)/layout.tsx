import { headers } from 'next/headers';
import { prisma } from '@/lib/prisma';
import AdminNav from '@/components/admin/AdminNav';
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
    <div className="flex h-screen">
      <AdminNav user={administrator} />
      <main className="flex-1 overflow-y-auto bg-background lg:pl-72">
        <div className="container mx-auto p-6 px-6">
          {children}
        </div>
      </main>
      <Toaster />
    </div>
  );
}
