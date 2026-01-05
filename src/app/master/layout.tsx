"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { MasterSidebar } from "@/components/master/MasterSidebar";
import { MasterTopBar } from "@/components/master/MasterTopBar";
import { MasterMobileNav } from "@/components/master/MasterMobileNav";
import { MasterMobileHeader } from "@/components/master/MasterMobileHeader";
import { MasterLoading } from "@/components/master/MasterLoading";

interface MasterUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export default function MasterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<MasterUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Memoize sidebar toggle to prevent unnecessary re-renders
  const handleSidebarToggle = useCallback(() => {
    setSidebarCollapsed(prev => !prev);
  }, []);

  // Logout handler
  const handleLogout = useCallback(async () => {
    try {
      await fetch("/master/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/master/login");
    }
  }, [router]);

  // Check if we're on the login page
  const isLoginPage = pathname === "/master/login";

  // Determine if we're on a detail page (show back button)
  const isDetailPage = pathname.split("/").length > 3 && !pathname.endsWith("/new");

  useEffect(() => {
    // Skip auth check for login page
    if (isLoginPage) {
      setLoading(false);
      return;
    }

    async function checkAuth() {
      try {
        const response = await fetch("/master/api/auth/check");
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else {
          router.push("/master/login");
        }
      } catch {
        router.push("/master/login");
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, [router, isLoginPage]);

  // For login page, just render children without layout
  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading) {
    return <MasterLoading message="Carregando painel..." />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Gradient orbs - responsive sizes */}
        <div className="absolute top-0 left-1/4 w-64 lg:w-96 h-64 lg:h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 lg:w-96 h-64 lg:h-96 bg-purple-500/5 rounded-full blur-3xl" />
        {/* Grid pattern - hidden on mobile for performance */}
        <div
          className="hidden lg:block absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' width='32' height='32' fill='none' stroke='white'%3e%3cpath d='M0 .5H31.5V32'/%3e%3c/svg%3e")`,
          }}
        />
      </div>

      {/* Desktop Top Bar */}
      <div className="hidden lg:block">
        <MasterTopBar user={user} sidebarCollapsed={sidebarCollapsed} />
      </div>

      {/* Mobile Header */}
      <MasterMobileHeader
        showBack={isDetailPage}
        notificationCount={3}
      />

      {/* Main Container */}
      <div className="flex lg:pt-20">
        {/* Desktop Sidebar */}
        <MasterSidebar
          collapsed={sidebarCollapsed}
          onToggle={handleSidebarToggle}
        />

        {/* Main Content */}
        <main className="flex-1 min-h-screen lg:min-h-[calc(100vh-80px)] relative z-10 transition-all duration-200">
          {/* Mobile padding for header and bottom nav */}
          <div className="pt-20 pb-24 px-4 lg:pt-0 lg:pb-0 lg:p-8">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MasterMobileNav
        user={user}
        onLogout={handleLogout}
      />
    </div>
  );
}
