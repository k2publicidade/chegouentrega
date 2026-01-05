"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MasterLoading } from "@/components/master/MasterLoading";
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Building2,
  Package,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { toast } from "sonner";

interface ReportData {
  kpis: {
    totalCondominiums: number;
    activeCondominiums: number;
    totalSubscriptions: number;
    activeSubscriptions: number;
    totalInvoices: number;
    paidInvoices: number;
    totalRevenue: number;
    pendingRevenue: number;
    mrr: number;
    churnRate: number | string;
  };
  planDistribution: Array<{
    planId: string;
    planName: string;
    _count: number;
  }>;
  invoiceDistribution: Array<{
    status: string;
    _count: number;
    _sum: { totalAmount: number | null };
  }>;
}

interface GrowthData {
  data: Array<{
    month: string;
    newCondominiums: number;
    newSubscriptions: number;
    cancellations: number;
    netGrowth: number;
    cumulativeCondominiums: number;
    cumulativeSubscriptions: number;
  }>;
  summary: {
    totalNewCondominiums: number;
    totalNewSubscriptions: number;
    totalCancellations: number;
    netGrowth: number;
  };
}

interface UsageData {
  topCondominiums: Array<{
    name: string;
    deliveries: number;
    apartments: number;
    plan: string;
  }>;
  deliveryChartData: Array<{
    month: string;
    total: number;
    pending: number;
    delivered: number;
    pickedUp: number;
  }>;
  planDistribution: Array<{
    name: string;
    value: number;
  }>;
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("12");
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [growthData, setGrowthData] = useState<GrowthData | null>(null);
  const [usageData, setUsageData] = useState<UsageData | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [reportsRes, growthRes, usageRes] = await Promise.all([
        fetch("/master/api/reports"),
        fetch(`/master/api/reports/growth?months=${period}`),
        fetch("/master/api/reports/usage"),
      ]);

      if (reportsRes.ok) setReportData(await reportsRes.json());
      if (growthRes.ok) setGrowthData(await growthRes.json());
      if (usageRes.ok) setUsageData(await usageRes.json());
    } catch (error) {
      console.error("Erro ao carregar relatórios:", error);
      toast.error("Erro ao carregar relatórios");
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatMonth = (month: string) => {
    const [year, m] = month.split("-");
    const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    return `${months[parseInt(m) - 1]}/${year.slice(2)}`;
  };

  if (loading) {
    return <MasterLoading message="Carregando relatórios..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="h-7 w-7 text-blue-400" />
            Relatórios
          </h1>
          <p className="text-white/70 mt-1">
            Métricas e análises do sistema
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[150px] bg-white/5 border-white/10 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-white/10">
              <SelectItem value="3" className="text-white focus:bg-white/10">3 meses</SelectItem>
              <SelectItem value="6" className="text-white focus:bg-white/10">6 meses</SelectItem>
              <SelectItem value="12" className="text-white focus:bg-white/10">12 meses</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={fetchData}
            className="border-white/10 text-white/70 hover:text-white hover:bg-white/10"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      {reportData && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-green-500/20 to-green-600/10 rounded-xl border border-green-500/20 p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Receita Total</p>
                <p className="text-2xl font-bold text-white">{formatCurrency(reportData.kpis.totalRevenue)}</p>
                <p className="text-xs text-green-400 flex items-center gap-1">
                  <ArrowUpRight className="h-3 w-3" />
                  {reportData.kpis.paidInvoices} faturas pagas
                </p>
              </div>
              <div className="p-3 bg-green-500/20 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 rounded-xl border border-blue-500/20 p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">MRR</p>
                <p className="text-2xl font-bold text-white">{formatCurrency(reportData.kpis.mrr)}</p>
                <p className="text-xs text-blue-400 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  Receita recorrente mensal
                </p>
              </div>
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <TrendingUp className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 rounded-xl border border-purple-500/20 p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Condomínios Ativos</p>
                <p className="text-2xl font-bold text-white">{reportData.kpis.activeCondominiums}</p>
                <p className="text-xs text-purple-400">
                  de {reportData.kpis.totalCondominiums} total
                </p>
              </div>
              <div className="p-3 bg-purple-500/20 rounded-lg">
                <Building2 className="h-6 w-6 text-purple-400" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-red-500/20 to-red-600/10 rounded-xl border border-red-500/20 p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Churn Rate</p>
                <p className="text-2xl font-bold text-white">{reportData.kpis.churnRate}%</p>
                <p className="text-xs text-red-400 flex items-center gap-1">
                  <ArrowDownRight className="h-3 w-3" />
                  Taxa de cancelamento
                </p>
              </div>
              <div className="p-3 bg-red-500/20 rounded-lg">
                <ArrowDownRight className="h-6 w-6 text-red-400" />
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/5 border border-white/10 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-400" />
            Crescimento
          </h3>
          {growthData && growthData.data.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={growthData.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis
                  dataKey="month"
                  tickFormatter={formatMonth}
                  stroke="#ffffff60"
                  fontSize={12}
                />
                <YAxis stroke="#ffffff60" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                  labelFormatter={formatMonth}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="newCondominiums"
                  name="Novos Condomínios"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: "#3b82f6" }}
                />
                <Line
                  type="monotone"
                  dataKey="newSubscriptions"
                  name="Novas Assinaturas"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: "#10b981" }}
                />
                <Line
                  type="monotone"
                  dataKey="cancellations"
                  name="Cancelamentos"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={{ fill: "#ef4444" }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-white/50">
              Sem dados para exibir
            </div>
          )}
        </motion.div>

        {/* Plan Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/5 border border-white/10 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-400" />
            Distribuição por Plano
          </h3>
          {usageData && usageData.planDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={usageData.planDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  labelLine={{ stroke: "#ffffff40" }}
                >
                  {usageData.planDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-white/50">
              Sem dados para exibir
            </div>
          )}
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Deliveries Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white/5 border border-white/10 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-orange-400" />
            Entregas por Mês
          </h3>
          {usageData && usageData.deliveryChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={usageData.deliveryChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis
                  dataKey="month"
                  tickFormatter={formatMonth}
                  stroke="#ffffff60"
                  fontSize={12}
                />
                <YAxis stroke="#ffffff60" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                  labelFormatter={formatMonth}
                />
                <Legend />
                <Bar dataKey="pending" name="Pendentes" stackId="a" fill="#f59e0b" />
                <Bar dataKey="delivered" name="Entregues" stackId="a" fill="#3b82f6" />
                <Bar dataKey="pickedUp" name="Retiradas" stackId="a" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-white/50">
              Sem dados para exibir
            </div>
          )}
        </motion.div>

        {/* Top Condominiums */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white/5 border border-white/10 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-green-400" />
            Top 10 Condomínios
          </h3>
          {usageData && usageData.topCondominiums.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                layout="vertical"
                data={usageData.topCondominiums}
                margin={{ left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis type="number" stroke="#ffffff60" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#ffffff60"
                  fontSize={12}
                  width={100}
                  tickFormatter={(value) => value.length > 12 ? `${value.slice(0, 12)}...` : value}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
                <Bar dataKey="deliveries" name="Entregas" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-white/50">
              Sem dados para exibir
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
