"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MasterLoading } from "@/components/master/MasterLoading";
import {
  ScrollText,
  Search,
  RefreshCw,
  Eye,
  Calendar,
  User,
  Activity,
} from "lucide-react";
import { toast } from "sonner";

interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  description: string;
  beforeValue: Record<string, unknown> | null;
  afterValue: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  status: string;
  createdAt: string;
  masterAdmin: {
    id: string;
    name: string;
    email: string;
  } | null;
}

interface Filters {
  actions: string[];
  entityTypes: string[];
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const actionColors: Record<string, string> = {
  CONDOMINIUM_CREATED: "bg-green-500/20 text-green-400",
  CONDOMINIUM_UPDATED: "bg-blue-500/20 text-blue-400",
  CONDOMINIUM_DELETED: "bg-red-500/20 text-red-400",
  USER_INVITED: "bg-purple-500/20 text-purple-400",
  USER_UPDATED: "bg-blue-500/20 text-blue-400",
  USER_DEACTIVATED: "bg-red-500/20 text-red-400",
  INVOICE_CREATED: "bg-green-500/20 text-green-400",
  INVOICE_UPDATED: "bg-blue-500/20 text-blue-400",
  INVOICE_DELETED: "bg-red-500/20 text-red-400",
  PLAN_CREATED: "bg-green-500/20 text-green-400",
  PLAN_UPDATED: "bg-blue-500/20 text-blue-400",
  SETTINGS_UPDATED: "bg-yellow-500/20 text-yellow-400",
};

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filters, setFilters] = useState<Filters>({ actions: [], entityTypes: [] });
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  // Filter state
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [entityFilter, setEntityFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", pagination.page.toString());
      params.set("limit", pagination.limit.toString());
      if (actionFilter !== "all") params.set("action", actionFilter);
      if (entityFilter !== "all") params.set("entityType", entityFilter);

      const response = await fetch(`/master/api/audit?${params}`);
      if (response.ok) {
        const data = await response.json();
        setLogs(data.logs);
        setFilters(data.filters);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Erro ao carregar logs:", error);
      toast.error("Erro ao carregar logs de auditoria");
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, actionFilter, entityFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const filteredLogs = logs.filter((log) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      log.description.toLowerCase().includes(term) ||
      log.masterAdmin?.name.toLowerCase().includes(term) ||
      log.masterAdmin?.email.toLowerCase().includes(term) ||
      log.entityId.toLowerCase().includes(term)
    );
  });

  const formatAction = (action: string) => {
    return action
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  if (loading && logs.length === 0) {
    return <MasterLoading message="Carregando logs de auditoria..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ScrollText className="h-7 w-7 text-blue-400" />
            Auditoria
          </h1>
          <p className="text-white/70 mt-1">
            Histórico de todas as ações do sistema
          </p>
        </div>
        <div className="flex items-center gap-2 text-white/60 text-sm">
          <Activity className="h-4 w-4" />
          {pagination.total} registros
        </div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
          <Input
            placeholder="Buscar por descrição, usuário ou ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/50"
          />
        </div>
        <Select value={actionFilter} onValueChange={setActionFilter}>
          <SelectTrigger className="w-full lg:w-[200px] bg-white/5 border-white/10 text-white">
            <SelectValue placeholder="Ação" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-white/10">
            <SelectItem value="all" className="text-white focus:bg-white/10">Todas as Ações</SelectItem>
            {filters.actions.map((action) => (
              <SelectItem key={action} value={action} className="text-white focus:bg-white/10">
                {formatAction(action)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={entityFilter} onValueChange={setEntityFilter}>
          <SelectTrigger className="w-full lg:w-[200px] bg-white/5 border-white/10 text-white">
            <SelectValue placeholder="Entidade" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-white/10">
            <SelectItem value="all" className="text-white focus:bg-white/10">Todas as Entidades</SelectItem>
            {filters.entityTypes.map((type) => (
              <SelectItem key={type} value={type} className="text-white focus:bg-white/10">
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          onClick={fetchLogs}
          className="border-white/10 text-white/70 hover:text-white hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Atualizar
        </Button>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center border border-white/10 rounded-lg bg-white/5">
            <ScrollText className="h-12 w-12 text-white/40 mb-4" />
            <p className="text-white/70">Nenhum log encontrado</p>
          </div>
        ) : (
          <div className="border border-white/10 rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-white/5">
                  <TableHead className="text-white/80">Data/Hora</TableHead>
                  <TableHead className="text-white/80">Usuário</TableHead>
                  <TableHead className="text-white/80">Ação</TableHead>
                  <TableHead className="text-white/80">Descrição</TableHead>
                  <TableHead className="text-white/80">Entidade</TableHead>
                  <TableHead className="text-white/80 text-right">Detalhes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => (
                  <TableRow key={log.id} className="border-white/10 hover:bg-white/5">
                    <TableCell>
                      <div className="flex items-center gap-2 text-white/70">
                        <Calendar className="h-4 w-4" />
                        <div>
                          <p className="text-white/90">
                            {format(new Date(log.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                          </p>
                          <p className="text-xs text-white/60">
                            {format(new Date(log.createdAt), "HH:mm:ss", { locale: ptBR })}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {log.masterAdmin ? (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-white/50" />
                          <div>
                            <p className="text-white/90">{log.masterAdmin.name}</p>
                            <p className="text-xs text-white/60">{log.masterAdmin.email}</p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-white/50">Sistema</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={actionColors[log.action] || "bg-gray-500/20 text-gray-400"}>
                        {formatAction(log.action)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-white/80 max-w-[300px] truncate" title={log.description}>
                        {log.description}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-white/90">{log.entityType}</p>
                        <p className="text-xs text-white/50 font-mono truncate max-w-[100px]" title={log.entityId}>
                          {log.entityId}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedLog(log)}
                        className="text-white/70 hover:text-white hover:bg-white/10"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </motion.div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-white/60">
            Mostrando {((pagination.page - 1) * pagination.limit) + 1} a{" "}
            {Math.min(pagination.page * pagination.limit, pagination.total)} de{" "}
            {pagination.total} registros
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
              disabled={pagination.page === 1}
              className="border-white/10 text-white/70 hover:text-white hover:bg-white/10"
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
              disabled={pagination.page === pagination.totalPages}
              className="border-white/10 text-white/70 hover:text-white hover:bg-white/10"
            >
              Próxima
            </Button>
          </div>
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
        <DialogContent className="bg-slate-900 border-white/10 text-white sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Detalhes do Log</DialogTitle>
            <DialogDescription className="text-white/70">
              Informações completas sobre a ação registrada
            </DialogDescription>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-white/60 uppercase">Data/Hora</p>
                  <p className="text-white/90">
                    {format(new Date(selectedLog.createdAt), "dd/MM/yyyy HH:mm:ss", { locale: ptBR })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-white/60 uppercase">Usuário</p>
                  <p className="text-white/90">
                    {selectedLog.masterAdmin?.name || "Sistema"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-white/60 uppercase">Ação</p>
                  <Badge className={actionColors[selectedLog.action] || "bg-gray-500/20 text-gray-400"}>
                    {formatAction(selectedLog.action)}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-white/60 uppercase">Entidade</p>
                  <p className="text-white/90">{selectedLog.entityType}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-white/60 uppercase mb-1">Descrição</p>
                <p className="text-white/90 bg-white/5 rounded p-3">{selectedLog.description}</p>
              </div>

              {selectedLog.ipAddress && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-white/60 uppercase">IP</p>
                    <p className="text-white/70 font-mono">{selectedLog.ipAddress}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/60 uppercase">User Agent</p>
                    <p className="text-white/70 text-xs truncate" title={selectedLog.userAgent || ""}>
                      {selectedLog.userAgent || "N/A"}
                    </p>
                  </div>
                </div>
              )}

              {selectedLog.beforeValue && (
                <div>
                  <p className="text-xs text-white/60 uppercase mb-1">Valor Anterior</p>
                  <pre className="text-xs text-white/70 bg-white/5 rounded p-3 overflow-x-auto">
                    {JSON.stringify(selectedLog.beforeValue, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.afterValue && (
                <div>
                  <p className="text-xs text-white/60 uppercase mb-1">Valor Posterior</p>
                  <pre className="text-xs text-white/70 bg-white/5 rounded p-3 overflow-x-auto">
                    {JSON.stringify(selectedLog.afterValue, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
