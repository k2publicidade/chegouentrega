"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/master/StatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Loader2,
  Building2,
  Users,
  Package,
  Mail,
  Phone,
  MapPin,
  Save,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface Plan {
  id: string;
  name: string;
  monthlyPrice: number;
}

interface Condominium {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  adminEmail: string;
  active: boolean;
  createdAt: string;
  _count: {
    apartments: number;
    administrators: number;
    deliveries: number;
  };
  administrators: Array<{
    id: string;
    name: string;
    email: string;
    active: boolean;
    createdAt: string;
  }>;
  subscription: {
    id: string;
    status: "ACTIVE" | "CANCELLED" | "SUSPENDED" | "EXPIRED" | "TRIAL";
    startDate: string;
    renewalDate: string;
    autoRenew: boolean;
    plan: Plan;
  } | null;
}

export default function CondominiumDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [condominium, setCondominium] = useState<Condominium | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");

  useEffect(() => {
    async function fetchData() {
      try {
        const [condoRes, plansRes] = await Promise.all([
          fetch(`/master/api/condominiums/${params.id}`),
          fetch("/master/api/plans"),
        ]);

        if (condoRes.ok) {
          const condoData = await condoRes.json();
          setCondominium(condoData.condominium);
          if (condoData.condominium.subscription) {
            setSelectedPlanId(condoData.condominium.subscription.plan.id);
          }
        }

        if (plansRes.ok) {
          const plansData = await plansRes.json();
          setPlans(plansData.plans.filter((p: { isActive: boolean }) => p.isActive));
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [params.id]);

  const handleToggleActive = async () => {
    if (!condominium) return;

    setSaving(true);
    try {
      const response = await fetch(`/master/api/condominiums/${condominium.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !condominium.active }),
      });

      if (response.ok) {
        setCondominium({ ...condominium, active: !condominium.active });
      }
    } catch (error) {
      console.error("Erro ao atualizar condomínio:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateSubscription = async () => {
    if (!condominium || !selectedPlanId) return;

    setSaving(true);
    try {
      const response = await fetch(`/master/api/condominiums/${condominium.id}/subscription`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: selectedPlanId }),
      });

      if (response.ok) {
        router.refresh();
        window.location.reload();
      }
    } catch (error) {
      console.error("Erro ao criar assinatura:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSubscription = async (status: string) => {
    if (!condominium?.subscription) return;

    setSaving(true);
    try {
      const response = await fetch(`/master/api/condominiums/${condominium.id}/subscription`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        window.location.reload();
      }
    } catch (error) {
      console.error("Erro ao atualizar assinatura:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!condominium) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/master/condominiums">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Condomínio não encontrado</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/master/condominiums">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{condominium.name}</h1>
            <p className="text-muted-foreground">
              Criado em {new Date(condominium.createdAt).toLocaleDateString("pt-BR")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="active"
              checked={condominium.active}
              onCheckedChange={handleToggleActive}
              disabled={saving}
            />
            <Label htmlFor="active">
              {condominium.active ? "Ativo" : "Inativo"}
            </Label>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Apartamentos</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{condominium._count.apartments}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Administradores</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{condominium._count.administrators}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Entregas</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{condominium._count.deliveries}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Informações de Contato</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span>{condominium.adminEmail}</span>
            </div>
            {condominium.phone && (
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{condominium.phone}</span>
              </div>
            )}
            {condominium.address && (
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{condominium.address}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assinatura</CardTitle>
            <CardDescription>
              Gerencie o plano de assinatura do condomínio
            </CardDescription>
          </CardHeader>
          <CardContent>
            {condominium.subscription ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Plano</span>
                  <Badge variant="outline">{condominium.subscription.plan.name}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <StatusBadge status={condominium.subscription.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Valor</span>
                  <span>{formatCurrency(condominium.subscription.plan.monthlyPrice)}/mês</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Renovação</span>
                  <span>{new Date(condominium.subscription.renewalDate).toLocaleDateString("pt-BR")}</span>
                </div>

                <div className="pt-4 border-t space-y-2">
                  <Label>Alterar Status</Label>
                  <Select
                    value={condominium.subscription.status}
                    onValueChange={handleUpdateSubscription}
                    disabled={saving}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Ativo</SelectItem>
                      <SelectItem value="SUSPENDED">Suspenso</SelectItem>
                      <SelectItem value="CANCELLED">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Este condomínio ainda não possui uma assinatura.
                </p>
                <div className="space-y-2">
                  <Label>Selecionar Plano</Label>
                  <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Escolha um plano" />
                    </SelectTrigger>
                    <SelectContent>
                      {plans.map((plan) => (
                        <SelectItem key={plan.id} value={plan.id}>
                          {plan.name} - {formatCurrency(plan.monthlyPrice)}/mês
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  onClick={handleCreateSubscription}
                  disabled={!selectedPlanId || saving}
                  className="w-full"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  Criar Assinatura
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Administradores</CardTitle>
          <CardDescription>
            Lista de administradores do condomínio
          </CardDescription>
        </CardHeader>
        <CardContent>
          {condominium.administrators.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Cadastrado em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {condominium.administrators.map((admin) => (
                  <TableRow key={admin.id}>
                    <TableCell className="font-medium">{admin.name}</TableCell>
                    <TableCell>{admin.email}</TableCell>
                    <TableCell>
                      <Badge variant={admin.active ? "default" : "secondary"}>
                        {admin.active ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(admin.createdAt).toLocaleDateString("pt-BR")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground text-center py-4">
              Nenhum administrador cadastrado
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
