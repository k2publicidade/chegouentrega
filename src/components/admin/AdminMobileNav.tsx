"use client";

import { memo, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Building2,
  Settings,
  Menu,
  X,
  LogOut,
  User,
  ChevronRight,
  HelpCircle,
  Bell,
  CreditCard,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimatedLogo } from "@/components/ui/AnimatedLogo";
import { createClient } from "@/lib/supabase/client";

interface AdminMobileNavProps {
  user?: {
    id?: string;
    name: string | null;
    email: string | null;
  };
}

const navItems = [
  { id: "dashboard", title: "Início", href: "/admin", icon: LayoutDashboard },
  { id: "deliveries", title: "Entregas", href: "/admin/deliveries", icon: Package },
  { id: "apartments", title: "Apartamentos", href: "/admin/apartments", icon: Building2 },
  { id: "settings", title: "Config", href: "/admin/settings", icon: Settings },
  { id: "menu", title: "Menu", href: "#menu", icon: Menu },
];

const drawerItems = [
  { title: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { title: "Entregas", href: "/admin/deliveries", icon: Package },
  { title: "Apartamentos", href: "/admin/apartments", icon: Building2 },
  { title: "Assinatura", href: "/admin/billing", icon: CreditCard },
  { title: "Configurações", href: "/admin/settings", icon: Settings },
  { divider: true },
  { title: "Suporte", href: "/admin/support", icon: HelpCircle },
];

export const AdminMobileNav = memo(function AdminMobileNav({ user }: AdminMobileNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut();
    router.refresh();
    router.push("/admin/login");
  }, [supabase, router]);

  const handleNavClick = useCallback((href: string) => {
    if (href === "#menu") {
      setIsDrawerOpen(true);
    } else {
      router.push(href);
    }
  }, [router]);

  const getActiveTab = useCallback(() => {
    if (pathname === "/admin") return "dashboard";
    if (pathname.startsWith("/admin/deliveries")) return "deliveries";
    if (pathname.startsWith("/admin/apartments")) return "apartments";
    if (pathname.startsWith("/admin/settings")) return "settings";
    return "dashboard";
  }, [pathname]);

  const activeTab = getActiveTab();

  return (
    <>
      {/* Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50">
        <div className="bg-white/80 backdrop-blur-2xl border-t border-slate-200 safe-bottom">
          <div className="flex items-center justify-around h-16 px-2 max-w-md mx-auto">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const Icon = item.icon;

              return (
                <motion.button
                  key={item.id}
                  onClick={() => handleNavClick(item.href)}
                  className="relative flex flex-col items-center justify-center flex-1 h-full py-1 px-1"
                  whileTap={{ scale: 0.9 }}
                >
                  {/* Active Indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="admin-nav-indicator"
                      className="absolute -top-0.5 w-8 h-1 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}

                  {/* Icon */}
                  <div
                    className={cn(
                      "relative flex items-center justify-center w-10 h-10 rounded-2xl transition-all duration-200",
                      isActive
                        ? "bg-blue-50"
                        : "hover:bg-slate-100"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5 transition-colors duration-200",
                        isActive ? "text-blue-600" : "text-slate-400"
                      )}
                    />
                    {/* Notification badge for menu */}
                    {item.id === "menu" && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full" />
                    )}
                  </div>

                  {/* Label */}
                  <span
                    className={cn(
                      "text-[10px] font-semibold mt-0.5 transition-colors duration-200",
                      isActive ? "text-blue-600" : "text-slate-400"
                    )}
                  >
                    {item.title}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Drawer Overlay */}
      <AnimatePresence>
        {isDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm lg:hidden"
            onClick={() => setIsDrawerOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Drawer Content */}
      <AnimatePresence>
        {isDrawerOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 w-[85%] max-w-[320px] z-50 bg-white shadow-2xl lg:hidden"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <AnimatedLogo size="sm" animated={false} />
                <div>
                  <h2 className="text-sm font-bold text-slate-900 leading-none">
                    ChegouEntrega
                  </h2>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Painel Admin
                  </p>
                </div>
              </div>
              <motion.button
                onClick={() => setIsDrawerOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 active:bg-slate-200 transition-colors"
                whileTap={{ scale: 0.9 }}
              >
                <X className="h-5 w-5 text-slate-400" />
              </motion.button>
            </div>

            {/* User Card */}
            <div className="p-4">
              <div className="flex items-center gap-3 p-4 bg-gradient-to-br from-blue-50 to-slate-50 rounded-2xl border border-blue-100">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <User className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 truncate">
                    {user?.name || "Administrador"}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {user?.email || "admin@condominio.com"}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation Items */}
            <div className="flex-1 overflow-y-auto px-4 py-2">
              {drawerItems.map((item, index) => {
                if ("divider" in item) {
                  return (
                    <div key={index} className="my-3 border-t border-slate-100" />
                  );
                }

                const isActive = pathname === item.href ||
                  (item.href !== "/admin" && pathname.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <motion.button
                    key={item.href}
                    onClick={() => {
                      router.push(item.href);
                      setIsDrawerOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200 mb-1",
                      isActive
                        ? "bg-blue-50 text-blue-600"
                        : "text-slate-600 hover:bg-slate-50"
                    )}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div
                      className={cn(
                        "p-2 rounded-xl transition-colors",
                        isActive ? "bg-blue-100" : "bg-slate-100"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-5 w-5",
                          isActive ? "text-blue-600" : "text-slate-400"
                        )}
                      />
                    </div>
                    <span className="flex-1 text-left font-semibold">
                      {item.title}
                    </span>
                    <ChevronRight
                      className={cn(
                        "h-4 w-4",
                        isActive ? "text-blue-400" : "text-slate-300"
                      )}
                    />
                  </motion.button>
                );
              })}
            </div>

            {/* Logout Button */}
            <div className="p-4 border-t border-slate-100 safe-bottom">
              <motion.button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-rose-600 hover:bg-rose-50 transition-colors"
                whileTap={{ scale: 0.98 }}
              >
                <div className="p-2 rounded-xl bg-rose-50">
                  <LogOut className="h-5 w-5 text-rose-500" />
                </div>
                <span className="font-semibold">Sair da conta</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});

export default AdminMobileNav;
