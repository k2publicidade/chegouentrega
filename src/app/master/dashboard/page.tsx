"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn, formatCurrency } from "@/lib/utils";
import {
  Building2,
  Users,
  Package,
  CreditCard,
  TrendingUp,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Clock,
  Activity,
  Zap,
} from "lucide-react";

interface DashboardStats {
  totalCondominiums: number;
  activeCondominiums: number;
  totalApartments: number;
  totalResidents: number;
  totalDeliveries: number;
  pendingDeliveries: number;
  totalPlans: number;
  activePlans: number;
  monthlyRevenue: number;
  recentCondominiums: Array<{
    id: string;
    name: string;
    createdAt: string;
    _count: { apartments: number };
  }>;
}

// Animated stat card component
function StatCard({
  title,
  value,
  subValue,
  icon: Icon,
  trend,
  trendValue,
  color,
  delay,
  href,
}: {
  title: string;
  value: number | string;
  subValue: string;
  icon: React.ElementType;
  trend?: "up" | "down";
  trendValue?: string;
  color: "blue" | "purple" | "green" | "orange" | "pink";
  delay: number;
  href?: string;
}) {
  const colorClasses = {
    blue: {
      bg: "from-blue-500/20 to-blue-600/10",
      border: "border-blue-500/30",
      icon: "text-blue-400",
      glow: "shadow-blue-500/20",
      hover: "hover:border-blue-500/50 hover:shadow-blue-500/30",
    },
    purple: {
      bg: "from-purple-500/20 to-purple-600/10",
      border: "border-purple-500/30",
      icon: "text-purple-400",
      glow: "shadow-purple-500/20",
      hover: "hover:border-purple-500/50 hover:shadow-purple-500/30",
    },
    green: {
      bg: "from-emerald-500/20 to-emerald-600/10",
      border: "border-emerald-500/30",
      icon: "text-emerald-400",
      glow: "shadow-emerald-500/20",
      hover: "hover:border-emerald-500/50 hover:shadow-emerald-500/30",
    },
    orange: {
      bg: "from-orange-500/20 to-orange-600/10",
      border: "border-orange-500/30",
      icon: "text-orange-400",
      glow: "shadow-orange-500/20",
      hover: "hover:border-orange-500/50 hover:shadow-orange-500/30",
    },
    pink: {
      bg: "from-pink-500/20 to-pink-600/10",
      border: "border-pink-500/30",
      icon: "text-pink-400",
      glow: "shadow-pink-500/20",
      hover: "hover:border-pink-500/50 hover:shadow-pink-500/30",
    },
  };

  const classes = colorClasses[color];

  const content = (
    <motion.div
      className={cn(
        "relative p-6 rounded-2xl border bg-gradient-to-br backdrop-blur-sm",
        "transition-all duration-500 cursor-pointer",
        classes.bg,
        classes.border,
        classes.glow,
        classes.hover,
        "shadow-lg"
      )}
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Glow effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div
            className={cn(
              "p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10",
              classes.icon
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
          {trend && trendValue && (
            <div
              className={cn(
                "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
                trend === "up"
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-red-500/20 text-red-400"
              )}
            >
              {trend === "up" ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {trendValue}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <p className="text-sm text-white/60">{title}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          <p className="text-xs text-white/40">{subValue}</p>
        </div>
      </div>
    </motion.div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      {href ? <Link href={href}>{content}</Link> : content}
    </motion.div>
  );
}

// Animated action card
function ActionCard({
  title,
  description,
  items,
  icon: Icon,
  delay,
}: {
  title: string;
  description: string;
  items: Array<{ label: string; count: number; color: string }>;
  icon: React.ElementType;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="relative p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-600/10 border border-orange-500/30">
          <Icon className="h-5 w-5 text-orange-400" />
        </div>
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="text-xs text-white/50">{description}</p>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: delay + 0.1 * index }}
            className="flex items-center gap-3"
          >
            <span
              className={cn("w-2 h-2 rounded-full", item.color)}
            />
            <span className="text-sm text-white/70 flex-1">{item.label}</span>
            <span className="text-sm font-semibold text-white">{item.count}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// Recent condominiums card
function RecentCondosCard({
  condominiums,
  delay,
}: {
  condominiums: DashboardStats["recentCondominiums"];
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="relative p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/30">
            <Building2 className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white">Condomínios Recentes</h3>
            <p className="text-xs text-white/50">Últimos cadastros</p>
          </div>
        </div>
        <Link
          href="/master/condominiums"
          className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
        >
          Ver todos
        </Link>
      </div>

      {condominiums && condominiums.length > 0 ? (
        <div className="space-y-3">
          {condominiums.map((condo, index) => (
            <motion.div
              key={condo.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delay + 0.1 * index }}
              className="group flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 border border-white/10 flex items-center justify-center">
                  <Building2 className="h-4 w-4 text-white/60" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">
                    {condo.name}
                  </p>
                  <p className="text-xs text-white/50">
                    {condo._count.apartments} apartamentos
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-3 w-3 text-white/40" />
                <span className="text-xs text-white/40">
                  {new Date(condo.createdAt).toLocaleDateString("pt-BR")}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
            <Building2 className="h-8 w-8 text-white/20" />
          </div>
          <p className="text-white/40 text-sm">Nenhum condomínio cadastrado</p>
          <Link
            href="/master/condominiums"
            className="mt-2 text-xs text-blue-400 hover:text-blue-300"
          >
            Adicionar primeiro condomínio
          </Link>
        </div>
      )}
    </motion.div>
  );
}

// Revenue card
function RevenueCard({
  revenue,
  delay,
}: {
  revenue: number;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="relative overflow-hidden p-6 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 to-emerald-600/10"
    >
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-1/2 -right-1/2 w-full h-full bg-emerald-500/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 4, repeat: Infinity }}
        />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30">
            <TrendingUp className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white">Receita Mensal</h3>
            <p className="text-xs text-white/50">Estimativa baseada nas assinaturas</p>
          </div>
        </div>

        <motion.div
          className="text-4xl font-bold text-emerald-400"
          initial={{ scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: delay + 0.2 }}
        >
          {formatCurrency(revenue)}
        </motion.div>

        <div className="mt-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-emerald-400" />
          <span className="text-sm text-white/60">
            Calculado a partir dos planos ativos
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// Loading skeleton
function LoadingSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="h-10 w-48 bg-white/10 rounded-lg animate-pulse" />
        <div className="h-5 w-64 bg-white/5 rounded-lg animate-pulse" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="p-6 rounded-2xl border border-white/10 bg-white/5"
          >
            <div className="h-32 bg-white/5 rounded-lg animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MasterDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch("/master/api/dashboard/stats");
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Erro ao carregar estatísticas:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-2"
      >
        <div className="flex items-center gap-3">
          <motion.div
            className="p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/30"
            animate={{
              boxShadow: [
                "0 0 0 rgba(59, 130, 246, 0)",
                "0 0 20px rgba(59, 130, 246, 0.3)",
                "0 0 0 rgba(59, 130, 246, 0)",
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Activity className="h-6 w-6 text-blue-400" />
          </motion.div>
          <div>
            <h1 className="text-3xl font-bold text-white">Dashboard</h1>
            <p className="text-white/60">
              Visão geral do sistema CondomTrack
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Condomínios"
          value={stats?.totalCondominiums || 0}
          subValue={`${stats?.activeCondominiums || 0} ativos`}
          icon={Building2}
          color="blue"
          delay={0.1}
          href="/master/condominiums"
        />
        <StatCard
          title="Apartamentos"
          value={stats?.totalApartments || 0}
          subValue={`${stats?.totalResidents || 0} moradores`}
          icon={Users}
          color="purple"
          delay={0.2}
        />
        <StatCard
          title="Entregas"
          value={stats?.totalDeliveries || 0}
          subValue={`${stats?.pendingDeliveries || 0} pendentes`}
          icon={Package}
          color="orange"
          delay={0.3}
        />
        <StatCard
          title="Planos"
          value={stats?.totalPlans || 0}
          subValue={`${stats?.activePlans || 0} ativos`}
          icon={CreditCard}
          color="green"
          delay={0.4}
          href="/master/plans"
        />
      </div>

      {/* Second Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueCard revenue={stats?.monthlyRevenue || 0} delay={0.5} />
        <ActionCard
          title="Ações Pendentes"
          description="Itens que requerem atenção"
          icon={AlertCircle}
          delay={0.6}
          items={[
            { label: "Assinaturas próximas do vencimento", count: 0, color: "bg-yellow-500" },
            { label: "Faturas vencidas", count: 0, color: "bg-red-500" },
            { label: "Condomínios em trial", count: 0, color: "bg-blue-500" },
          ]}
        />
      </div>

      {/* Recent Condominiums */}
      <RecentCondosCard
        condominiums={stats?.recentCondominiums || []}
        delay={0.7}
      />

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="grid gap-4 md:grid-cols-3"
      >
        <Link href="/master/condominiums">
          <motion.div
            className="p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer flex items-center gap-3"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="p-2 rounded-lg bg-blue-500/20">
              <Building2 className="h-5 w-5 text-blue-400" />
            </div>
            <span className="text-sm font-medium text-white">
              Gerenciar Condomínios
            </span>
          </motion.div>
        </Link>
        <Link href="/master/plans">
          <motion.div
            className="p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer flex items-center gap-3"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="p-2 rounded-lg bg-green-500/20">
              <CreditCard className="h-5 w-5 text-green-400" />
            </div>
            <span className="text-sm font-medium text-white">
              Gerenciar Planos
            </span>
          </motion.div>
        </Link>
        <motion.div
          className="p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer flex items-center gap-3"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="p-2 rounded-lg bg-purple-500/20">
            <Zap className="h-5 w-5 text-purple-400" />
          </div>
          <span className="text-sm font-medium text-white">
            Ver Relatórios
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
}
