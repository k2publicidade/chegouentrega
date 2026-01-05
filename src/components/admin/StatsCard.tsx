"use client";

import dynamic from 'next/dynamic';
import { ArrowUpIcon, ArrowDownIcon, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, useSpring, useTransform, animate } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

// Lazy load MiniChart to reduce bundle size (recharts: ~84KB)
const MiniChart = dynamic(
  () => import('@/components/shared/Chart').then(mod => ({ default: mod.MiniChart })),
  {
    loading: () => <Skeleton className="h-16 w-full rounded-lg" />,
    ssr: false,
  }
);

interface StatsCardProps {
  title: string;
  value: number | string;
  icon?: React.ReactNode;
  description?: string;
  variant?: 'default' | 'warning' | 'success' | 'info';
  trend?: {
    value: number;
    isUp?: boolean;
    label?: string;
  };
  chartData?: Array<{ name: string; value: number }>;
  className?: string;
}

function AnimatedNumber({ value }: { value: number }) {
  const count = useSpring(0, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });
  const display = useTransform(count, (latest) => Math.round(latest).toLocaleString());

  useEffect(() => {
    count.set(value);
  }, [count, value]);

  return <motion.span>{display}</motion.span>;
}

export function StatsCard({
  title,
  value,
  icon,
  description,
  variant = 'default',
  trend,
  chartData,
  className,
}: StatsCardProps) {
  const isNumber = typeof value === 'number';

  const variants = {
    default: "bg-white border-slate-100",
    warning: "bg-amber-50/50 border-amber-100/50",
    success: "bg-emerald-50/50 border-emerald-100/50",
    info: "bg-blue-50/50 border-blue-100/50",
  };

  const iconColors = {
    default: "bg-slate-50 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600",
    warning: "bg-amber-100 text-amber-600",
    success: "bg-emerald-100 text-emerald-600",
    info: "bg-blue-100 text-blue-600",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "group p-6 md:p-8 rounded-[2.5rem] border shadow-soft hover:shadow-premium transition-all duration-500",
        variants[variant],
        className
      )}
    >
      <div className="flex items-start justify-between mb-6">
        <motion.div
          whileHover={{ scale: 1.1, rotate: 5 }}
          className={cn(
            "h-14 w-14 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-sm",
            iconColors[variant]
          )}
        >
          {icon}
        </motion.div>

        {trend && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-sm",
              trend.isUp !== false
                ? "bg-emerald-100 text-emerald-700"
                : "bg-rose-100 text-rose-700"
            )}
          >
            {trend.isUp !== false ? (
              <ArrowUpIcon className="h-3.5 w-3.5" />
            ) : (
              <ArrowDownIcon className="h-3.5 w-3.5" />
            )}
            <span>{trend.value}%</span>
          </motion.div>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
          {title}
        </p>
        <div className="flex items-baseline gap-2">
          <h3 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            {isNumber ? <AnimatedNumber value={value as number} /> : value}
          </h3>
          {trend?.label && (
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              {trend.label}
            </span>
          )}
        </div>

        {description && (
          <p className="text-xs font-bold text-slate-400 leading-relaxed pt-1">
            {description}
          </p>
        )}
      </div>

      {chartData && chartData.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.6 }}
          whileHover={{ opacity: 1 }}
          className="mt-8 h-16 w-full opacity-60 transition-opacity"
        >
          <MiniChart
            data={chartData}
            color={variant === 'warning' ? '#f59e0b' : variant === 'success' ? '#10b981' : '#3b82f6'}
            type="area"
          />
        </motion.div>
      )}
    </motion.div>
  );
}
