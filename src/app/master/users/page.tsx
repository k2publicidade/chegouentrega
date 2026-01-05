"use client";

import { useState, useEffect, useCallback, memo } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { MasterLoading } from "@/components/master/MasterLoading";
import {
  Users,
  Search,
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  Shield,
  ShieldCheck,
  Eye,
  UserPlus,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  lastLoginAt: string | null;
  active: boolean;
  permissions: string[];
  createdAt: string;
}

const roleConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  SUPER_ADMIN: { label: "Super Admin", color: "bg-purple-500/20 text-purple-400 border-purple-500/30", icon: ShieldCheck },
  ADMIN: { label: "Admin", color: "bg-blue-500/20 text-blue-400 border-blue-500/30", icon: Shield },
  VIEWER: { label: "Visualizador", color: "bg-gray-500/20 text-gray-400 border-gray-500/30", icon: Eye },
};

const permissionLabels: Record<string, string> = {
  "manage:all": "Acesso Total",
  "manage:condominiums": "Gerenciar Condomínios",
  "manage:invoices": "Gerenciar Faturas",
  "manage:users": "Gerenciar Usuários",
  "manage:plans": "Gerenciar Planos",
  "view:reports": "Ver Relatórios",
  "view:audit": "Ver Auditoria",
};

// Mobile Card Component
const UserCard = memo(function UserCard({
  user,
  onEdit,
  onDelete,
}: {
  user: User;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const role = roleConfig[user.role] || roleConfig.VIEWER;
  const RoleIcon = role.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate">{user.name}</h3>
          <p className="text-sm text-white/60 truncate">{user.email}</p>
        </div>
        <Badge
          className={cn(
            user.active
              ? "bg-green-500/20 text-green-400 border-green-500/30"
              : "bg-red-500/20 text-red-400 border-red-500/30"
          )}
        >
          {user.active ? "Ativo" : "Inativo"}
        </Badge>
      </div>

      {/* Role and Permissions */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge className={cn("gap-1", role.color)}>
          <RoleIcon className="h-3 w-3" />
          {role.label}
        </Badge>
        {user.permissions.slice(0, 2).map((perm) => (
          <Badge
            key={perm}
            variant="outline"
            className="text-xs border-white/20 text-white/70"
          >
            {permissionLabels[perm] || perm}
          </Badge>
        ))}
        {user.permissions.length > 2 && (
          <Badge
            variant="outline"
            className="text-xs border-white/20 text-white/70"
          >
            +{user.permissions.length - 2}
          </Badge>
        )}
      </div>

      {/* Last Access */}
      <p className="text-xs text-white/50">
        Último acesso:{" "}
        {user.lastLoginAt
          ? format(new Date(user.lastLoginAt), "dd/MM/yyyy HH:mm", { locale: ptBR })
          : "Nunca"}
      </p>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-white/10">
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
          className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
});

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    role: "ADMIN",
    permissions: ["manage:condominiums", "manage:invoices"],
  });

  const fetchUsers = useCallback(async () => {
    try {
      const response = await fetch("/master/api/users");
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Erro ao carregar usuários:", error);
      toast.error("Erro ao carregar usuários");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleInvite = async () => {
    setFormLoading(true);
    try {
      const response = await fetch("/master/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erro ao convidar usuário");
      }

      toast.success(`Convite enviado para ${formData.email}`);
      setShowInviteDialog(false);
      setFormData({ email: "", name: "", role: "ADMIN", permissions: ["manage:condominiums", "manage:invoices"] });
      fetchUsers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao convidar");
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingUser) return;

    setFormLoading(true);
    try {
      const response = await fetch(`/master/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          role: formData.role,
          permissions: formData.permissions,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erro ao atualizar usuário");
      }

      toast.success("Usuário atualizado com sucesso");
      setEditingUser(null);
      fetchUsers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao atualizar");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;

    setFormLoading(true);
    try {
      const response = await fetch(`/master/api/users/${deletingUser.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erro ao desativar usuário");
      }

      toast.success("Usuário desativado com sucesso");
      setDeletingUser(null);
      fetchUsers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao desativar");
    } finally {
      setFormLoading(false);
    }
  };

  const openEditDialog = (user: User) => {
    setFormData({
      email: user.email,
      name: user.name,
      role: user.role,
      permissions: user.permissions,
    });
    setEditingUser(user);
  };

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <MasterLoading message="Carregando usuários..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Users className="h-7 w-7 text-blue-400" />
            Usuários Master
          </h1>
          <p className="text-white/70 mt-1">
            Gerencie os administradores do sistema
          </p>
        </div>
        <Button
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => setShowInviteDialog(true)}
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Convidar Usuário
        </Button>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
          <Input
            placeholder="Buscar por nome ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/50"
          />
        </div>
        <Button
          variant="outline"
          onClick={fetchUsers}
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
        {filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center border border-white/10 rounded-lg bg-white/5">
            <Users className="h-12 w-12 text-white/40 mb-4" />
            <p className="text-white/70">Nenhum usuário encontrado</p>
          </div>
        ) : (
          <>
            {/* Mobile Cards View */}
            <div className="lg:hidden space-y-3">
              {filteredUsers.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  onEdit={() => openEditDialog(user)}
                  onDelete={() => setDeletingUser(user)}
                />
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block border border-white/10 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-white/5">
                      <TableHead className="text-white/80">Usuário</TableHead>
                      <TableHead className="text-white/80">Função</TableHead>
                      <TableHead className="text-white/80">Permissões</TableHead>
                      <TableHead className="text-white/80">Último Acesso</TableHead>
                      <TableHead className="text-white/80">Status</TableHead>
                      <TableHead className="text-white/80 text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => {
                      const role = roleConfig[user.role] || roleConfig.VIEWER;
                      const RoleIcon = role.icon;

                      return (
                        <TableRow key={user.id} className="border-white/10 hover:bg-white/5">
                          <TableCell>
                            <div>
                              <p className="font-medium text-white">{user.name}</p>
                              <p className="text-sm text-white/60">{user.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={cn("gap-1", role.color)}>
                              <RoleIcon className="h-3 w-3" />
                              {role.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1 max-w-[200px]">
                              {user.permissions.slice(0, 2).map((perm) => (
                                <Badge
                                  key={perm}
                                  variant="outline"
                                  className="text-xs border-white/20 text-white/70"
                                >
                                  {permissionLabels[perm] || perm}
                                </Badge>
                              ))}
                              {user.permissions.length > 2 && (
                                <Badge
                                  variant="outline"
                                  className="text-xs border-white/20 text-white/70"
                                >
                                  +{user.permissions.length - 2}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {user.lastLoginAt ? (
                              <span className="text-white/70">
                                {format(new Date(user.lastLoginAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                              </span>
                            ) : (
                              <span className="text-white/50">Nunca</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                user.active
                                  ? "bg-green-500/20 text-green-400 border-green-500/30"
                                  : "bg-red-500/20 text-red-400 border-red-500/30"
                              }
                            >
                              {user.active ? "Ativo" : "Inativo"}
                            </Badge>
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
                                <DropdownMenuItem
                                  className="text-white/80 focus:text-white focus:bg-white/10"
                                  onClick={() => openEditDialog(user)}
                                >
                                  <Pencil className="h-4 w-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="bg-white/10" />
                                <DropdownMenuItem
                                  className="text-red-400 focus:text-red-300 focus:bg-white/10"
                                  onClick={() => setDeletingUser(user)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Desativar
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          </>
        )}
      </motion.div>

      {/* Invite Dialog */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent className="bg-slate-900 border-white/10 text-white sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl">Convidar Usuário</DialogTitle>
            <DialogDescription className="text-white/70">
              Envie um convite para um novo administrador do sistema
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-white/90">Email *</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-white/5 border-white/10 text-white"
                placeholder="email@exemplo.com"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white/90">Nome *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-white/5 border-white/10 text-white"
                placeholder="Nome completo"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white/90">Função</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10">
                  <SelectItem value="SUPER_ADMIN" className="text-white focus:bg-white/10">Super Admin</SelectItem>
                  <SelectItem value="ADMIN" className="text-white focus:bg-white/10">Admin</SelectItem>
                  <SelectItem value="VIEWER" className="text-white focus:bg-white/10">Visualizador</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setShowInviteDialog(false)}
              className="text-white/70 hover:text-white hover:bg-white/10"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleInvite}
              disabled={formLoading || !formData.email || !formData.name}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {formLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enviar Convite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
        <DialogContent className="bg-slate-900 border-white/10 text-white sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl">Editar Usuário</DialogTitle>
            <DialogDescription className="text-white/70">
              Atualize as informações do usuário
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-white/90">Email</Label>
              <Input
                value={formData.email}
                disabled
                className="bg-white/5 border-white/10 text-white/50"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white/90">Nome *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white/90">Função</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10">
                  <SelectItem value="SUPER_ADMIN" className="text-white focus:bg-white/10">Super Admin</SelectItem>
                  <SelectItem value="ADMIN" className="text-white focus:bg-white/10">Admin</SelectItem>
                  <SelectItem value="VIEWER" className="text-white focus:bg-white/10">Visualizador</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setEditingUser(null)}
              className="text-white/70 hover:text-white hover:bg-white/10"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={formLoading || !formData.name}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {formLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingUser} onOpenChange={() => setDeletingUser(null)}>
        <AlertDialogContent className="bg-slate-900 border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Desativar usuário?</AlertDialogTitle>
            <AlertDialogDescription className="text-white/70">
              Tem certeza que deseja desativar o usuário{" "}
              <strong className="text-white">{deletingUser?.name}</strong>?
              <br /><br />
              O usuário não poderá mais acessar o sistema, mas seus dados serão mantidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/10 text-white border-white/10 hover:bg-white/20">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={formLoading}
            >
              {formLoading ? "Desativando..." : "Desativar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
