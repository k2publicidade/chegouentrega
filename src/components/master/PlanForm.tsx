"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Save, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface PlanFormProps {
  plan?: {
    id: string;
    name: string;
    description: string;
    monthlyPrice: number;
    annualPrice: number;
    maxApartments: number;
    maxAdmins: number;
    maxResidents: number;
    maxDeliveriesPerMonth: number;
    features: string[];
    isActive: boolean;
    displayOrder: number;
    _count?: {
      subscriptions: number;
    };
  };
}

const availableFeatures = [
  { id: "qr_scanning", label: "Leitura de QR Code" },
  { id: "email_notifications", label: "Notificações por Email" },
  { id: "analytics_basic", label: "Analytics Básico" },
  { id: "analytics_advanced", label: "Analytics Avançado" },
  { id: "reports", label: "Relatórios" },
  { id: "api_access", label: "Acesso à API" },
  { id: "priority_support", label: "Suporte Prioritário" },
];

export function PlanForm({ plan }: PlanFormProps) {
  const router = useRouter();
  const isEditing = !!plan;

  const [formData, setFormData] = useState({
    name: plan?.name || "",
    description: plan?.description || "",
    monthlyPrice: plan?.monthlyPrice || 0,
    annualPrice: plan?.annualPrice || 0,
    maxApartments: plan?.maxApartments || 100,
    maxAdmins: plan?.maxAdmins || 2,
    maxResidents: plan?.maxResidents || -1,
    maxDeliveriesPerMonth: plan?.maxDeliveriesPerMonth || -1,
    features: plan?.features || [],
    isActive: plan?.isActive ?? true,
    displayOrder: plan?.displayOrder || 0,
  });

  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const url = isEditing ? `/master/api/plans/${plan.id}` : "/master/api/plans";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Erro ao salvar plano");
      }

      router.push("/master/plans");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar plano");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!plan) return;

    setDeleting(true);
    try {
      const response = await fetch(`/master/api/plans/${plan.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Erro ao excluir plano");
      }

      router.push("/master/plans");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao excluir plano");
    } finally {
      setDeleting(false);
    }
  };

  const toggleFeature = (featureId: string) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.includes(featureId)
        ? prev.features.filter((f) => f !== featureId)
        : [...prev.features, featureId],
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Informações Básicas</CardTitle>
          <CardDescription>
            Configure o nome, descrição e preços do plano
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do Plano</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Plano Básico"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="displayOrder">Ordem de Exibição</Label>
              <Input
                id="displayOrder"
                type="number"
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descreva os benefícios do plano..."
              required
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="monthlyPrice">Preço Mensal (R$)</Label>
              <Input
                id="monthlyPrice"
                type="number"
                step="0.01"
                value={formData.monthlyPrice}
                onChange={(e) => setFormData({ ...formData, monthlyPrice: parseFloat(e.target.value) || 0 })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="annualPrice">Preço Anual (R$)</Label>
              <Input
                id="annualPrice"
                type="number"
                step="0.01"
                value={formData.annualPrice}
                onChange={(e) => setFormData({ ...formData, annualPrice: parseFloat(e.target.value) || 0 })}
                required
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
            />
            <Label htmlFor="isActive">Plano ativo</Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Limites</CardTitle>
          <CardDescription>
            Configure os limites de uso do plano. Use -1 para ilimitado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="maxApartments">Máx. Apartamentos</Label>
              <Input
                id="maxApartments"
                type="number"
                value={formData.maxApartments}
                onChange={(e) => setFormData({ ...formData, maxApartments: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxAdmins">Máx. Administradores</Label>
              <Input
                id="maxAdmins"
                type="number"
                value={formData.maxAdmins}
                onChange={(e) => setFormData({ ...formData, maxAdmins: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxResidents">Máx. Moradores</Label>
              <Input
                id="maxResidents"
                type="number"
                value={formData.maxResidents}
                onChange={(e) => setFormData({ ...formData, maxResidents: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxDeliveriesPerMonth">Entregas/Mês</Label>
              <Input
                id="maxDeliveriesPerMonth"
                type="number"
                value={formData.maxDeliveriesPerMonth}
                onChange={(e) => setFormData({ ...formData, maxDeliveriesPerMonth: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recursos</CardTitle>
          <CardDescription>
            Selecione os recursos incluídos neste plano
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {availableFeatures.map((feature) => (
              <div key={feature.id} className="flex items-center space-x-2">
                <Switch
                  id={feature.id}
                  checked={formData.features.includes(feature.id)}
                  onCheckedChange={() => toggleFeature(feature.id)}
                />
                <Label htmlFor={feature.id}>{feature.label}</Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <div>
          {isEditing && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={deleting || (plan._count?.subscriptions ?? 0) > 0}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Excluir Plano
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza que deseja excluir o plano &quot;{plan.name}&quot;?
                    Esta ação não pode ser desfeita.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                {isEditing ? "Atualizar Plano" : "Criar Plano"}
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
