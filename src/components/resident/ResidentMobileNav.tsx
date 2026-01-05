"use client";

import { memo, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Package,
  ScanLine,
  Clock,
  Menu,
  X,
  LogOut,
  User,
  ChevronRight,
  HelpCircle,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimatedLogo } from "@/components/ui/AnimatedLogo";

interface ResidentMobileNavProps {
  user?: {
    apartmentNumber?: string;
    apartmentBlock?: string | null;
    residentName?: string | null;
    condominiumName?: string;
  };
  onLogout?: () => void;
  onScanClick?: () => void;
}

const navItems = [
  { id: "home", title: "Início", href: "/resident", icon: Home },
  { id: "history", title: "Histórico", href: "/resident#historico", icon: Clock },
  { id: "scan", title: "Escanear", href: "#scan", icon: ScanLine, isMain: true },
  { id: "deliveries", title: "Entregas", href: "/resident", icon: Package },
  { id: "menu", title: "Menu", href: "#menu", icon: Menu },
];

const drawerItems = [
  { title: "Início", href: "/resident", icon: Home },
  { title: "Minhas Entregas", href: "/resident", icon: Package },
  { title: "Escanear QR Code", href: "/resident/scan", icon: ScanLine },
  { divider: true },
  { title: "Ajuda", href: "/resident/help", icon: HelpCircle },
];

export const ResidentMobileNav = memo(function ResidentMobileNav({
  user,
  onLogout,
  onScanClick,
}: ResidentMobileNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleNavClick = useCallback((href: string, isMain?: boolean) => {
    if (href === "#menu") {
      setIsDrawerOpen(true);
    } else if (href === "#scan" || isMain) {
      if (onScanClick) {
        onScanClick();
      } else {
        router.push("/resident/scan");
      }
    } else if (href.includes("#")) {
      const element = document.getElementById(href.split("#")[1]);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      router.push(href);
    }
  }, [router, onScanClick]);

  const getActiveTab = useCallback(() => {
    if (pathname === "/resident") return "home";
    if (pathname.startsWith("/resident/scan")) return "scan";
    return "home";
  }, [pathname]);

  const activeTab = getActiveTab();

  return (
    <>
      {/* Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50">
        <div className="bg-white/90 backdrop-blur-2xl border-t border-slate-200/50 safe-bottom shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <div className="flex items-center justify-around h-20 px-2 max-w-md mx-auto">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const Icon = item.icon;

              // Botão central (Escanear)
              if (item.isMain) {
                return (
                  <div key={item.id} className="relative -mt-8">
                    <motion.button
                      onClick={() => handleNavClick(item.href, true)}
                      className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-4 rounded-[1.75rem] shadow-xl shadow-blue-500/30 active:scale-90 transition-all"
                      whileTap={{ scale: 0.9 }}
                    >
                      <Icon className="h-7 w-7" />
                    </motion.button>
                  </div>
                );
              }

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
                      layoutId="resident-nav-indicator"
                      className="absolute -top-0.5 w-8 h-1 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}

                  {/* Icon */}
                  <div
                    className={cn(
                      "relative flex items-center justify-center w-10 h-10 rounded-2xl transition-all duration-200",
                      isActive ? "bg-blue-50" : "hover:bg-slate-100"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5 transition-colors duration-200",
                        isActive ? "text-blue-600" : "text-slate-400"
                      )}
                    />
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
                <AnimatedLogo size="sm" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900 leading-none">
                    ChegouEntrega
                  </h2>
                  <p className="text-[10px] text-slate-400 font-medium">
                    {user?.condominiumName || "Morador"}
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
                  <span className="text-white font-bold text-lg">
                    {user?.apartmentNumber || "?"}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 truncate">
                    {user?.residentName || "Morador"}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    Apto {user?.apartmentNumber}
                    {user?.apartmentBlock && ` - Bloco ${user.apartmentBlock}`}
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

                const isActive = pathname === item.href;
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
                onClick={() => {
                  setIsDrawerOpen(false);
                  onLogout?.();
                }}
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

export default ResidentMobileNav;
