"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Building2,
  LogOut,
  User,
  ChevronRight,
  Settings
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatedLogo } from "@/components/ui/AnimatedLogo";

const navItems = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Entregas", href: "/admin/deliveries", icon: Package },
  { name: "Apartamentos", href: "/admin/apartments", icon: Building2 },
  { name: "Configurações", href: "/admin/settings", icon: Settings },
];

interface AdminNavProps {
  user?: {
    name: string | null;
    email: string | null;
  };
}

export default function AdminNav({ user }: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.refresh();
    router.push("/admin/login");
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-slate-100 fixed top-0 bottom-0 left-0 z-40">
        <div className="flex flex-col h-full bg-white">
          <div className="p-8">
            <Link href="/admin" className="flex items-center gap-2.5 tap-feedback">
              <AnimatedLogo size="md" />
              <div>
                <h1 className="text-base font-bold text-slate-900 leading-none">
                  ChegouEntrega
                </h1>
                <p className="text-[10px] text-slate-400 font-medium">
                  Painel Admin
                </p>
              </div>
            </Link>
          </div>

          <nav className="flex-1 px-4 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href ||
                (item.href !== "/admin" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all duration-300 group tap-feedback",
                    isActive
                      ? "bg-blue-600 text-white shadow-premium shadow-blue-200"
                      : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
                  )}
                >
                  <item.icon className={cn(
                    "h-5 w-5 transition-transform duration-300 group-hover:scale-110",
                    isActive ? "text-white" : "text-slate-400 group-hover:text-blue-600"
                  )} />
                  <span className="flex-1">{item.name}</span>
                  {isActive && <ChevronRight className="h-4 w-4 text-white/50" />}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-100 space-y-4">
            <div className="flex items-center gap-3 w-full px-4 py-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-100 to-blue-50 border border-blue-200 flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div className="min-w-0 text-left">
                <p className="text-sm font-black text-slate-900 truncate">
                  {user?.name || "Admin"}
                </p>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">Administrador</p>
              </div>
            </div>

            <Button
              onClick={handleLogout}
              variant="ghost"
              className="w-full flex items-center justify-start gap-3 px-4 py-3 rounded-2xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 font-bold transition-all tap-feedback"
            >
              <LogOut className="h-5 w-5" />
              <span>Sair do Painel</span>
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
