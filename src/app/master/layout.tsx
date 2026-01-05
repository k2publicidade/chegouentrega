"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { MasterSidebar } from "@/components/master/MasterSidebar";
import { MasterTopBar } from "@/components/master/MasterTopBar";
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

  // Check if we're on the login page
  const isLoginPage = pathname === "/master/login";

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
        {/* Gradient orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' width='32' height='32' fill='none' stroke='white'%3e%3cpath d='M0 .5H31.5V32'/%3e%3c/svg%3e")`,
          }}
        />
      </div>

      {/* Top Bar */}
      <MasterTopBar user={user} sidebarCollapsed={sidebarCollapsed} />

      {/* Main Container */}
      <div className="flex pt-20">
        {/* Sidebar */}
        <MasterSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Main Content */}
        <motion.main
          className="flex-1 min-h-[calc(100vh-80px)] relative z-10"
          initial={false}
          animate={{
            marginLeft: sidebarCollapsed ? 0 : 0,
            paddingLeft: 0
          }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="p-6 lg:p-8"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </motion.main>
      </div>
    </div>
  );
}
