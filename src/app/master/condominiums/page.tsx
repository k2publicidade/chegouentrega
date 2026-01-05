"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { CondominiumTable } from "@/components/master/CondominiumTable";
import { Loader2, Search } from "lucide-react";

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

export default function CondominiumsPage() {
  const [condominiums, setCondominiums] = useState<Condominium[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchCondominiums() {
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
    }

    fetchCondominiums();
  }, []);

  const filteredCondominiums = condominiums.filter(
    (condo) =>
      condo.name.toLowerCase().includes(search.toLowerCase()) ||
      condo.adminEmail.toLowerCase().includes(search.toLowerCase()) ||
      condo.address?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Condomínios</h1>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Condomínios</h1>
        <p className="text-muted-foreground">
          Gerencie todos os condomínios do sistema
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, email ou endereço..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <p className="text-sm text-muted-foreground">
          {filteredCondominiums.length} condomínio(s)
        </p>
      </div>

      <CondominiumTable condominiums={filteredCondominiums} />
    </div>
  );
}
