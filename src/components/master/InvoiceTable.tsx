"use client";

import { useState, useCallback, memo, useMemo } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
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
import {
  FileText,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Eye,
  Trash2,
  RefreshCcw,
} from "lucide-react";
import { toast } from "sonner";

interface Invoice {
  id: string;
  invoiceNumber: string;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";
  amount: number;
  tax: number;
  discount: number;
  totalAmount: number;
  issuedAt: string;
  dueDate: string;
  paidAt: string | null;
  paymentMethod: string | null;
  subscription: {
    condominium: {
      id: string;
      name: string;
      adminEmail: string;
    };
    plan: {
      name: string;
    };
  };
}

interface InvoiceTableProps {
  invoices: Invoice[];
  onRefresh: () => void;
}

// Move statusConfig outside component to prevent recreation
const statusConfig = {
  PENDING: { label: "Pendente", variant: "warning" as const, icon: RefreshCcw },
  PAID: { label: "Pago", variant: "success" as const, icon: CheckCircle },
  FAILED: { label: "Falhou", variant: "destructive" as const, icon: XCircle },
  CANCELLED: { label: "Cancelado", variant: "secondary" as const, icon: XCircle },
  REFUNDED: { label: "Reembolsado", variant: "outline" as const, icon: RefreshCcw },
} as const;

// Move formatCurrency outside component
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

export const InvoiceTable = memo(function InvoiceTable({ invoices, onRefresh }: InvoiceTableProps) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<Invoice | null>(null);

  // Memoize handler to prevent child re-renders
  const handleStatusChange = useCallback(async (invoice: Invoice, newStatus: string) => {
    setActionLoading(invoice.id);
    try {
      const response = await fetch(`/master/api/invoices/${invoice.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erro ao atualizar status");
      }

      toast.success(`Fatura ${invoice.invoiceNumber} atualizada para ${statusConfig[newStatus as keyof typeof statusConfig]?.label}`);
      onRefresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao atualizar");
    } finally {
      setActionLoading(null);
    }
  }, [onRefresh]);

  // Memoize delete handler
  const handleDelete = useCallback(async () => {
    if (!deleteDialog) return;

    setActionLoading(deleteDialog.id);
    try {
      const response = await fetch(`/master/api/invoices/${deleteDialog.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erro ao excluir fatura");
      }

      toast.success(`Fatura ${deleteDialog.invoiceNumber} excluída com sucesso`);
      setDeleteDialog(null);
      onRefresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao excluir");
    } finally {
      setActionLoading(null);
    }
  }, [deleteDialog, onRefresh]);

  // Memoize setDeleteDialog callback
  const handleSetDeleteDialog = useCallback((invoice: Invoice | null) => {
    setDeleteDialog(invoice);
  }, []);

  if (invoices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center border border-white/10 rounded-lg bg-white/5">
        <FileText className="h-12 w-12 text-white/40 mb-4" />
        <p className="text-white/70">Nenhuma fatura encontrada</p>
      </div>
    );
  }

  return (
    <>
      <div className="border border-white/10 rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-white/5">
              <TableHead className="text-white/80">Fatura</TableHead>
              <TableHead className="text-white/80">Condomínio</TableHead>
              <TableHead className="text-white/80">Plano</TableHead>
              <TableHead className="text-white/80 text-right">Valor</TableHead>
              <TableHead className="text-white/80">Vencimento</TableHead>
              <TableHead className="text-white/80">Status</TableHead>
              <TableHead className="text-white/80 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => {
              const status = statusConfig[invoice.status];
              const StatusIcon = status.icon;
              const isOverdue = invoice.status === "PENDING" && new Date(invoice.dueDate) < new Date();

              return (
                <TableRow key={invoice.id} className="border-white/10 hover:bg-white/5">
                  <TableCell>
                    <div>
                      <p className="font-medium text-white">{invoice.invoiceNumber}</p>
                      <p className="text-xs text-white/60">
                        Emitida em {format(new Date(invoice.issuedAt), "dd/MM/yyyy", { locale: ptBR })}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-white/90">{invoice.subscription.condominium.name}</p>
                      <p className="text-xs text-white/60">{invoice.subscription.condominium.adminEmail}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="border-white/20 text-white/80">
                      {invoice.subscription.plan.name}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div>
                      <p className="font-medium text-white">{formatCurrency(invoice.totalAmount)}</p>
                      {(invoice.tax > 0 || invoice.discount > 0) && (
                        <p className="text-xs text-white/60">
                          Base: {formatCurrency(invoice.amount)}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className={isOverdue ? "text-red-400" : "text-white/90"}>
                        {format(new Date(invoice.dueDate), "dd/MM/yyyy", { locale: ptBR })}
                      </p>
                      {isOverdue && (
                        <p className="text-xs text-red-400">Vencida</p>
                      )}
                      {invoice.paidAt && (
                        <p className="text-xs text-green-400">
                          Pago em {format(new Date(invoice.paidAt), "dd/MM/yyyy", { locale: ptBR })}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={status.variant}
                      className="gap-1"
                    >
                      <StatusIcon className="h-3 w-3" />
                      {status.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-white/70 hover:text-white hover:bg-white/10"
                          disabled={actionLoading === invoice.id}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-slate-900 border-white/10">
                        <DropdownMenuItem className="text-white/80 focus:text-white focus:bg-white/10">
                          <Eye className="h-4 w-4 mr-2" />
                          Ver detalhes
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-white/10" />
                        {invoice.status === "PENDING" && (
                          <>
                            <DropdownMenuItem
                              className="text-green-400 focus:text-green-300 focus:bg-white/10"
                              onClick={() => handleStatusChange(invoice, "PAID")}
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Marcar como pago
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-400 focus:text-red-300 focus:bg-white/10"
                              onClick={() => handleStatusChange(invoice, "CANCELLED")}
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Cancelar fatura
                            </DropdownMenuItem>
                          </>
                        )}
                        {invoice.status === "PAID" && (
                          <DropdownMenuItem
                            className="text-orange-400 focus:text-orange-300 focus:bg-white/10"
                            onClick={() => handleStatusChange(invoice, "REFUNDED")}
                          >
                            <RefreshCcw className="h-4 w-4 mr-2" />
                            Reembolsar
                          </DropdownMenuItem>
                        )}
                        {["PENDING", "CANCELLED"].includes(invoice.status) && (
                          <>
                            <DropdownMenuSeparator className="bg-white/10" />
                            <DropdownMenuItem
                              className="text-red-400 focus:text-red-300 focus:bg-white/10"
                              onClick={() => setDeleteDialog(invoice)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleteDialog} onOpenChange={() => setDeleteDialog(null)}>
        <AlertDialogContent className="bg-slate-900 border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Excluir fatura?</AlertDialogTitle>
            <AlertDialogDescription className="text-white/70">
              Tem certeza que deseja excluir a fatura{" "}
              <strong className="text-white">{deleteDialog?.invoiceNumber}</strong>?
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/10 text-white border-white/10 hover:bg-white/20">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
});
