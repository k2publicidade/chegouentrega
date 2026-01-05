"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { MasterNav } from "@/components/master/MasterNav";
import { MasterHeader } from "@/components/master/MasterHeader";
import { Loader2 } from "lucide-react";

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
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <MasterHeader user={user} />
      <div className="flex">
        <MasterNav />
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
