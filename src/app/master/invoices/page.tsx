"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InvoiceTable } from "@/components/master/InvoiceTable";
import { MasterLoading } from "@/components/master/MasterLoading";
import {
  FileText,
  Search,
  RefreshCw,
  Plus,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

interface Invoice {
  id: string;
  invoiceNumber: string;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";
  amount: number;
  tax: number;
  discount: number;
  totalAmount: number;
  issuedAt: string;
  dueDate: string;
  paidAt: string | null;
  paymentMethod: string | null;
  subscription: {
    condominium: {
      id: string;
      name: string;
      adminEmail: string;
    };
    plan: {
      name: string;
    };
  };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    paid: 0,
    overdue: 0,
    totalRevenue: 0,
    pendingRevenue: 0,
  });

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", pagination.page.toString());
      params.set("limit", pagination.limit.toString());
      if (statusFilter !== "all") {
        params.set("status", statusFilter);
      }

      const response = await fetch(`/master/api/invoices?${params}`);
      if (!response.ok) throw new Error("Erro ao carregar faturas");

      const data = await response.json();
      setInvoices(data.invoices);
      setPagination(data.pagination);
    } catch (error) {
      toast.error("Erro ao carregar faturas");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, statusFilter]);

  const fetchStats = useCallback(async () => {
    try {
      // Fetch all invoices to calculate stats
      const response = await fetch("/master/api/invoices?limit=1000");
      if (!response.ok) return;

      const data = await response.json();
      const allInvoices: Invoice[] = data.invoices;

      const now = new Date();
      const overdueCount = allInvoices.filter(
        (inv) => inv.status === "PENDING" && new Date(inv.dueDate) < now
      ).length;

      const paidTotal = allInvoices
        .filter((inv) => inv.status === "PAID")
        .reduce((acc, inv) => acc + inv.totalAmount, 0);

      const pendingTotal = allInvoices
        .filter((inv) => inv.status === "PENDING")
        .reduce((acc, inv) => acc + inv.totalAmount, 0);

      setStats({
        total: allInvoices.length,
        pending: allInvoices.filter((inv) => inv.status === "PENDING").length,
        paid: allInvoices.filter((inv) => inv.status === "PAID").length,
        overdue: overdueCount,
        totalRevenue: paidTotal,
        pendingRevenue: pendingTotal,
      });
    } catch (error) {
      console.error("Erro ao carregar estatísticas:", error);
    }
  }, []);

  useEffect(() => {
    fetchInvoices();
    fetchStats();
  }, [fetchInvoices, fetchStats]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  // Memoize filtered list to prevent recalculation on every render
  const filteredInvoices = useMemo(() => {
    if (!searchTerm) return invoices;
    const term = searchTerm.toLowerCase();
    return invoices.filter((invoice) =>
      invoice.invoiceNumber.toLowerCase().includes(term) ||
      invoice.subscription.condominium.name.toLowerCase().includes(term) ||
      invoice.subscription.condominium.adminEmail.toLowerCase().includes(term)
    );
  }, [invoices, searchTerm]);

  if (loading && invoices.length === 0) {
    return <MasterLoading message="Carregando faturas..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileText className="h-7 w-7 text-blue-400" />
            Faturas
          </h1>
          <p className="text-white/70 mt-1">
            Gerencie todas as faturas e pagamentos
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Nova Fatura
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 rounded-xl border border-blue-500/20 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Total de Faturas</p>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <FileText className="h-6 w-6 text-blue-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 rounded-xl border border-yellow-500/20 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Pendentes</p>
              <p className="text-2xl font-bold text-white">{stats.pending}</p>
              <p className="text-xs text-yellow-400">{formatCurrency(stats.pendingRevenue)}</p>
            </div>
            <div className="p-3 bg-yellow-500/20 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-green-500/20 to-green-600/10 rounded-xl border border-green-500/20 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Receita Total</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(stats.totalRevenue)}</p>
              <p className="text-xs text-green-400">{stats.paid} pagas</p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-400" />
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
              <p className="text-white/70 text-sm">Vencidas</p>
              <p className="text-2xl font-bold text-white">{stats.overdue}</p>
              <p className="text-xs text-red-400">Requer atenção</p>
            </div>
            <div className="p-3 bg-red-500/20 rounded-lg">
              <AlertCircle className="h-6 w-6 text-red-400" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
          <Input
            placeholder="Buscar por número, condomínio ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/50"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px] bg-white/5 border-white/10 text-white">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-white/10">
            <SelectItem value="all" className="text-white focus:bg-white/10">Todos</SelectItem>
            <SelectItem value="PENDING" className="text-white focus:bg-white/10">Pendente</SelectItem>
            <SelectItem value="PAID" className="text-white focus:bg-white/10">Pago</SelectItem>
            <SelectItem value="FAILED" className="text-white focus:bg-white/10">Falhou</SelectItem>
            <SelectItem value="CANCELLED" className="text-white focus:bg-white/10">Cancelado</SelectItem>
            <SelectItem value="REFUNDED" className="text-white focus:bg-white/10">Reembolsado</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          onClick={() => {
            fetchInvoices();
            fetchStats();
          }}
          className="border-white/10 text-white/70 hover:text-white hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Atualizar
        </Button>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <InvoiceTable
          invoices={filteredInvoices}
          onRefresh={() => {
            fetchInvoices();
            fetchStats();
          }}
        />
      </motion.div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-white/60">
            Mostrando {((pagination.page - 1) * pagination.limit) + 1} a{" "}
            {Math.min(pagination.page * pagination.limit, pagination.total)} de{" "}
            {pagination.total} faturas
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
              disabled={pagination.page === 1}
              className="border-white/10 text-white/70 hover:text-white hover:bg-white/10"
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
              disabled={pagination.page === pagination.totalPages}
              className="border-white/10 text-white/70 hover:text-white hover:bg-white/10"
            >
              Próxima
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
