"use client";

import { memo, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Building2,
  FileText,
  BarChart3,
  Menu,
  X,
  CreditCard,
  Users,
  ScrollText,
  Settings,
  LogOut,
  ChevronRight,
} from "lucide-react";

// Primary nav items (shown in bottom bar)
const primaryNavItems = [
  { title: "Home", href: "/master/dashboard", icon: LayoutDashboard },
  { title: "Condos", href: "/master/condominiums", icon: Building2 },
  { title: "Faturas", href: "/master/invoices", icon: FileText },
  { title: "Reports", href: "/master/reports", icon: BarChart3 },
];

// Secondary nav items (shown in drawer)
const secondaryNavItems = [
  { title: "Planos", href: "/master/plans", icon: CreditCard },
  { title: "Usuários", href: "/master/users", icon: Users },
  { title: "Auditoria", href: "/master/audit", icon: ScrollText },
  { title: "Configurações", href: "/master/settings", icon: Settings },
];

interface MasterMobileNavProps {
  user?: {
    name: string;
    email: string;
    role: string;
  };
  onLogout?: () => void;
}

// Memoized nav item for bottom bar
const BottomNavItem = memo(function BottomNavItem({
  item,
  isActive,
}: {
  item: typeof primaryNavItems[0];
  isActive: boolean;
}) {
  return (
    <Link href={item.href} prefetch={true} className="flex-1">
      <motion.div
        className={cn(
          "flex flex-col items-center justify-center py-2 relative",
          "transition-colors duration-150"
        )}
        whileTap={{ scale: 0.9 }}
      >
        {/* Active indicator pill */}
        {isActive && (
          <motion.div
            layoutId="activeTab"
            className="absolute -top-1 w-12 h-1 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full"
            transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
          />
        )}

        {/* Icon with glow effect when active */}
        <div className={cn(
          "relative p-1.5 rounded-xl transition-all duration-200",
          isActive && "bg-blue-500/20"
        )}>
          <item.icon
            className={cn(
              "h-5 w-5 transition-colors duration-200",
              isActive ? "text-blue-400" : "text-white/50"
            )}
          />
          {isActive && (
            <div className="absolute inset-0 bg-blue-400/20 rounded-xl blur-md" />
          )}
        </div>

        {/* Label */}
        <span
          className={cn(
            "text-[10px] font-semibold mt-1 transition-colors duration-200",
            isActive ? "text-blue-400" : "text-white/50"
          )}
        >
          {item.title}
        </span>
      </motion.div>
    </Link>
  );
});

// Drawer menu item
const DrawerMenuItem = memo(function DrawerMenuItem({
  item,
  isActive,
  onClick,
}: {
  item: typeof secondaryNavItems[0];
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <Link href={item.href} prefetch={true} onClick={onClick}>
      <motion.div
        className={cn(
          "flex items-center gap-4 px-4 py-3.5 rounded-2xl mx-2",
          "transition-all duration-200",
          isActive
            ? "bg-gradient-to-r from-blue-500/20 to-blue-600/10 border border-blue-500/30"
            : "hover:bg-white/5 active:bg-white/10"
        )}
        whileTap={{ scale: 0.98 }}
      >
        <div className={cn(
          "p-2.5 rounded-xl",
          isActive ? "bg-blue-500/20" : "bg-white/5"
        )}>
          <item.icon
            className={cn(
              "h-5 w-5",
              isActive ? "text-blue-400" : "text-white/70"
            )}
          />
        </div>
        <span className={cn(
          "flex-1 font-medium",
          isActive ? "text-white" : "text-white/80"
        )}>
          {item.title}
        </span>
        <ChevronRight className={cn(
          "h-4 w-4 transition-transform",
          isActive ? "text-blue-400" : "text-white/30"
        )} />
      </motion.div>
    </Link>
  );
});

export const MasterMobileNav = memo(function MasterMobileNav({
  user,
  onLogout,
}: MasterMobileNavProps) {
  const pathname = usePathname();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Memoize active states
  const primaryActiveStates = useMemo(() => {
    return primaryNavItems.map(item =>
      pathname === item.href || pathname.startsWith(item.href + "/")
    );
  }, [pathname]);

  const secondaryActiveStates = useMemo(() => {
    return secondaryNavItems.map(item =>
      pathname === item.href || pathname.startsWith(item.href + "/")
    );
  }, [pathname]);

  const isSecondaryActive = secondaryActiveStates.some(Boolean);

  return (
    <>
      {/* Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50">
        {/* Blur backdrop */}
        <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xl border-t border-white/10" />

        {/* Safe area padding for iOS */}
        <div className="relative flex items-center justify-around px-2 pb-safe pt-1">
          {primaryNavItems.map((item, index) => (
            <BottomNavItem
              key={item.href}
              item={item}
              isActive={primaryActiveStates[index]}
            />
          ))}

          {/* Menu button */}
          <motion.button
            onClick={() => setIsDrawerOpen(true)}
            className="flex-1 flex flex-col items-center justify-center py-2"
            whileTap={{ scale: 0.9 }}
          >
            <div className={cn(
              "relative p-1.5 rounded-xl transition-all duration-200",
              isSecondaryActive && "bg-blue-500/20"
            )}>
              <Menu className={cn(
                "h-5 w-5 transition-colors duration-200",
                isSecondaryActive ? "text-blue-400" : "text-white/50"
              )} />
            </div>
            <span className={cn(
              "text-[10px] font-semibold mt-1 transition-colors duration-200",
              isSecondaryActive ? "text-blue-400" : "text-white/50"
            )}>
              Menu
            </span>
          </motion.button>
        </div>
      </nav>

      {/* Full-screen Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsDrawerOpen(false)}
            />

            {/* Drawer Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="lg:hidden fixed top-0 right-0 bottom-0 w-[85%] max-w-sm z-50 bg-gradient-to-b from-slate-900 to-slate-950"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between p-4 pt-safe border-b border-white/10">
                <div>
                  <h2 className="text-lg font-bold text-white">Menu</h2>
                  <p className="text-xs text-white/50">Navegação adicional</p>
                </div>
                <motion.button
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                  whileTap={{ scale: 0.9 }}
                >
                  <X className="h-5 w-5 text-white/70" />
                </motion.button>
              </div>

              {/* User Card */}
              {user && (
                <div className="mx-4 mt-4 p-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/30">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">{user.name}</p>
                      <p className="text-xs text-white/60 truncate">{user.email}</p>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-400 text-xs font-medium">
                      {user.role === "SUPER_ADMIN" ? "Super Admin" : "Admin"}
                    </span>
                  </div>
                </div>
              )}

              {/* Nav Items */}
              <div className="mt-6 space-y-1">
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wider px-6 mb-3">
                  Mais opções
                </p>
                {secondaryNavItems.map((item, index) => (
                  <DrawerMenuItem
                    key={item.href}
                    item={item}
                    isActive={secondaryActiveStates[index]}
                    onClick={() => setIsDrawerOpen(false)}
                  />
                ))}
              </div>

              {/* Logout Button */}
              {onLogout && (
                <div className="absolute bottom-0 left-0 right-0 p-4 pb-safe border-t border-white/10">
                  <motion.button
                    onClick={onLogout}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-red-500/10 text-red-400 font-medium transition-colors hover:bg-red-500/20 active:bg-red-500/30"
                    whileTap={{ scale: 0.98 }}
                  >
                    <LogOut className="h-5 w-5" />
                    Sair da conta
                  </motion.button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
});
