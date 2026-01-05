"use client";

import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusType = "ACTIVE" | "CANCELLED" | "SUSPENDED" | "EXPIRED" | "TRIAL" | "PENDING" | "PAID" | "FAILED" | "REFUNDED";

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const statusConfig: Record<StatusType, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; className: string }> = {
  ACTIVE: {
    label: "Ativo",
    variant: "default",
    className: "bg-green-500 hover:bg-green-600",
  },
  TRIAL: {
    label: "Trial",
    variant: "default",
    className: "bg-blue-500 hover:bg-blue-600",
  },
  SUSPENDED: {
    label: "Suspenso",
    variant: "default",
    className: "bg-yellow-500 hover:bg-yellow-600",
  },
  CANCELLED: {
    label: "Cancelado",
    variant: "destructive",
    className: "",
  },
  EXPIRED: {
    label: "Expirado",
    variant: "destructive",
    className: "",
  },
  PENDING: {
    label: "Pendente",
    variant: "secondary",
    className: "",
  },
  PAID: {
    label: "Pago",
    variant: "default",
    className: "bg-green-500 hover:bg-green-600",
  },
  FAILED: {
    label: "Falhou",
    variant: "destructive",
    className: "",
  },
  REFUNDED: {
    label: "Reembolsado",
    variant: "outline",
    className: "",
  },
};

// Memoized component to prevent unnecessary re-renders
export const StatusBadge = memo(function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    variant: "secondary" as const,
    className: "",
  };

  return (
    <Badge
      variant={config.variant}
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  );
});
