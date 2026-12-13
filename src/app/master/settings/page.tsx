"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { MasterLoading } from "@/components/master/MasterLoading";
import {
  Settings,
  User,
  Shield,
  Mail,
  Database,
  Server,
  ToggleLeft,
  RefreshCw,
  Building2,
  Package,
  Users,
  CreditCard,
  Key,
  Globe,
  Bell,
  Webhook,
  FileText,
  Languages,
} from "lucide-react";
import { toast } from "sonner";

interface SettingsData {
  currentUser: {
    id: string;
    email: string;
    name: string;
    role: string;
    permissions: string[];
    lastLoginAt: string | null;
    passwordChangedAt: string | null;
    createdAt: string;
  };
  systemStats: {
    totalCondominiums: number;
    totalDeliveries: number;
    totalAdministrators: number;
    totalResidents: number;
    totalPlans: number;
    activePlans: number;
  };
  systemInfo: {
    version: string;
    environment: string;
    databaseProvider: string;
    authProvider: string;
  };
  featureFlags: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    webhooks: boolean;
    apiAccess: boolean;
    advancedReports: boolean;
    multiLanguage: boolean;
  };
  emailSettings: {
    provider: string;
    keyPresent: boolean;
    cronSecretPresent: boolean;
    fromEmail: string;
  };
}

const featureLabels: Record<string, { label: string; description: string; icon: React.ElementType }> = {
  smsNotifications: {
    label: "Notificações por SMS",
    description: "Enviar SMS para moradores (requer integração)",
    icon: Bell,
  },
  webhooks: {
    label: "Webhooks",
    description: "Permitir integração via webhooks",
    icon: Webhook,
  },
  apiAccess: {
    label: "Acesso à API",
    description: "Habilitar acesso à API pública",
    icon: Globe,
  },
  advancedReports: {
    label: "Relatórios Avançados",
    description: "Recursos de relatórios detalhados",
    icon: FileText,
  },
  multiLanguage: {
    label: "Multi-idioma",
    description: "Suporte a múltiplos idiomas",
    icon: Languages,
  },
};

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<SettingsData | null>(null);
  const [featureFlags, setFeatureFlags] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      const response = await fetch("/master/api/settings");
      if (response.ok) {
        const result = await response.json();
        setData(result);
        setFeatureFlags(result.featureFlags);
      }
    } catch (error) {
      console.error("Erro ao carregar configurações:", error);
      toast.error("Erro ao carregar configurações");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleFeatureToggle = async (feature: string, enabled: boolean) => {
    setFeatureFlags((prev) => ({ ...prev, [feature]: enabled }));

    setSaving(true);
    try {
      const response = await fetch("/master/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          featureFlags: { ...featureFlags, [feature]: enabled },
        }),
      });

      if (!response.ok) throw new Error("Erro ao salvar");

      toast.success(`${featureLabels[feature]?.label} ${enabled ? "ativado" : "desativado"}`);
    } catch (error) {
      setFeatureFlags((prev) => ({ ...prev, [feature]: !enabled }));
      toast.error("Erro ao atualizar configuração");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <MasterLoading message="Carregando configurações..." />;
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-white/70">Erro ao carregar configurações</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Settings className="h-7 w-7 text-blue-400" />
            Configurações
          </h1>
          <p className="text-white/70 mt-1">
            Configurações do sistema e conta
          </p>
        </div>
        <Button
          variant="outline"
          onClick={fetchSettings}
          className="border-white/10 text-white/70 hover:text-white hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Atualizar
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current User */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 border border-white/10 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-blue-400" />
            Minha Conta
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                {data.currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-white font-medium">{data.currentUser.name}</p>
                <p className="text-white/60 text-sm">{data.currentUser.email}</p>
                <Badge className="mt-1 bg-purple-500/20 text-purple-400 border-purple-500/30">
                  <Shield className="h-3 w-3 mr-1" />
                  {data.currentUser.role}
                </Badge>
              </div>
            </div>
            <Separator className="bg-white/10" />
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-white/60">Último acesso</p>
                <p className="text-white/90">
                  {data.currentUser.lastLoginAt
                    ? format(new Date(data.currentUser.lastLoginAt), "dd/MM/yyyy HH:mm", { locale: ptBR })
                    : "Nunca"}
                </p>
              </div>
              <div>
                <p className="text-white/60">Senha alterada</p>
                <p className="text-white/90">
                  {data.currentUser.passwordChangedAt
                    ? format(new Date(data.currentUser.passwordChangedAt), "dd/MM/yyyy", { locale: ptBR })
                    : "Nunca"}
                </p>
              </div>
              <div>
                <p className="text-white/60">Conta criada</p>
                <p className="text-white/90">
                  {format(new Date(data.currentUser.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                </p>
              </div>
              <div>
                <p className="text-white/60">Permissões</p>
                <p className="text-white/90">{data.currentUser.permissions.length}</p>
              </div>
            </div>
            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              <Key className="h-4 w-4 mr-2" />
              Alterar Senha
            </Button>
          </div>
        </motion.div>

        {/* System Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/5 border border-white/10 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Server className="h-5 w-5 text-green-400" />
            Informações do Sistema
          </h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-white/60">Versão</p>
                <p className="text-white/90 font-mono">{data.systemInfo.version}</p>
              </div>
              <div>
                <p className="text-white/60">Ambiente</p>
                <Badge
                  className={
                    data.systemInfo.environment === "production"
                      ? "bg-green-500/20 text-green-400"
                      : "bg-yellow-500/20 text-yellow-400"
                  }
                >
                  {data.systemInfo.environment}
                </Badge>
              </div>
              <div>
                <p className="text-white/60">Banco de Dados</p>
                <p className="text-white/90 flex items-center gap-1">
                  <Database className="h-3 w-3" />
                  {data.systemInfo.databaseProvider}
                </p>
              </div>
              <div>
                <p className="text-white/60">Autenticação</p>
                <p className="text-white/90 flex items-center gap-1">
                  <Shield className="h-3 w-3" />
                  {data.systemInfo.authProvider}
                </p>
              </div>
            </div>
            <Separator className="bg-white/10" />
            <h4 className="text-white/80 text-sm font-medium flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Envio de e-mail
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-white/60">Provedor</p>
                <p className="text-white/70 font-mono text-xs">{data.emailSettings.provider}</p>
              </div>
              <div>
                <p className="text-white/60">Chave de envio</p>
                <p className="text-white/70 font-mono">{data.emailSettings.keyPresent ? "Presente" : "Ausente ou inválida"}</p>
              </div>
              <div>
                <p className="text-white/60">Chave do agendador</p>
                <p className="text-white/70 font-mono text-xs">{data.emailSettings.cronSecretPresent ? "Presente" : "Ausente"}</p>
              </div>
              <div>
                <p className="text-white/60">Remetente</p>
                <p className="text-white/70 font-mono text-xs break-all">{data.emailSettings.fromEmail}</p>
              </div>
            </div>
            <p className="text-xs text-white/70">
              A presença das chaves não confirma a entrega. Confira o domínio e os registros de envio no Resend.
            </p>
          </div>
        </motion.div>

        {/* System Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/5 border border-white/10 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Database className="h-5 w-5 text-purple-400" />
            Estatísticas do Banco
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 rounded-lg p-4">
              <div className="flex items-center gap-2 text-white/60 text-sm">
                <Building2 className="h-4 w-4" />
                Condomínios
              </div>
              <p className="text-2xl font-bold text-white mt-1">{data.systemStats.totalCondominiums}</p>
            </div>
            <div className="bg-white/5 rounded-lg p-4">
              <div className="flex items-center gap-2 text-white/60 text-sm">
                <Package className="h-4 w-4" />
                Entregas
              </div>
              <p className="text-2xl font-bold text-white mt-1">{data.systemStats.totalDeliveries}</p>
            </div>
            <div className="bg-white/5 rounded-lg p-4">
              <div className="flex items-center gap-2 text-white/60 text-sm">
                <Users className="h-4 w-4" />
                Admins
              </div>
              <p className="text-2xl font-bold text-white mt-1">{data.systemStats.totalAdministrators}</p>
            </div>
            <div className="bg-white/5 rounded-lg p-4">
              <div className="flex items-center gap-2 text-white/60 text-sm">
                <Users className="h-4 w-4" />
                Moradores
              </div>
              <p className="text-2xl font-bold text-white mt-1">{data.systemStats.totalResidents}</p>
            </div>
            <div className="bg-white/5 rounded-lg p-4">
              <div className="flex items-center gap-2 text-white/60 text-sm">
                <CreditCard className="h-4 w-4" />
                Planos
              </div>
              <p className="text-2xl font-bold text-white mt-1">
                {data.systemStats.activePlans}/{data.systemStats.totalPlans}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Feature Flags */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/5 border border-white/10 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <ToggleLeft className="h-5 w-5 text-orange-400" />
            Recursos do Sistema
          </h3>
          <div className="space-y-4">
            {Object.entries(featureLabels).map(([key, config]) => {
              const Icon = config.icon;
              return (
                <div key={key} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/5 rounded-lg">
                      <Icon className="h-4 w-4 text-white/70" />
                    </div>
                    <div>
                      <Label className="text-white/90">{config.label}</Label>
                      <p className="text-xs text-white/50">{config.description}</p>
                    </div>
                  </div>
                  <Switch
                    checked={featureFlags[key] || false}
                    onCheckedChange={(checked) => handleFeatureToggle(key, checked)}
                    disabled={saving}
                  />
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
