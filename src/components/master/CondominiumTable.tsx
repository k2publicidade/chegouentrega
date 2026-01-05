"use client";

import { useState, memo, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { StatusBadge } from "./StatusBadge";
import { CondominiumForm } from "./CondominiumForm";
import { Eye, Building2, MoreHorizontal, Pencil, Trash2, ChevronRight, Home, Package, Users } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Condominium {
  id: string;
  name: string;
  email?: string | null;
  address: string | null;
  phone?: string | null;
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
  onRefresh: () => void;
}

// Mobile Card Component
const CondominiumCard = memo(function CondominiumCard({
  condo,
  onEdit,
  onDelete,
  onView,
}: {
  condo: Condominium;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate">{condo.name}</h3>
          <p className="text-sm text-white/60 truncate">{condo.adminEmail}</p>
        </div>
        <div className="flex items-center gap-2">
          {condo.subscription ? (
            <StatusBadge status={condo.subscription.status} />
          ) : (
            <Badge
              className={cn(
                "text-xs",
                condo.active
                  ? "bg-green-500/20 text-green-400 border-green-500/30"
                  : "bg-white/10 text-white/60"
              )}
            >
              {condo.active ? "Ativo" : "Inativo"}
            </Badge>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="flex items-center gap-4 py-2">
        <div className="flex items-center gap-1.5 text-white/70">
          <Home className="h-4 w-4" />
          <span className="text-sm font-medium">{condo._count.apartments}</span>
        </div>
        <div className="flex items-center gap-1.5 text-white/70">
          <Package className="h-4 w-4" />
          <span className="text-sm font-medium">{condo._count.deliveries}</span>
        </div>
        <div className="flex items-center gap-1.5 text-white/70">
          <Users className="h-4 w-4" />
          <span className="text-sm font-medium">{condo._count.administrators}</span>
        </div>
        {condo.subscription && (
          <Badge variant="outline" className="ml-auto text-xs border-white/20 text-white/70">
            {condo.subscription.plan.name}
          </Badge>
        )}
      </div>

      {/* Address */}
      {condo.address && (
        <p className="text-xs text-white/50 truncate">{condo.address}</p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-white/10">
        <Button
          variant="ghost"
          size="sm"
          onClick={onView}
          className="flex-1 text-white/70 hover:text-white hover:bg-white/10"
        >
          <Eye className="h-4 w-4 mr-2" />
          Ver
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onEdit}
          className="flex-1 text-white/70 hover:text-white hover:bg-white/10"
        >
          <Pencil className="h-4 w-4 mr-2" />
          Editar
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDelete}
          disabled={condo.subscription?.status === "ACTIVE"}
          className="text-red-400 hover:text-red-300 hover:bg-red-500/10 disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
});

export const CondominiumTable = memo(function CondominiumTable({ condominiums, onRefresh }: CondominiumTableProps) {
  const [editingCondo, setEditingCondo] = useState<Condominium | null>(null);
  const [deletingCondo, setDeletingCondo] = useState<Condominium | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleDelete = useCallback(async () => {
    if (!deletingCondo) return;

    setDeleteLoading(true);
    try {
      const response = await fetch(`/master/api/condominiums/${deletingCondo.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erro ao excluir condomínio");
      }

      toast.success(`Condomínio "${deletingCondo.name}" excluído com sucesso`);
      setDeletingCondo(null);
      onRefresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao excluir");
    } finally {
      setDeleteLoading(false);
    }
  }, [deletingCondo, onRefresh]);

  if (condominiums.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center border border-white/10 rounded-lg bg-white/5">
        <Building2 className="h-12 w-12 text-white/40 mb-4" />
        <p className="text-white/70">
          Nenhum condomínio encontrado
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Cards View */}
      <div className="lg:hidden space-y-3">
        {condominiums.map((condo) => (
          <CondominiumCard
            key={condo.id}
            condo={condo}
            onEdit={() => setEditingCondo(condo)}
            onDelete={() => setDeletingCondo(condo)}
            onView={() => window.location.href = `/master/condominiums/${condo.id}`}
          />
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block border border-white/10 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-white/5">
                <TableHead className="text-white/80">Condomínio</TableHead>
                <TableHead className="text-white/80">Admin</TableHead>
                <TableHead className="text-white/80 text-center">Apartamentos</TableHead>
                <TableHead className="text-white/80 text-center">Entregas</TableHead>
                <TableHead className="text-white/80">Plano</TableHead>
                <TableHead className="text-white/80">Status</TableHead>
                <TableHead className="text-white/80 text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {condominiums.map((condo) => (
                <TableRow key={condo.id} className="border-white/10 hover:bg-white/5">
                  <TableCell>
                    <div>
                      <p className="font-medium text-white">{condo.name}</p>
                      {condo.address && (
                        <p className="text-sm text-white/60 truncate max-w-[200px]">
                          {condo.address}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-white/90">{condo.adminEmail}</p>
                    <p className="text-xs text-white/60">
                      {condo._count.administrators} admin(s)
                    </p>
                  </TableCell>
                  <TableCell className="text-center text-white/90">
                    {condo._count.apartments}
                  </TableCell>
                  <TableCell className="text-center text-white/90">
                    {condo._count.deliveries}
                  </TableCell>
                  <TableCell>
                    {condo.subscription ? (
                      <Badge variant="outline" className="border-white/20 text-white/80">
                        {condo.subscription.plan.name}
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-white/10 text-white/60">
                        Sem plano
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {condo.subscription ? (
                      <StatusBadge status={condo.subscription.status} />
                    ) : (
                      <Badge
                        variant={condo.active ? "default" : "secondary"}
                        className={condo.active ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-white/10 text-white/60"}
                      >
                        {condo.active ? "Ativo" : "Inativo"}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-white/70 hover:text-white hover:bg-white/10"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-slate-900 border-white/10">
                        <DropdownMenuItem asChild>
                          <Link
                            href={`/master/condominiums/${condo.id}`}
                            className="flex items-center text-white/80 focus:text-white focus:bg-white/10"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Ver detalhes
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-white/80 focus:text-white focus:bg-white/10"
                          onClick={() => setEditingCondo(condo)}
                        >
                          <Pencil className="h-4 w-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-white/10" />
                        <DropdownMenuItem
                          className="text-red-400 focus:text-red-300 focus:bg-white/10"
                          onClick={() => setDeletingCondo(condo)}
                          disabled={condo.subscription?.status === "ACTIVE"}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Edit Dialog */}
      <CondominiumForm
        condominium={editingCondo}
        open={!!editingCondo}
        onOpenChange={(open) => !open && setEditingCondo(null)}
        onSuccess={onRefresh}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingCondo} onOpenChange={() => setDeletingCondo(null)}>
        <AlertDialogContent className="bg-slate-900 border-white/10 mx-4 rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Excluir condomínio?</AlertDialogTitle>
            <AlertDialogDescription className="text-white/70">
              Tem certeza que deseja excluir o condomínio{" "}
              <strong className="text-white">&quot;{deletingCondo?.name}&quot;</strong>?
              <br /><br />
              Esta ação irá excluir permanentemente:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>{deletingCondo?._count.apartments || 0} apartamentos</li>
                <li>{deletingCondo?._count.deliveries || 0} entregas</li>
                <li>{deletingCondo?._count.administrators || 0} administradores</li>
              </ul>
              <br />
              <strong className="text-red-400">Esta ação não pode ser desfeita.</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel
              className="bg-white/10 text-white border-white/10 hover:bg-white/20"
              disabled={deleteLoading}
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteLoading}
            >
              {deleteLoading ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
});
