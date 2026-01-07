// Force all master API routes to be dynamic
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default function MasterApiLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children;
}
