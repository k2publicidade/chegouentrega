"use client";

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "./StatusBadge";
import { Eye, Building2 } from "lucide-react";

interface Condominium {
  id: string;
  name: string;
  address: string | null;
  adminEmail: string;
  active: boolean;
  createdAt: string;
  _count: {
    apartments: number;
    administrators: number;
    deliveries: number;
  };
  subscription?: {
    status: "ACTIVE" | "CANCELLED" | "SUSPENDED" | "EXPIRED" | "TRIAL";
    plan: {
      name: string;
    };
  } | null;
}

interface CondominiumTableProps {
  condominiums: Condominium[];
}

export function CondominiumTable({ condominiums }: CondominiumTableProps) {
  if (condominiums.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center border rounded-lg">
        <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-muted-foreground">
          Nenhum condomínio encontrado
        </p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Condomínio</TableHead>
            <TableHead>Admin</TableHead>
            <TableHead className="text-center">Apartamentos</TableHead>
            <TableHead className="text-center">Entregas</TableHead>
            <TableHead>Plano</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {condominiums.map((condo) => (
            <TableRow key={condo.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{condo.name}</p>
                  {condo.address && (
                    <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                      {condo.address}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <p className="text-sm">{condo.adminEmail}</p>
                <p className="text-xs text-muted-foreground">
                  {condo._count.administrators} admin(s)
                </p>
              </TableCell>
              <TableCell className="text-center">
                {condo._count.apartments}
              </TableCell>
              <TableCell className="text-center">
                {condo._count.deliveries}
              </TableCell>
              <TableCell>
                {condo.subscription ? (
                  <Badge variant="outline">{condo.subscription.plan.name}</Badge>
                ) : (
                  <Badge variant="secondary">Sem plano</Badge>
                )}
              </TableCell>
              <TableCell>
                {condo.subscription ? (
                  <StatusBadge status={condo.subscription.status} />
                ) : (
                  <Badge variant={condo.active ? "default" : "secondary"}>
                    {condo.active ? "Ativo" : "Inativo"}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-right">
                <Link href={`/master/condominiums/${condo.id}`}>
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    Ver
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
