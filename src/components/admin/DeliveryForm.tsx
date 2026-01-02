'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { deliverySchema, type DeliveryInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatApartment } from '@/lib/utils';
import type { Apartment, SizeType } from '@prisma/client';

interface DeliveryFormProps {
  apartments: Pick<Apartment, 'id' | 'number' | 'block'>[];
}

export function DeliveryForm({ apartments }: DeliveryFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<DeliveryInput>({
    resolver: zodResolver(deliverySchema),
    defaultValues: {
      arrivalTime: new Date().toTimeString().slice(0, 5), // Current time HH:mm
    },
  });

  const onSubmit = async (data: DeliveryInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/admin/api/deliveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.error || 'Erro ao registrar entrega');
        return;
      }

      // Redirect to delivery details to show QR code
      router.push(`/admin/deliveries/${result.data.id}`);
      router.refresh();
    } catch (err) {
      setError('Erro ao processar requisição');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nova Entrega</CardTitle>
        <CardDescription>
          Registre uma nova entrega e gere o QR code automaticamente
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md border border-destructive/20">
              {error}
            </div>
          )}

          <FormField
            label="Apartamento"
            error={errors.apartmentId?.message}
            required
            htmlFor="apartmentId"
          >
            <Controller
              name="apartmentId"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isLoading}
                >
                  <SelectTrigger id="apartmentId">
                    <SelectValue placeholder="Selecione o apartamento" />
                  </SelectTrigger>
                  <SelectContent>
                    {apartments.map((apt) => (
                      <SelectItem key={apt.id} value={apt.id}>
                        {formatApartment(apt.number, apt.block)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <FormField
            label="Código de Rastreio"
            error={errors.trackingNumber?.message}
            required
            htmlFor="trackingNumber"
          >
            <Input
              id="trackingNumber"
              placeholder="BR123456789BR"
              {...register('trackingNumber')}
              error={!!errors.trackingNumber}
              disabled={isLoading}
            />
          </FormField>

          <FormField
            label="Tamanho"
            error={errors.sizeType?.message}
            required
            htmlFor="sizeType"
          >
            <Controller
              name="sizeType"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isLoading}
                >
                  <SelectTrigger id="sizeType">
                    <SelectValue placeholder="Selecione o tamanho" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SMALL">Pequeno</SelectItem>
                    <SelectItem value="MEDIUM">Médio</SelectItem>
                    <SelectItem value="LARGE">Grande</SelectItem>
                    <SelectItem value="EXTRA_LARGE">Extra Grande</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Data de Chegada"
              error={errors.arrivalDate?.message}
              required
              htmlFor="arrivalDate"
            >
              <Input
                id="arrivalDate"
                type="date"
                {...register('arrivalDate')}
                error={!!errors.arrivalDate}
                disabled={isLoading}
              />
            </FormField>

            <FormField
              label="Horário de Chegada"
              error={errors.arrivalTime?.message}
              required
              htmlFor="arrivalTime"
            >
              <Input
                id="arrivalTime"
                type="time"
                {...register('arrivalTime')}
                error={!!errors.arrivalTime}
                disabled={isLoading}
              />
            </FormField>
          </div>

          <FormField
            label="Observações"
            error={errors.notes?.message}
            htmlFor="notes"
          >
            <textarea
              id="notes"
              rows={3}
              placeholder="Informações adicionais sobre a entrega..."
              {...register('notes')}
              disabled={isLoading}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </FormField>

          <div className="flex gap-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Registrando...' : 'Registrar Entrega'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/admin/deliveries')}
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
