// Force all admin API routes to be dynamic
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default function AdminApiLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children;
}
