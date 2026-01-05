"use client";

import { motion } from "framer-motion";
import { AnimatedLogo } from "@/components/ui/AnimatedLogo";

interface MasterLoadingProps {
  message?: string;
  fullScreen?: boolean;
}

export function MasterLoading({
  message = "Carregando...",
  fullScreen = true,
}: MasterLoadingProps) {
  const containerClasses = fullScreen
    ? "min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950"
    : "flex items-center justify-center py-12";

  return (
    <div className={containerClasses}>
      <motion.div
        className="flex flex-col items-center gap-6"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Animated Logo with pulsing glow */}
        <motion.div
          className="relative"
          animate={{
            boxShadow: [
              "0 0 20px rgba(255, 255, 255, 0.1)",
              "0 0 40px rgba(255, 255, 255, 0.2)",
              "0 0 20px rgba(255, 255, 255, 0.1)"
            ]
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <AnimatedLogo fillColor="white" size="xl" animated={true} />
        </motion.div>

        {/* Loading text with animation */}
        <motion.div
          className="flex flex-col items-center gap-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-2">
            <motion.span
              className="text-lg font-semibold text-white"
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              {message}
            </motion.span>
          </div>

          {/* Loading dots */}
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full bg-white/60"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.4, 1, 0.4],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
              />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
