"use client";

import { PlanForm } from "@/components/master/PlanForm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NewPlanPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/master/plans">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Novo Plano</h1>
          <p className="text-muted-foreground">
            Crie um novo plano de assinatura
          </p>
        </div>
      </div>

      <PlanForm />
    </div>
  );
}
