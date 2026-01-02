import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function ResidentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/resident/login');
  }

  const headersList = headers();
  const userRole = headersList.get('x-user-role');

  // Ensure only residents can access
  if (userRole !== 'RESIDENT') {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="border-b border-border/50 bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              CondomTrack
            </h1>
            <p className="text-sm text-muted-foreground">Portal do Morador</p>
          </div>
        </div>
      </div>
      <main className="container mx-auto">{children}</main>
    </div>
  );
}
