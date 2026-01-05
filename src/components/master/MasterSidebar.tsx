"use client";

import * as React from "react";
import { memo, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  FileText,
  Settings,
  BarChart3,
  Users,
  ScrollText,
  ChevronLeft,
  ChevronRight,
  Repeat,
} from "lucide-react";

const navItems = [
  {
    title: "Dashboard",
    href: "/master/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Condomínios",
    href: "/master/condominiums",
    icon: Building2,
  },
  {
    title: "Planos",
    href: "/master/plans",
    icon: CreditCard,
  },
  {
    title: "Assinaturas",
    href: "/master/subscriptions",
    icon: Repeat,
  },
  {
    title: "Faturas",
    href: "/master/invoices",
    icon: FileText,
  },
  {
    title: "Usuários",
    href: "/master/users",
    icon: Users,
  },
  {
    title: "Relatórios",
    href: "/master/reports",
    icon: BarChart3,
  },
  {
    title: "Auditoria",
    href: "/master/audit",
    icon: ScrollText,
  },
  {
    title: "Configurações",
    href: "/master/settings",
    icon: Settings,
  },
];

interface MasterSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

// Memoized nav item to prevent re-renders
const NavItem = memo(function NavItem({
  item,
  isActive,
  collapsed,
}: {
  item: typeof navItems[0];
  isActive: boolean;
  collapsed: boolean;
}) {
  return (
    <li>
      <Link href={item.href} prefetch={true}>
        <div
          className={cn(
            "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium",
            "transition-all duration-150 ease-out",
            "hover:scale-[1.02] active:scale-[0.98]",
            isActive
              ? "text-white bg-gradient-to-r from-blue-500/20 to-blue-600/10 border border-blue-500/30"
              : "text-white/70 hover:text-white hover:bg-white/5",
            collapsed && "justify-center"
          )}
          title={collapsed ? item.title : undefined}
        >
          <item.icon className={cn("h-5 w-5 flex-shrink-0", isActive && "text-blue-400")} />
          {!collapsed && (
            <span className="transition-opacity duration-150">
              {item.title}
            </span>
          )}
        </div>
      </Link>
    </li>
  );
});

export const MasterSidebar = memo(function MasterSidebar({ collapsed = false, onToggle }: MasterSidebarProps) {
  const pathname = usePathname();

  // Memoize active states to prevent recalculation
  const activeStates = useMemo(() => {
    return navItems.map(item =>
      pathname === item.href || pathname.startsWith(item.href + "/")
    );
  }, [pathname]);

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col min-h-[calc(100vh-80px)]",
        "bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950",
        "border-r border-white/10 relative",
        "transition-all duration-200 ease-out",
        collapsed ? "w-20" : "w-[260px]"
      )}
    >
      {/* Glow effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-500/10 to-transparent" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 relative z-10">
        {!collapsed && (
          <p className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-4 px-3 transition-opacity duration-150">
            Menu Principal
          </p>
        )}

        <ul className="space-y-1">
          {navItems.map((item, index) => (
            <NavItem
              key={item.href}
              item={item}
              isActive={activeStates[index]}
              collapsed={collapsed}
            />
          ))}
        </ul>
      </nav>

      {/* Toggle Button */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={onToggle}
          className={cn(
            "w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl",
            "text-white/70 hover:text-white hover:bg-white/5",
            "transition-all duration-150 ease-out",
            "hover:scale-[1.02] active:scale-[0.98]"
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <>
              <ChevronLeft className="h-5 w-5" />
              <span className="text-sm">Recolher</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
});
