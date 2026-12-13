'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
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
import { ScanPreview } from './ScanPreview';
import { Camera, Sparkles } from 'lucide-react';
import type { Apartment, SizeType } from '@prisma/client';

// Lazy load LabelScanner - heavy component with tesseract.js (2.3MB)
const LabelScanner = dynamic(
  () => import('./LabelScanner').then(mod => ({ default: mod.LabelScanner })),
  {
    loading: () => (
      <div className="flex items-center justify-center w-full h-96 bg-slate-100 rounded-lg">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-slate-600 font-bold">Carregando câmera de etiqueta...</p>
        </div>
      </div>
    ),
    ssr: false
  }
);

interface ScanResult {
  trackingNumber: string | null;
  orderNumber: string | null;
  recipientName: string | null;
  recipientStreet: string | null;
  recipientStreetNumber: string | null;
  recipientNeighborhood: string | null;
  recipientCep: string | null;
  recipientComplement: string | null;
  apartmentNumber: string | null;
  block: string | null;
  carrier: string | null;
  sizeEstimate: 'SMALL' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE' | null;
  senderInfo: string | null;
  matchedApartmentId: string | null;
  matchedApartmentLabel: string | null;
  confidence: number;
  rawText: string;
}

interface DeliveryFormProps {
  apartments: Pick<Apartment, 'id' | 'number' | 'block'>[];
}

export function DeliveryForm({ apartments }: DeliveryFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    getValues,
  } = useForm<DeliveryInput>({
    resolver: zodResolver(deliverySchema),
    defaultValues: {
      arrivalTime: new Date().toTimeString().slice(0, 5), // Current time HH:mm
    },
  });

  const handleScanComplete = (result: ScanResult) => {
    setScanResult(result);
    setShowScanner(false);
    setShowPreview(true);
  };

  const handleScanConfirm = () => {
    if (!scanResult) return;

    // Apply scan results to form
    if (scanResult.trackingNumber) {
      setValue('trackingNumber', scanResult.trackingNumber);
    }
    if (scanResult.orderNumber) {
      setValue('orderNumber', scanResult.orderNumber);
    }
    if (scanResult.matchedApartmentId) {
      setValue('apartmentId', scanResult.matchedApartmentId);
    }
    if (scanResult.sizeEstimate) {
      setValue('sizeType', scanResult.sizeEstimate);
    }

    // Add carrier and sender info to notes if present
    const noteParts: string[] = [];
    if (scanResult.carrier) {
      noteParts.push(`Transportadora: ${scanResult.carrier}`);
    }
    if (scanResult.senderInfo) {
      noteParts.push(scanResult.senderInfo);
    }

    if (noteParts.length > 0) {
      const currentNotes = getValues('notes') || '';
      const newNotes = noteParts.join('\n');
      setValue('notes', currentNotes ? `${currentNotes}\n\n${newNotes}` : newNotes);
    }

    // Set today's date if not already set
    if (!getValues('arrivalDate')) {
      setValue('arrivalDate', new Date());
    }

    setShowPreview(false);
    setScanResult(null);
  };

  const handleScanEdit = () => {
    // Apply partial results and close preview for manual editing
    if (scanResult) {
      if (scanResult.trackingNumber) {
        setValue('trackingNumber', scanResult.trackingNumber);
      }
      if (scanResult.matchedApartmentId) {
        setValue('apartmentId', scanResult.matchedApartmentId);
      }
      if (scanResult.sizeEstimate) {
        setValue('sizeType', scanResult.sizeEstimate);
      }
    }
    setShowPreview(false);
    setScanResult(null);
  };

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
    <>
      <Card>
        <CardHeader>
          <CardTitle>Nova Entrega</CardTitle>
          <CardDescription>
            Registre uma nova entrega e gere o QR code automaticamente
          </CardDescription>
        </CardHeader>

        {/* Prime Action Area - Mobile Optimized */}
        <div className="px-6 pb-2 md:pb-0 md:px-6 md:absolute md:top-6 md:right-6">
          <Button
            type="button"
            onClick={() => setShowScanner(true)}
            className="w-full md:w-auto h-14 md:h-10 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all duration-300 font-bold text-base md:text-sm px-6 rounded-xl animate-pulse-soft"
          >
            <Camera className="h-6 w-6 md:h-4 md:w-4 mr-2.5 md:mr-2" />
            <Sparkles className="h-4 w-4 mr-2" />
            Preencher com IA
          </Button>
        </div>

        <CardContent className="pt-4 md:pt-6">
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
              label="Número do Pedido"
              error={errors.orderNumber?.message}
              htmlFor="orderNumber"
            >
              <Input
                id="orderNumber"
                placeholder="#12345 ou 987654"
                {...register('orderNumber')}
                error={!!errors.orderNumber}
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground mt-1.5">
                Diferente do código de rastreamento - ex: Pedido #12345
              </p>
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

            <div className="flex flex-col gap-3 sm:flex-row [&>button]:min-h-11">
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

      {/* Smart Scan Modal */}
      {showScanner && (
        <LabelScanner
          onScanComplete={handleScanComplete}
          onClose={() => setShowScanner(false)}
        />
      )}

      {/* Scan Preview Modal */}
      {showPreview && scanResult && (
        <ScanPreview
          result={scanResult}
          onConfirm={handleScanConfirm}
          onEdit={handleScanEdit}
          onCancel={() => {
            setShowPreview(false);
            setScanResult(null);
          }}
        />
      )}
    </>
  );
}
