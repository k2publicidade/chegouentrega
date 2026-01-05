"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  Building2,
  LogOut,
  User,
  ChevronRight,
  Menu,
  X,
  Bell,
  Settings
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.refresh();
    router.push("/admin/login");
  };

  const NavContent = () => (
    <div className="flex flex-col h-full bg-white">
      <div className="p-8">
        <Link href="/admin" className="flex items-center gap-2 tap-feedback">
          <Image
            src="/logo.webp"
            alt="CondomTrack"
            width={140}
            height={35}
            priority
            className="h-9 w-auto"
          />
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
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
        <button
          className="flex items-center gap-3 w-full px-4 py-3 text-slate-500 hover:text-blue-600 font-bold transition-colors tap-feedback group"
        >
          <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-blue-50">
            <User className="h-5 w-5 text-slate-400 group-hover:text-blue-600" />
          </div>
          <div className="min-w-0 text-left">
            <p className="text-sm font-black text-slate-900 truncate">
              {user?.name || "Admin"}
            </p>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">Configurações</p>
          </div>
        </button>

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
  );

  return (
    <>
      {/* Mobile Header / Top Bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/70 backdrop-blur-xl border-b border-slate-100 z-40 flex items-center justify-between px-4">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 text-slate-600 tap-feedback"
        >
          <Menu className="h-6 w-6" />
        </button>

        <Image
          src="/logo.webp"
          alt="CondomTrack"
          width={140}
          height={35}
          priority
          className="h-7 w-auto"
        />

        <div className="flex items-center gap-2">
          <button className="p-2 text-slate-400 tap-feedback">
            <Bell className="h-5 w-5" />
          </button>
          <div className="h-8 w-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-600 font-bold text-xs">
            AD
          </div>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-slate-100 fixed top-0 bottom-0 left-0 z-40">
        <NavContent />
      </aside>

      {/* Mobile Slide-over Menu */}
      <div
        className={cn(
          "fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 transition-opacity duration-300 lg:hidden",
          isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsMobileMenuOpen(false)}
      />
      <aside
        className={cn(
          "fixed top-0 left-0 bottom-0 w-[280px] bg-white z-[60] shadow-2xl transition-transform duration-500 ease-out lg:hidden",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="absolute top-4 right-4 z-10">
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 text-slate-400 hover:text-slate-600 tap-feedback"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <NavContent />
      </aside>
    </>
  );
}
