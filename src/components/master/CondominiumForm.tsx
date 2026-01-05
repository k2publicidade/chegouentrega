"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

const condominiumSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  address: z.string().optional(),
  phone: z.string().optional(),
  active: z.boolean().default(true),
});

type CondominiumFormData = z.infer<typeof condominiumSchema>;

interface Condominium {
  id: string;
  name: string;
  email?: string | null;
  address?: string | null;
  phone?: string | null;
  active: boolean;
}

interface CondominiumFormProps {
  condominium?: Condominium | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CondominiumForm({
  condominium,
  open,
  onOpenChange,
  onSuccess,
}: CondominiumFormProps) {
  const [loading, setLoading] = useState(false);
  const isEditing = !!condominium;

  const form = useForm<CondominiumFormData>({
    resolver: zodResolver(condominiumSchema),
    defaultValues: {
      name: condominium?.name || "",
      email: condominium?.email || "",
      address: condominium?.address || "",
      phone: condominium?.phone || "",
      active: condominium?.active ?? true,
    },
  });

  const onSubmit = async (data: CondominiumFormData) => {
    setLoading(true);
    try {
      const url = isEditing
        ? `/master/api/condominiums/${condominium.id}`
        : "/master/api/condominiums";

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erro ao salvar condomínio");
      }

      toast.success(
        isEditing
          ? "Condomínio atualizado com sucesso"
          : "Condomínio criado com sucesso"
      );
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-white/10 text-white sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {isEditing ? "Editar Condomínio" : "Novo Condomínio"}
          </DialogTitle>
          <DialogDescription className="text-white/70">
            {isEditing
              ? "Atualize as informações do condomínio"
              : "Preencha as informações do novo condomínio"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-white/90">
              Nome *
            </Label>
            <Input
              id="name"
              {...form.register("name")}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/50"
              placeholder="Nome do condomínio"
            />
            {form.formState.errors.name && (
              <p className="text-sm text-red-400">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-white/90">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              {...form.register("email")}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/50"
              placeholder="email@condominio.com"
            />
            {form.formState.errors.email && (
              <p className="text-sm text-red-400">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address" className="text-white/90">
              Endereço
            </Label>
            <Input
              id="address"
              {...form.register("address")}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/50"
              placeholder="Endereço completo"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="text-white/90">
              Telefone
            </Label>
            <Input
              id="phone"
              {...form.register("phone")}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/50"
              placeholder="(11) 99999-9999"
            />
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5">
              <Label htmlFor="active" className="text-white/90">
                Ativo
              </Label>
              <p className="text-xs text-white/60">
                Condomínios inativos não podem acessar o sistema
              </p>
            </div>
            <Switch
              id="active"
              checked={form.watch("active")}
              onCheckedChange={(checked) => form.setValue("active", checked)}
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-white/70 hover:text-white hover:bg-white/10"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Salvar" : "Criar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
