'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateBR, formatDateTimeBR, formatApartment, getSizeTypeLabel } from '@/lib/utils';
import type { Delivery, Apartment, DeliveryHistory, DeliveryStatus } from '@prisma/client';

interface DeliveryDetailsCardProps {
  delivery: Delivery & {
    apartment: Apartment;
    history: DeliveryHistory[];
  };
}

export function DeliveryDetailsCard({ delivery: initialDelivery }: DeliveryDetailsCardProps) {
  const router = useRouter();
  const [delivery, setDelivery] = useState(initialDelivery);
  const [isUpdating, setIsUpdating] = useState(false);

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

      // Refresh the page to get updated data
      router.refresh();
    } catch (error) {
      alert('Erro ao atualizar status');
    } finally {
      setIsUpdating(false);
    }
  };

  const nextStatus = getNextStatus();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Detalhes da Entrega</CardTitle>
            <CardDescription>
              Código: {delivery.trackingNumber}
            </CardDescription>
          </div>
          <StatusBadge status={delivery.status} />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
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
        {delivery.history.length > 0 && (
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
        <div className="flex gap-2 pt-4 border-t border-border">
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
