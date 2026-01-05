"use client";

import { memo, useState } from "react";
import { motion } from "framer-motion";
import { PremiumAnimatedLogo } from "@/components/ui/PremiumAnimatedLogo";
import { Search, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { NotificationDropdown } from "@/components/shared/NotificationDropdown";
import { SearchOverlay } from "@/components/shared/SearchOverlay";

interface MasterMobileHeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  showSearch?: boolean;
  showNotifications?: boolean;
  className?: string;
}

export const MasterMobileHeader = memo(function MasterMobileHeader({
  title,
  subtitle,
  showBack = false,
  showSearch = true,
  showNotifications = true,
  className,
}: MasterMobileHeaderProps) {
  const router = useRouter();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <header
      className={cn(
        "lg:hidden fixed top-0 left-0 right-0 z-40",
        "bg-slate-900/80 backdrop-blur-xl border-b border-white/10",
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
              className="p-2 -ml-2 rounded-xl hover:bg-white/5 active:bg-white/10 transition-colors"
              whileTap={{ scale: 0.9 }}
            >
              <ChevronLeft className="h-6 w-6 text-white" />
            </motion.button>
          ) : (
            <div className="flex items-center ml-[7px]">
              <PremiumAnimatedLogo size="sm" variant="white" />
            </div>
          )}

          {/* Page Title (when showBack is true) */}
          {showBack && title && (
            <div>
              <h1 className="text-base font-bold text-white leading-none">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-white/50">{subtitle}</p>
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
              className="p-2.5 rounded-xl hover:bg-white/5 active:bg-white/10 transition-colors"
              whileTap={{ scale: 0.9 }}
            >
              <Search className="h-5 w-5 text-white/70" />
            </motion.button>
          )}

          {/* Notifications */}
          {showNotifications && (
            <NotificationDropdown
              panel="master"
              variant="dark"
              triggerClassName="p-2.5 rounded-xl"
            />
          )}
        </div>
      </div>

      {/* Search Overlay */}
      <SearchOverlay
        panel="master"
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        variant="dark"
        placeholder="Buscar condominios, planos, faturas..."
      />
    </header>
  );
});

// Page Header component for inner pages
export const MasterPageHeader = memo(function MasterPageHeader({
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
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/30">
              <Icon className="h-6 w-6 text-blue-400" />
            </div>
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-white/60 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    </motion.div>
  );
});
