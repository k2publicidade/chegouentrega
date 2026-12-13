"use client";

import { usePathname } from "next/navigation";
import { AdminMobileNav } from "./AdminMobileNav";
import { AdminMobileHeader } from "./AdminMobileHeader";

interface AdminLayoutClientProps {
  user?: {
    id?: string;
    name: string | null;
    email: string | null;
  };
  children: React.ReactNode;
}

export function AdminLayoutClient({ user, children }: AdminLayoutClientProps) {
  const pathname = usePathname();

  // Determine if we're on a detail page (show back button)
  const isDetailPage = pathname.split("/").length > 3 && !pathname.endsWith("/new");

  return (
    <>
      {/* Mobile Header */}
      <AdminMobileHeader
        showBack={isDetailPage}
        showSearch={false}
        showNotifications={false}
      />

      {/* Main Content */}
      <div className="pt-[calc(4rem+env(safe-area-inset-top))] pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pt-0 lg:pb-0">
        {children}
      </div>

      {/* Mobile Bottom Navigation */}
      <AdminMobileNav user={user} />
    </>
  );
}
