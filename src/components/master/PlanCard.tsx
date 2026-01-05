"use client";

import { memo, useCallback } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Edit, Building2, Users, Package } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface PlanCardProps {
  plan: {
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
    _count?: {
      subscriptions: number;
    };
  };
}

const featureLabels: Record<string, string> = {
  qr_scanning: "Leitura de QR Code",
  email_notifications: "Notificações por Email",
  analytics_basic: "Analytics Básico",
  analytics_advanced: "Analytics Avançado",
  reports: "Relatórios",
  api_access: "Acesso à API",
  priority_support: "Suporte Prioritário",
};

// Memoized component to prevent unnecessary re-renders in grid
export const PlanCard = memo(function PlanCard({ plan }: PlanCardProps) {
  // Memoize formatLimit function
  const formatLimit = useCallback((value: number) => {
    return value === -1 ? "Ilimitado" : value.toString();
  }, []);

  return (
    <Card className={!plan.isActive ? "opacity-60" : ""}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl">{plan.name}</CardTitle>
            <CardDescription className="mt-1">{plan.description}</CardDescription>
          </div>
          {!plan.isActive && (
            <Badge variant="secondary">Inativo</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold">{formatCurrency(plan.monthlyPrice)}</span>
          <span className="text-muted-foreground">/mês</span>
        </div>
        <p className="text-sm text-muted-foreground">
          ou {formatCurrency(plan.annualPrice)}/ano
        </p>

        <div className="space-y-2 pt-4 border-t">
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span>Até {formatLimit(plan.maxApartments)} apartamentos</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span>Até {formatLimit(plan.maxAdmins)} administradores</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Package className="h-4 w-4 text-muted-foreground" />
            <span>{formatLimit(plan.maxDeliveriesPerMonth)} entregas/mês</span>
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t">
          <p className="text-sm font-medium">Recursos incluídos:</p>
          <ul className="space-y-1">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-green-500" />
                <span>{featureLabels[feature] || feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {plan._count && (
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              <strong>{plan._count.subscriptions}</strong> condomínio(s) usando este plano
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Link href={`/master/plans/${plan.id}`} className="w-full">
          <Button variant="outline" className="w-full">
            <Edit className="h-4 w-4 mr-2" />
            Editar Plano
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
});
