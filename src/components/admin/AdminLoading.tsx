"use client";

import { motion } from "framer-motion";
import { AnimatedLogo } from "@/components/ui/AnimatedLogo";

interface AdminLoadingProps {
  message?: string;
  fullScreen?: boolean;
}

export function AdminLoading({
  message = "Carregando...",
  fullScreen = false,
}: AdminLoadingProps) {
  const containerClasses = fullScreen
    ? "fixed inset-0 flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50/30 z-50"
    : "min-h-[60vh] flex items-center justify-center";

  return (
    <div className={containerClasses}>
      <motion.div
        className="flex flex-col items-center gap-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {/* Animated Logo - Clean, centered */}
        <AnimatedLogo fillColor="brand" size="2xl" animated={true} />

        {/* Loading text */}
        <motion.div
          className="flex flex-col items-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <span className="text-lg font-medium text-slate-600">
            {message}
          </span>

          {/* Loading dots */}
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full bg-blue-500/50"
                animate={{
                  scale: [1, 1.4, 1],
                  opacity: [0.3, 1, 0.3],
                }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  delay: i * 0.15,
                }}
              />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
