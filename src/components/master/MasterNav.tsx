"use client";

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
    title: "Faturas",
    href: "/master/invoices",
    icon: FileText,
    disabled: true,
  },
  {
    title: "Usuários",
    href: "/master/users",
    icon: Users,
    disabled: true,
  },
  {
    title: "Relatórios",
    href: "/master/reports",
    icon: BarChart3,
    disabled: true,
  },
  {
    title: "Auditoria",
    href: "/master/audit",
    icon: ScrollText,
    disabled: true,
  },
  {
    title: "Configurações",
    href: "/master/settings",
    icon: Settings,
    disabled: true,
  },
];

export function MasterNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden lg:flex flex-col w-64 min-h-[calc(100vh-64px)] bg-white border-r">
      <div className="p-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Menu Principal
        </p>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <li key={item.href}>
                {item.disabled ? (
                  <span
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium",
                      "text-muted-foreground/50 cursor-not-allowed"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.title}
                    <span className="ml-auto text-xs bg-muted px-1.5 py-0.5 rounded">
                      Em breve
                    </span>
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.title}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
