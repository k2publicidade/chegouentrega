"use client";

import { memo, useEffect, useRef } from "react";
import { motion, AnimatePresence, useDragControls, PanInfo } from "framer-motion";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

interface MasterBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  snapPoints?: number[];
  initialSnap?: number;
  className?: string;
}

export const MasterBottomSheet = memo(function MasterBottomSheet({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  snapPoints = [0.5, 0.9],
  initialSnap = 0,
  className,
}: MasterBottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const handleDragEnd = (_: never, info: PanInfo) => {
    // Close if dragged down significantly or with high velocity
    if (info.offset.y > 100 || info.velocity.y > 500) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            ref={sheetRef}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{
              type: "spring",
              damping: 30,
              stiffness: 300,
            }}
            drag="y"
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={handleDragEnd}
            className={cn(
              "fixed bottom-0 left-0 right-0 z-50",
              "bg-gradient-to-b from-slate-900 to-slate-950",
              "rounded-t-[28px] shadow-2xl shadow-black/50",
              "max-h-[90vh] overflow-hidden",
              className
            )}
          >
            {/* Drag Handle */}
            <div
              className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Header */}
            {(title || subtitle) && (
              <div className="flex items-start justify-between px-5 pb-4 border-b border-white/10">
                <div>
                  {title && (
                    <h2 className="text-lg font-bold text-white">{title}</h2>
                  )}
                  {subtitle && (
                    <p className="text-sm text-white/50 mt-0.5">{subtitle}</p>
                  )}
                </div>
                <motion.button
                  onClick={onClose}
                  className="p-2 -mr-2 rounded-xl hover:bg-white/5 active:bg-white/10 transition-colors"
                  whileTap={{ scale: 0.9 }}
                >
                  <X className="h-5 w-5 text-white/50" />
                </motion.button>
              </div>
            )}

            {/* Content */}
            <div className="overflow-y-auto max-h-[calc(90vh-100px)] overscroll-contain pb-safe">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
});

// Quick Action Item for Bottom Sheet
export const QuickActionItem = memo(function QuickActionItem({
  icon: Icon,
  title,
  subtitle,
  onClick,
  variant = "default",
  disabled = false,
}: {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
  onClick?: () => void;
  variant?: "default" | "primary" | "danger";
  disabled?: boolean;
}) {
  const variants = {
    default: {
      bg: "bg-white/5 hover:bg-white/10",
      icon: "text-white/70",
      title: "text-white",
      subtitle: "text-white/50",
    },
    primary: {
      bg: "bg-blue-500/10 hover:bg-blue-500/20",
      icon: "text-blue-400",
      title: "text-blue-400",
      subtitle: "text-blue-400/60",
    },
    danger: {
      bg: "bg-red-500/10 hover:bg-red-500/20",
      icon: "text-red-400",
      title: "text-red-400",
      subtitle: "text-red-400/60",
    },
  };

  const v = variants[variant];

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full flex items-center gap-4 p-4 rounded-2xl transition-colors",
        v.bg,
        disabled && "opacity-50 cursor-not-allowed"
      )}
      whileTap={disabled ? {} : { scale: 0.98 }}
    >
      <div className={cn("p-3 rounded-xl", v.bg)}>
        <Icon className={cn("h-5 w-5", v.icon)} />
      </div>
      <div className="flex-1 text-left">
        <p className={cn("font-medium", v.title)}>{title}</p>
        {subtitle && (
          <p className={cn("text-sm", v.subtitle)}>{subtitle}</p>
        )}
      </div>
    </motion.button>
  );
});

// Floating Action Button
export const MasterFAB = memo(function MasterFAB({
  icon: Icon,
  onClick,
  label,
  className,
}: {
  icon: React.ElementType;
  onClick: () => void;
  label?: string;
  className?: string;
}) {
  return (
    <motion.button
      onClick={onClick}
      className={cn(
        "lg:hidden fixed right-4 z-40",
        "flex items-center gap-2 px-4 py-3.5 rounded-2xl",
        "bg-gradient-to-r from-blue-500 to-blue-600",
        "text-white font-semibold shadow-lg shadow-blue-500/30",
        "active:shadow-md transition-shadow",
        // Position above bottom nav
        "bottom-[calc(4rem+env(safe-area-inset-bottom)+1rem)]",
        className
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <Icon className="h-5 w-5" />
      {label && <span className="text-sm">{label}</span>}
    </motion.button>
  );
});
