import { headers } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { AdminNav } from '@/components/admin/AdminNav';
import { redirect } from 'next/navigation';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Get user ID from middleware-injected headers
  const headersList = headers();
  const userId = headersList.get('x-user-id');

  if (!userId) {
    redirect('/admin/login');
  }

  // Fetch admin user data
  const administrator = await prisma.administrator.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  if (!administrator) {
    redirect('/admin/login');
  }

  return (
    <div className="flex h-screen">
      <AdminNav user={administrator} />
      <main className="flex-1 overflow-y-auto bg-background">
        <div className="container mx-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
