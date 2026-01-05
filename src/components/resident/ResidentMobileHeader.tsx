"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { AnimatedLogo } from "@/components/ui/AnimatedLogo";
import { Bell, ChevronLeft, MapPin, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface ResidentMobileHeaderProps {
  user?: {
    apartmentNumber?: string;
    apartmentBlock?: string | null;
    residentName?: string | null;
    condominiumName?: string;
  };
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  showNotifications?: boolean;
  notificationCount?: number;
  showRefresh?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  className?: string;
}

export const ResidentMobileHeader = memo(function ResidentMobileHeader({
  user,
  title,
  subtitle,
  showBack = false,
  showNotifications = true,
  notificationCount = 0,
  showRefresh = false,
  onRefresh,
  isRefreshing = false,
  className,
}: ResidentMobileHeaderProps) {
  const router = useRouter();

  return (
    <header
      className={cn(
        "lg:hidden fixed top-0 left-0 right-0 z-40",
        "bg-white/80 backdrop-blur-xl border-b border-slate-100/50",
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
            <motion.div
              whileHover={{ scale: 1.05, rotate: 2 }}
              className="relative"
            >
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 transform -rotate-2">
                <span className="text-white font-bold text-lg">
                  {user?.apartmentNumber || "?"}
                </span>
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 bg-green-500 border-2 border-white rounded-full shadow-sm" />
            </motion.div>
          )}

          {/* User Info or Page Title */}
          {showBack && title ? (
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-none">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-slate-500">{subtitle}</p>
              )}
            </div>
          ) : (
            <div className="min-w-0">
              <h1 className="text-lg font-black text-slate-900 tracking-tight truncate">
                {user?.residentName?.split(" ")[0] || "Morador"}
              </h1>
              <div className="flex items-center gap-1.5 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
                <MapPin className="h-3 w-3" />
                <span className="truncate">
                  {user?.apartmentBlock ? `Bloco ${user.apartmentBlock} - ` : ""}
                  Apt {user?.apartmentNumber}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-1">
          {/* Refresh Button */}
          {showRefresh && (
            <motion.button
              onClick={onRefresh}
              className="p-2.5 rounded-xl hover:bg-slate-100 active:bg-slate-200 transition-colors"
              whileTap={{ scale: 0.9 }}
              disabled={isRefreshing}
            >
              <RefreshCw
                className={cn(
                  "h-5 w-5 text-slate-500",
                  isRefreshing && "animate-spin"
                )}
              />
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
    </header>
  );
});

export default ResidentMobileHeader;
