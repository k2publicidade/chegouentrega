"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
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
  Shield,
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

interface MasterSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export function MasterSidebar({ collapsed = false, onToggle }: MasterSidebarProps) {
  const pathname = usePathname();

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="hidden lg:flex flex-col min-h-[calc(100vh-80px)] bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-r border-white/10 relative"
    >
      {/* Glow effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-500/10 to-transparent" />
      </div>

      {/* Logo */}
      <div className="relative p-4 border-b border-white/10">
        <motion.div
          className="flex items-center gap-3"
          animate={{ justifyContent: collapsed ? "center" : "flex-start" }}
        >
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/30">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <h1 className="text-lg font-bold text-white">CondomTrack</h1>
                <p className="text-xs text-white/50">Painel Master</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 relative z-10">
        <AnimatePresence>
          {!collapsed && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4 px-3"
            >
              Menu Principal
            </motion.p>
          )}
        </AnimatePresence>

        <ul className="space-y-1">
          {navItems.map((item, index) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

            return (
              <motion.li
                key={item.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                {item.disabled ? (
                  <motion.span
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium",
                      "text-white/30 cursor-not-allowed",
                      collapsed && "justify-center"
                    )}
                    title={collapsed ? item.title : undefined}
                  >
                    <item.icon className="h-5 w-5 flex-shrink-0" />
                    <AnimatePresence>
                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex-1 flex items-center justify-between"
                        >
                          {item.title}
                          <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded">
                            Em breve
                          </span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.span>
                ) : (
                  <Link href={item.href}>
                    <motion.div
                      className={cn(
                        "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300",
                        isActive
                          ? "text-white"
                          : "text-white/60 hover:text-white hover:bg-white/5",
                        collapsed && "justify-center"
                      )}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      title={collapsed ? item.title : undefined}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeNav"
                          className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-blue-600/10 rounded-xl border border-blue-500/30"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                      <item.icon className={cn("h-5 w-5 flex-shrink-0 relative z-10", isActive && "text-blue-400")} />
                      <AnimatePresence>
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="relative z-10"
                          >
                            {item.title}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </Link>
                )}
              </motion.li>
            );
          })}
        </ul>
      </nav>

      {/* Toggle Button */}
      <div className="p-4 border-t border-white/10">
        <motion.button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <>
              <ChevronLeft className="h-5 w-5" />
              <span className="text-sm">Recolher</span>
            </>
          )}
        </motion.button>
      </div>
    </motion.aside>
  );
}
