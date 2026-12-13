'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateBR, formatDateTimeBR, formatApartment, getSizeTypeLabel } from '@/lib/utils';
import { RefreshCw, Bell } from 'lucide-react';
import type { Delivery, Apartment, DeliveryHistory, DeliveryStatus } from '@prisma/client';

interface DeliveryDetailsCardProps {
  delivery: Delivery & {
    apartment: Apartment;
    history: DeliveryHistory[];
  };
}

// Polling interval in milliseconds (5 seconds)
const POLLING_INTERVAL = 5000;

export function DeliveryDetailsCard({ delivery: initialDelivery }: DeliveryDetailsCardProps) {
  const router = useRouter();
  const [delivery, setDelivery] = useState(initialDelivery);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isPolling, setIsPolling] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [statusChanged, setStatusChanged] = useState(false);
  const previousStatusRef = useRef(initialDelivery.status);

  // Fetch latest delivery data
  const fetchDelivery = useCallback(async () => {
    try {
      const response = await fetch(`/admin/api/deliveries/${delivery.id}`);
      const result = await response.json();

      if (result.success && result.data) {
        const newDelivery = result.data;

        // Check if status changed
        if (newDelivery.status !== previousStatusRef.current) {
          setStatusChanged(true);
          previousStatusRef.current = newDelivery.status;

          // Play notification sound (optional - browser may block)
          try {
            const audio = new Audio('/notification.mp3');
            audio.volume = 0.3;
            audio.play().catch(() => { });
          } catch { }

          // Auto-dismiss status change indicator after 5 seconds
          setTimeout(() => setStatusChanged(false), 5000);
        }

        setDelivery({
          ...newDelivery,
          apartment: newDelivery.apartment || delivery.apartment,
          history: newDelivery.history || delivery.history,
        });
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error('Error polling delivery:', error);
    }
  }, [delivery.id, delivery.apartment, delivery.history]);

  // Polling effect
  useEffect(() => {
    if (!isPolling) return;

    const intervalId = setInterval(fetchDelivery, POLLING_INTERVAL);

    return () => clearInterval(intervalId);
  }, [isPolling, fetchDelivery]);

  // Update ref when delivery changes
  useEffect(() => {
    previousStatusRef.current = delivery.status;
  }, [delivery.status]);

  const getNextStatus = (): DeliveryStatus | null => {
    switch (delivery.status) {
      case 'PENDING':
        return 'DELIVERED';
      case 'DELIVERED':
        return 'PICKED_UP';
      default:
        return null;
    }
  };

  const getNextStatusLabel = (): string => {
    const next = getNextStatus();
    switch (next) {
      case 'DELIVERED':
        return 'Marcar como Entregue';
      case 'PICKED_UP':
        return 'Marcar como Retirado';
      default:
        return '';
    }
  };

  const handleUpdateStatus = async () => {
    const nextStatus = getNextStatus();
    if (!nextStatus) return;

    setIsUpdating(true);

    try {
      const response = await fetch(`/admin/api/deliveries/${delivery.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      const result = await response.json();

      if (!result.success) {
        alert(result.error || 'Erro ao atualizar status');
        return;
      }

      // Fetch updated data immediately
      await fetchDelivery();
    } catch (error) {
      alert('Erro ao atualizar status');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleManualRefresh = async () => {
    setIsUpdating(true);
    await fetchDelivery();
    setIsUpdating(false);
  };

  const nextStatus = getNextStatus();

  return (
    <Card className={statusChanged ? 'ring-2 ring-green-500 ring-offset-2 transition-all' : 'transition-all'}>
      <CardHeader className="[overflow-wrap:anywhere]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="flex flex-wrap items-center gap-2 text-xl sm:text-2xl">
              Detalhes da Entrega
              {statusChanged && (
                <span className="inline-flex items-center gap-1 text-xs font-normal bg-green-100 text-green-800 px-2 py-1 rounded-full animate-pulse">
                  <Bell className="h-3 w-3" />
                  Status atualizado!
                </span>
              )}
            </CardTitle>
            <CardDescription>
              Código: {delivery.trackingNumber}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={delivery.status} />
          </div>
        </div>

        {/* Real-time indicator */}
        <div className="flex flex-wrap gap-2 items-center justify-between mt-2 pt-2 border-t">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className={`h-2 w-2 rounded-full ${isPolling ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
            <span>
              {isPolling ? 'Atualização em tempo real ativa' : 'Atualização pausada'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              Atualizado: {lastUpdated.toLocaleTimeString('pt-BR')}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Atualizar entrega" className="h-10 w-10"
              onClick={handleManualRefresh}
              disabled={isUpdating}
            >
              <RefreshCw className={`h-3 w-3 ${isUpdating ? 'animate-spin' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-10 text-xs"
              onClick={() => setIsPolling(!isPolling)}
            >
              {isPolling ? 'Pausar' : 'Retomar'}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 [overflow-wrap:anywhere]">
        {/* Delivery Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Informações da Entrega</h3>
            <dl className="space-y-2">
              <div>
                <dt className="text-sm font-medium">Apartamento</dt>
                <dd className="text-sm text-muted-foreground">
                  {formatApartment(delivery.apartment.number, delivery.apartment.block)}
                </dd>
              </div>
              {delivery.apartment.residentName && (
                <div>
                  <dt className="text-sm font-medium">Morador</dt>
                  <dd className="text-sm text-muted-foreground">
                    {delivery.apartment.residentName}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-sm font-medium">Tamanho</dt>
                <dd className="text-sm text-muted-foreground">
                  {getSizeTypeLabel(delivery.sizeType)}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium">Data/Hora de Chegada</dt>
                <dd className="text-sm text-muted-foreground">
                  {formatDateBR(delivery.arrivalDate)} às {delivery.arrivalTime}
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Status da Entrega</h3>
            <dl className="space-y-2">
              <div>
                <dt className="text-sm font-medium">Status Atual</dt>
                <dd className="text-sm text-muted-foreground">
                  <StatusBadge status={delivery.status} />
                </dd>
              </div>
              {delivery.deliveryDate && (
                <div>
                  <dt className="text-sm font-medium">Data/Hora de Entrega</dt>
                  <dd className="text-sm text-muted-foreground">
                    {formatDateBR(delivery.deliveryDate)} às {delivery.deliveryTime}
                  </dd>
                </div>
              )}
              {delivery.notes && (
                <div>
                  <dt className="text-sm font-medium">Observações</dt>
                  <dd className="text-sm text-muted-foreground">
                    {delivery.notes}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* History Timeline */}
        {delivery.status !== 'PICKED_UP' && delivery.apartment.residentEmail && (
          <div className="space-y-2">
            <Button type="button" variant="outline" className="max-w-full h-auto min-h-11 whitespace-normal" disabled={sending} onClick={async () => {
              setSending(true);
              try {
                const res = await fetch('/admin/api/deliveries/' + delivery.id + '/notify', { method: 'POST' });
                const result = await res.json();
                setNotice(result.success ? result.message : 'Aviso não enviado. Confira o endereço e a configuração do Resend.');
                if (result.success) await fetchDelivery();
              } catch {
                setNotice('Não foi possível confirmar o envio. Confira o histórico antes de tentar novamente.');
              } finally { setSending(false); }
            }}>
              <Bell className="mr-2 h-4 w-4" />{sending ? 'Enviando…' : 'Reenviar aviso por e-mail'}
            </Button>
            <p role="status" className="text-sm text-slate-600">{notice}</p>
          </div>
        )}
        {delivery.history && delivery.history.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Histórico</h3>
            <div className="space-y-2">
              {delivery.history.map((event) => (
                <div
                  key={event.id}
                  className="flex items-start gap-3 text-sm border-l-2 border-border pl-3 py-1"
                >
                  <div className="flex-1">
                    <div className="font-medium">
                      {event.previousStatus} → {event.newStatus}
                    </div>
                    <div className="text-muted-foreground text-xs">
                      {formatDateTimeBR(event.changeDate)} • {event.userType}
                    </div>
                    {event.notes && (
                      <div className="text-muted-foreground text-xs mt-1">
                        {event.notes}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] [&>button]:h-auto [&>button]:min-h-11 [&>button]:whitespace-normal gap-2 pt-4 border-t border-border">
          {nextStatus && (
            <Button
              onClick={handleUpdateStatus}
              disabled={isUpdating}
            >
              {isUpdating ? 'Atualizando...' : getNextStatusLabel()}
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => router.push('/admin/deliveries')}
          >
            Voltar para Lista
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
