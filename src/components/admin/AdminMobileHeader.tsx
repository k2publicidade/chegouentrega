"use client";

import { memo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedLogo } from "@/components/ui/AnimatedLogo";
import { Bell, Search, X, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface AdminMobileHeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  showSearch?: boolean;
  showNotifications?: boolean;
  notificationCount?: number;
  onSearch?: (query: string) => void;
  className?: string;
}

export const AdminMobileHeader = memo(function AdminMobileHeader({
  title,
  subtitle,
  showBack = false,
  showSearch = true,
  showNotifications = true,
  notificationCount = 0,
  onSearch,
  className,
}: AdminMobileHeaderProps) {
  const router = useRouter();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = () => {
    if (onSearch && searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
    setIsSearchOpen(false);
  };

  return (
    <header
      className={cn(
        "lg:hidden fixed top-0 left-0 right-0 z-40",
        "bg-white/80 backdrop-blur-xl border-b border-slate-200/50",
        className
      )}
    >
      {/* Main Header */}
      <div className="flex items-center justify-between h-16 px-4 pt-safe">
        {/* Left Side */}
        <div className="flex items-center gap-3">
          {showBack ? (
            <motion.button
              onClick={() => router.back()}
              className="p-2 -ml-2 rounded-xl hover:bg-slate-100 active:bg-slate-200 transition-colors"
              whileTap={{ scale: 0.9 }}
            >
              <ChevronLeft className="h-6 w-6 text-slate-700" />
            </motion.button>
          ) : (
            <div className="flex items-center gap-2.5">
              <AnimatedLogo size="sm" />
              <div className="hidden min-[400px]:block">
                <h1 className="text-sm font-bold text-slate-900 leading-none">
                  ChegouEntrega
                </h1>
                <p className="text-[10px] text-slate-400 font-medium">
                  Painel Admin
                </p>
              </div>
            </div>
          )}

          {/* Page Title (when showBack is true) */}
          {showBack && title && (
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-none">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-slate-500">{subtitle}</p>
              )}
            </div>
          )}
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-1">
          {/* Search Button */}
          {showSearch && (
            <motion.button
              onClick={() => setIsSearchOpen(true)}
              className="p-2.5 rounded-xl hover:bg-slate-100 active:bg-slate-200 transition-colors"
              whileTap={{ scale: 0.9 }}
            >
              <Search className="h-5 w-5 text-slate-500" />
            </motion.button>
          )}

          {/* Notifications */}
          {showNotifications && (
            <motion.button
              className="relative p-2.5 rounded-xl hover:bg-slate-100 active:bg-slate-200 transition-colors"
              whileTap={{ scale: 0.9 }}
            >
              <Bell className="h-5 w-5 text-slate-500" />
              {notificationCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] flex items-center justify-center bg-gradient-to-r from-blue-500 to-blue-600 text-white text-[10px] font-bold rounded-full shadow-lg shadow-blue-500/30"
                >
                  {notificationCount > 9 ? "9+" : notificationCount}
                </motion.span>
              )}
            </motion.button>
          )}
        </div>
      </div>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/95 backdrop-blur-xl z-10"
          >
            <div className="flex items-center h-16 px-4 pt-safe gap-3">
              {/* Search Input */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <motion.input
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearchSubmit()}
                  placeholder="Buscar entregas, apartamentos..."
                  autoFocus
                  className={cn(
                    "w-full h-11 pl-10 pr-4 rounded-xl",
                    "bg-slate-100 border border-slate-200",
                    "text-slate-900 placeholder:text-slate-400",
                    "focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20",
                    "transition-all duration-200"
                  )}
                />
              </div>

              {/* Cancel Button */}
              <motion.button
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery("");
                }}
                className="p-2.5 rounded-xl hover:bg-slate-100 active:bg-slate-200 transition-colors"
                whileTap={{ scale: 0.9 }}
              >
                <X className="h-5 w-5 text-slate-500" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
});

// Page Header component for inner pages
export const AdminPageHeader = memo(function AdminPageHeader({
  title,
  subtitle,
  icon: Icon,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ElementType;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("mb-6", className)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-100 to-blue-50 border border-blue-200">
              <Icon className="h-6 w-6 text-blue-600" />
            </div>
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    </motion.div>
  );
});

export default AdminMobileHeader;
