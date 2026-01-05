"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CondominiumTable } from "@/components/master/CondominiumTable";
import { CondominiumForm } from "@/components/master/CondominiumForm";
import { MasterLoading } from "@/components/master/MasterLoading";
import { Search, Plus, Building2, RefreshCw } from "lucide-react";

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

export default function CondominiumsPage() {
  const [condominiums, setCondominiums] = useState<Condominium[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const fetchCondominiums = useCallback(async () => {
    try {
      const response = await fetch("/master/api/condominiums");
      if (response.ok) {
        const data = await response.json();
        setCondominiums(data.condominiums);
      }
    } catch (error) {
      console.error("Erro ao carregar condomínios:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCondominiums();
  }, [fetchCondominiums]);

  // Memoize filtered list to prevent recalculation on every render
  const filteredCondominiums = useMemo(() => {
    const searchLower = search.toLowerCase();
    return condominiums.filter(
      (condo) =>
        condo.name.toLowerCase().includes(searchLower) ||
        condo.adminEmail.toLowerCase().includes(searchLower) ||
        condo.address?.toLowerCase().includes(searchLower)
    );
  }, [condominiums, search]);

  if (loading) {
    return <MasterLoading message="Carregando condomínios..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Building2 className="h-7 w-7 text-blue-400" />
            Condomínios
          </h1>
          <p className="text-white/70 mt-1">
            Gerencie todos os condomínios do sistema
          </p>
        </div>
        <Button
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => setShowForm(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Novo Condomínio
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
            placeholder="Buscar por nome, email ou endereço..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/50"
          />
        </div>
        <div className="flex items-center gap-4">
          <p className="text-sm text-white/60">
            {filteredCondominiums.length} condomínio(s)
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchCondominiums}
            className="border-white/10 text-white/70 hover:text-white hover:bg-white/10"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <CondominiumTable
          condominiums={filteredCondominiums}
          onRefresh={fetchCondominiums}
        />
      </motion.div>

      {/* New Condominium Form */}
      <CondominiumForm
        open={showForm}
        onOpenChange={setShowForm}
        onSuccess={fetchCondominiums}
      />
    </div>
  );
}
