"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PlanForm } from "@/components/master/PlanForm";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Plan {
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
  _count: {
    subscriptions: number;
  };
}

export default function EditPlanPage() {
  const params = useParams();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPlan() {
      try {
        const response = await fetch(`/master/api/plans/${params.id}`);
        if (!response.ok) {
          throw new Error("Plano não encontrado");
        }
        const data = await response.json();
        setPlan(data.plan);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao carregar plano");
      } finally {
        setLoading(false);
      }
    }

    fetchPlan();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/master/plans">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Erro</h1>
            <p className="text-muted-foreground">
              {error || "Plano não encontrado"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/master/plans">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Editar Plano</h1>
          <p className="text-muted-foreground">
            {plan.name}
          </p>
        </div>
      </div>

      <PlanForm plan={plan} />
    </div>
  );
}
