"use client";

import { useState } from "react";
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
import { Eye, Building2, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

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

export function CondominiumTable({ condominiums, onRefresh }: CondominiumTableProps) {
  const [editingCondo, setEditingCondo] = useState<Condominium | null>(null);
  const [deletingCondo, setDeletingCondo] = useState<Condominium | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleDelete = async () => {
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
  };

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
      <div className="border border-white/10 rounded-lg overflow-hidden">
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

      {/* Edit Dialog */}
      <CondominiumForm
        condominium={editingCondo}
        open={!!editingCondo}
        onOpenChange={(open) => !open && setEditingCondo(null)}
        onSuccess={onRefresh}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingCondo} onOpenChange={() => setDeletingCondo(null)}>
        <AlertDialogContent className="bg-slate-900 border-white/10">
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
          <AlertDialogFooter>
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
}
