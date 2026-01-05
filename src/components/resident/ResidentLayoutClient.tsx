"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { ResidentMobileNav } from "./ResidentMobileNav";
import { ResidentMobileHeader } from "./ResidentMobileHeader";

interface ResidentLayoutClientProps {
  children: React.ReactNode;
  showScanner?: () => void;
}

interface SessionData {
  apartmentId: string;
  apartmentNumber: string;
  apartmentBlock: string | null;
  residentName: string | null;
  condominiumName: string;
}

export function ResidentLayoutClient({ children, showScanner }: ResidentLayoutClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);

  // Check if on login/auth pages
  const isAuthPage = pathname === "/resident/login" || pathname === "/resident/forgot-code";

  // Determine if on detail page
  const isDetailPage = pathname.split("/").length > 2 &&
    !pathname.endsWith("/login") &&
    !pathname.endsWith("/forgot-code");

  // Fetch session
  useEffect(() => {
    if (isAuthPage) {
      setLoading(false);
      return;
    }

    async function checkSession() {
      try {
        const response = await fetch("/api/resident/auth/session");
        const result = await response.json();

        if (result.authenticated) {
          setSession(result.data);
          // Fetch pending deliveries count
          fetchPendingCount();
        } else {
          router.push("/resident/login");
        }
      } catch {
        router.push("/resident/login");
      } finally {
        setLoading(false);
      }
    }

    checkSession();
  }, [router, isAuthPage]);

  const fetchPendingCount = async () => {
    try {
      const response = await fetch("/api/resident/deliveries");
      if (response.ok) {
        const data = await response.json();
        const pending = (data.deliveries || []).filter(
          (d: { status: string }) => d.status === "PENDING" || d.status === "DELIVERED"
        );
        setPendingCount(pending.length);
      }
    } catch {
      // Ignore
    }
  };

  const handleLogout = useCallback(async () => {
    try {
      await fetch("/api/resident/auth/logout", { method: "POST" });
    } catch (e) {
      console.error(e);
    }
    router.push("/resident/login");
  }, [router]);

  // Don't render layout for auth pages
  if (isAuthPage) {
    return <>{children}</>;
  }

  // Show loading while checking session
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="h-8 w-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600 font-medium">Carregando...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!session) {
    return null;
  }

  return (
    <>
      {/* Mobile Header */}
      <ResidentMobileHeader
        user={session}
        showBack={isDetailPage}
        notificationCount={pendingCount}
        showRefresh={!isDetailPage}
        onRefresh={fetchPendingCount}
      />

      {/* Main Content */}
      <div className="pt-16 pb-24 lg:pt-0 lg:pb-0">
        {children}
      </div>

      {/* Mobile Bottom Navigation */}
      <ResidentMobileNav
        user={session}
        onLogout={handleLogout}
        onScanClick={showScanner}
      />
    </>
  );
}
