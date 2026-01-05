"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  CreditCard,
  Building2,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  ExternalLink,
  RefreshCw,
  Search,
  Filter,
  MoreHorizontal,
  Ban,
  RotateCcw,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { MasterLoading } from "@/components/master/MasterLoading";

interface Subscription {
  id: string;
  condominiumId: string;
  planId: string;
  status: string;
  startDate: string;
  renewalDate: string;
  cancelledAt: string | null;
  billingPeriod: string;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  stripeSubscriptionId: string | null;
  stripeCustomerId: string | null;
  condominium: {
    id: string;
    name: string;
    adminEmail: string;
  };
  plan: {
    id: string;
    name: string;
    monthlyPrice: number;
    annualPrice: number;
  };
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  ACTIVE: { label: "Ativo", color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", icon: <CheckCircle className="w-3.5 h-3.5" /> },
  TRIAL: { label: "Trial", color: "bg-blue-500/10 text-blue-600 border-blue-500/20", icon: <Clock className="w-3.5 h-3.5" /> },
  PAST_DUE: { label: "Atrasado", color: "bg-amber-500/10 text-amber-600 border-amber-500/20", icon: <AlertTriangle className="w-3.5 h-3.5" /> },
  CANCELLED: { label: "Cancelado", color: "bg-red-500/10 text-red-600 border-red-500/20", icon: <XCircle className="w-3.5 h-3.5" /> },
  SUSPENDED: { label: "Suspenso", color: "bg-orange-500/10 text-orange-600 border-orange-500/20", icon: <Ban className="w-3.5 h-3.5" /> },
  EXPIRED: { label: "Expirado", color: "bg-slate-500/10 text-slate-600 border-slate-500/20", icon: <XCircle className="w-3.5 h-3.5" /> },
  INCOMPLETE: { label: "Incompleto", color: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20", icon: <Clock className="w-3.5 h-3.5" /> },
  PAUSED: { label: "Pausado", color: "bg-slate-500/10 text-slate-600 border-slate-500/20", icon: <Clock className="w-3.5 h-3.5" /> },
};

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [cancelDialog, setCancelDialog] = useState<{ open: boolean; subscription: Subscription | null; immediate: boolean }>({
    open: false,
    subscription: null,
    immediate: false,
  });
  const { toast } = useToast();

  const fetchSubscriptions = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter && statusFilter !== "all") {
        params.set("status", statusFilter);
      }

      const response = await fetch(`/master/api/subscriptions?${params}`);
      const data = await response.json();

      if (response.ok) {
        setSubscriptions(data.subscriptions || []);
      } else {
        toast({
          title: "Erro",
          description: data.error || "Erro ao carregar assinaturas",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Erro ao buscar assinaturas:", error);
      toast({
        title: "Erro",
        description: "Erro ao carregar assinaturas",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  const handleCancelSubscription = async () => {
    if (!cancelDialog.subscription) return;

    try {
      const response = await fetch(`/master/api/subscriptions/${cancelDialog.subscription.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: cancelDialog.immediate ? "cancel_immediately" : "cancel",
        }),
      });

      if (response.ok) {
        toast({
          title: "Sucesso",
          description: cancelDialog.immediate
            ? "Assinatura cancelada imediatamente"
            : "Assinatura será cancelada no fim do período",
        });
        fetchSubscriptions();
      } else {
        const data = await response.json();
        toast({
          title: "Erro",
          description: data.error || "Erro ao cancelar assinatura",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Erro ao cancelar assinatura:", error);
      toast({
        title: "Erro",
        description: "Erro ao cancelar assinatura",
        variant: "destructive",
      });
    } finally {
      setCancelDialog({ open: false, subscription: null, immediate: false });
    }
  };

  const handleReactivate = async (subscription: Subscription) => {
    try {
      const response = await fetch(`/master/api/subscriptions/${subscription.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reactivate" }),
      });

      if (response.ok) {
        toast({
          title: "Sucesso",
          description: "Assinatura reativada com sucesso",
        });
        fetchSubscriptions();
      } else {
        const data = await response.json();
        toast({
          title: "Erro",
          description: data.error || "Erro ao reativar assinatura",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Erro ao reativar assinatura:", error);
    }
  };

  const handleOpenPortal = async (subscription: Subscription) => {
    if (!subscription.stripeCustomerId) {
      toast({
        title: "Erro",
        description: "Assinatura não vinculada ao Stripe",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/master/api/subscriptions/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId: subscription.id }),
      });

      const data = await response.json();

      if (response.ok && data.url) {
        window.open(data.url, "_blank");
      } else {
        toast({
          title: "Erro",
          description: data.error || "Erro ao abrir portal",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Erro ao abrir portal:", error);
    }
  };

  const filteredSubscriptions = subscriptions.filter((sub) => {
    const matchesSearch =
      sub.condominium.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.condominium.adminEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.plan.name.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  // Calculate stats
  const stats = {
    total: subscriptions.length,
    active: subscriptions.filter((s) => s.status === "ACTIVE").length,
    trial: subscriptions.filter((s) => s.status === "TRIAL").length,
    pastDue: subscriptions.filter((s) => s.status === "PAST_DUE").length,
    mrr: subscriptions
      .filter((s) => s.status === "ACTIVE")
      .reduce((sum, s) => sum + (s.billingPeriod === "annual" ? s.plan.annualPrice / 12 : s.plan.monthlyPrice), 0),
  };

  if (loading) {
    return <MasterLoading message="Carregando assinaturas..." fullScreen={false} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Assinaturas</h1>
          <p className="text-white/60 text-sm mt-1">
            Gerencie as assinaturas dos condomínios
          </p>
        </div>
        <Button
          variant="outline"
          onClick={fetchSubscriptions}
          className="border-white/10 text-white hover:bg-white/5"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Atualizar
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <CreditCard className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-white/60 text-xs">Total</p>
                <p className="text-xl font-bold text-white">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-white/60 text-xs">Ativos</p>
                <p className="text-xl font-bold text-white">{stats.active}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Clock className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-white/60 text-xs">Trial</p>
                <p className="text-xl font-bold text-white">{stats.trial}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-white/60 text-xs">Atrasados</p>
                <p className="text-xl font-bold text-white">{stats.pastDue}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <ArrowUpRight className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-white/60 text-xs">MRR</p>
                <p className="text-xl font-bold text-white">
                  R$ {stats.mrr.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-white/5 border-white/10">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
              <Input
                placeholder="Buscar por condomínio, email ou plano..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48 bg-white/5 border-white/10 text-white">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filtrar status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="ACTIVE">Ativos</SelectItem>
                <SelectItem value="TRIAL">Trial</SelectItem>
                <SelectItem value="PAST_DUE">Atrasados</SelectItem>
                <SelectItem value="CANCELLED">Cancelados</SelectItem>
                <SelectItem value="SUSPENDED">Suspensos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Subscriptions List */}
      <Card className="bg-white/5 border-white/10">
        <CardHeader>
          <CardTitle className="text-white">Lista de Assinaturas</CardTitle>
          <CardDescription className="text-white/60">
            {filteredSubscriptions.length} assinatura(s) encontrada(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredSubscriptions.length === 0 ? (
              <div className="text-center py-12">
                <CreditCard className="w-12 h-12 mx-auto text-white/20 mb-4" />
                <p className="text-white/60">Nenhuma assinatura encontrada</p>
              </div>
            ) : (
              filteredSubscriptions.map((subscription) => {
                const status = statusConfig[subscription.status] || statusConfig.ACTIVE;
                const price = subscription.billingPeriod === "annual"
                  ? subscription.plan.annualPrice
                  : subscription.plan.monthlyPrice;

                return (
                  <motion.div
                    key={subscription.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/[0.07] transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="p-2.5 rounded-xl bg-blue-500/10">
                          <Building2 className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">
                            {subscription.condominium.name}
                          </h3>
                          <p className="text-sm text-white/60">
                            {subscription.condominium.adminEmail}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge className={status.color}>
                              {status.icon}
                              <span className="ml-1">{status.label}</span>
                            </Badge>
                            <Badge variant="outline" className="border-white/20 text-white/80">
                              {subscription.plan.name}
                            </Badge>
                            {subscription.cancelAtPeriodEnd && (
                              <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20">
                                Cancela em breve
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="text-left sm:text-right">
                          <p className="text-lg font-bold text-white">
                            R$ {price.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                            <span className="text-sm font-normal text-white/60">
                              /{subscription.billingPeriod === "annual" ? "ano" : "mês"}
                            </span>
                          </p>
                          <div className="flex items-center gap-1 text-xs text-white/50">
                            <Calendar className="w-3 h-3" />
                            <span>
                              Renova em{" "}
                              {new Date(subscription.renewalDate).toLocaleDateString("pt-BR")}
                            </span>
                          </div>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-white/60 hover:text-white hover:bg-white/10"
                            >
                              <MoreHorizontal className="w-5 h-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            {subscription.stripeCustomerId && (
                              <>
                                <DropdownMenuItem
                                  onClick={() => handleOpenPortal(subscription)}
                                >
                                  <ExternalLink className="w-4 h-4 mr-2" />
                                  Portal do Cliente
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                              </>
                            )}
                            {subscription.status === "ACTIVE" && !subscription.cancelAtPeriodEnd && (
                              <>
                                <DropdownMenuItem
                                  onClick={() =>
                                    setCancelDialog({
                                      open: true,
                                      subscription,
                                      immediate: false,
                                    })
                                  }
                                  className="text-amber-600"
                                >
                                  <Clock className="w-4 h-4 mr-2" />
                                  Cancelar no fim do período
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    setCancelDialog({
                                      open: true,
                                      subscription,
                                      immediate: true,
                                    })
                                  }
                                  className="text-red-600"
                                >
                                  <Ban className="w-4 h-4 mr-2" />
                                  Cancelar imediatamente
                                </DropdownMenuItem>
                              </>
                            )}
                            {subscription.cancelAtPeriodEnd && (
                              <DropdownMenuItem
                                onClick={() => handleReactivate(subscription)}
                                className="text-emerald-600"
                              >
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Reativar assinatura
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Cancel Dialog */}
      <AlertDialog
        open={cancelDialog.open}
        onOpenChange={(open) =>
          setCancelDialog({ open, subscription: null, immediate: false })
        }
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {cancelDialog.immediate
                ? "Cancelar assinatura imediatamente?"
                : "Cancelar assinatura no fim do período?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {cancelDialog.immediate
                ? "A assinatura será cancelada imediatamente e o acesso será revogado. Esta ação não pode ser desfeita."
                : "A assinatura continuará ativa até o fim do período atual e não será renovada automaticamente."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelSubscription}
              className={
                cancelDialog.immediate
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-amber-600 hover:bg-amber-700"
              }
            >
              {cancelDialog.immediate ? "Cancelar agora" : "Confirmar cancelamento"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
