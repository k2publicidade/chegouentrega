'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { apartmentSchema, type ApartmentInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ApartmentFormProps {
  apartmentId?: string;
  initialValues?: Partial<ApartmentInput>;
  onSuccess?: () => void;
}

export function ApartmentForm({ apartmentId, initialValues, onSuccess }: ApartmentFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ApartmentInput>({
    resolver: zodResolver(apartmentSchema),
    defaultValues: initialValues,
  });

  const onSubmit = async (data: ApartmentInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const url = apartmentId
        ? `/admin/api/apartments/${apartmentId}`
        : '/admin/api/apartments';

      const method = apartmentId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.error || 'Erro ao salvar apartamento');
        return;
      }

      if (onSuccess) {
        onSuccess();
      } else {
        router.push('/admin/apartments');
        router.refresh();
      }
    } catch (err) {
      setError('Erro ao processar requisição');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {apartmentId ? 'Editar Apartamento' : 'Novo Apartamento'}
        </CardTitle>
        <CardDescription>
          {apartmentId
            ? 'Atualize as informações do apartamento'
            : 'Adicione um novo apartamento ao condomínio'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md border border-destructive/20">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Número do Apartamento"
              error={errors.number?.message}
              required
              htmlFor="number"
            >
              <Input
                id="number"
                placeholder="101"
                {...register('number')}
                error={!!errors.number}
                disabled={isLoading}
              />
            </FormField>

            <FormField
              label="Bloco"
              error={errors.block?.message}
              htmlFor="block"
            >
              <Input
                id="block"
                placeholder="A"
                {...register('block')}
                error={!!errors.block}
                disabled={isLoading}
              />
            </FormField>
          </div>

          <FormField
            label="Nome do Morador"
            error={errors.residentName?.message}
            htmlFor="residentName"
          >
            <Input
              id="residentName"
              placeholder="João Silva"
              {...register('residentName')}
              error={!!errors.residentName}
              disabled={isLoading}
            />
          </FormField>

          <FormField
            label="Email do Morador"
            error={errors.residentEmail?.message}
            htmlFor="residentEmail"
          >
            <Input
              id="residentEmail"
              type="email"
              placeholder="joao@email.com"
              {...register('residentEmail')}
              error={!!errors.residentEmail}
              disabled={isLoading}
            />
          </FormField>

          <FormField
            label="Telefone do Morador"
            error={errors.residentPhone?.message}
            htmlFor="residentPhone"
          >
            <Input
              id="residentPhone"
              type="tel"
              placeholder="(11) 98765-4321"
              {...register('residentPhone')}
              error={!!errors.residentPhone}
              disabled={isLoading}
            />
          </FormField>

          <div className="flex gap-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Salvando...' : apartmentId ? 'Atualizar' : 'Cadastrar'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/admin/apartments')}
              disabled={isLoading}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
