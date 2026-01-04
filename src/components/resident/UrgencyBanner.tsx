'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, AlertTriangle } from 'lucide-react';

interface Delivery {
  id: string;
  arrivalDate: string;
  status: string;
}

interface UrgencyBannerProps {
  deliveries: Delivery[];
  onScanClick: () => void;
}

export function UrgencyBanner({ deliveries, onScanClick }: UrgencyBannerProps) {
  // Filtrar entregas pendentes
  const pendingDeliveries = deliveries.filter(
    d => d.status === 'PENDING' || d.status === 'DELIVERED'
  );

  if (pendingDeliveries.length === 0) return null;

  // Calcular quantos dias a entrega mais antiga está esperando
  const oldestDelivery = pendingDeliveries.reduce((oldest, current) => {
    const oldestDate = new Date(oldest.arrivalDate);
    const currentDate = new Date(current.arrivalDate);
    return currentDate < oldestDate ? current : oldest;
  }, pendingDeliveries[0]);

  const daysWaiting = Math.floor(
    (Date.now() - new Date(oldestDelivery.arrivalDate).getTime()) / (1000 * 60 * 60 * 24)
  );

  // Só mostrar banner se tiver entregas esperando há mais de 3 dias
  if (daysWaiting < 3) return null;

  const isUrgent = daysWaiting >= 7;
  const urgencyColor = isUrgent ? 'red' : 'orange';

  return (
    <Card className={`border-2 border-${urgencyColor}-400 bg-${urgencyColor}-50 ${isUrgent ? 'animate-pulse' : ''}`}>
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className={`text-3xl ${isUrgent ? 'animate-bounce' : ''}`}>
            {isUrgent ? <AlertTriangle className="h-8 w-8 text-red-600" /> : <Clock className="h-8 w-8 text-orange-600" />}
          </div>
          <div className="flex-1">
            <h3 className={`font-bold ${isUrgent ? 'text-red-900' : 'text-orange-900'}`}>
              {isUrgent ? '⚠️ Urgente!' : '⏰ Atencao!'} {pendingDeliveries.length} pacote(s) esperando ha {daysWaiting} dias
            </h3>
            <p className={`text-sm ${isUrgent ? 'text-red-700' : 'text-orange-700'}`}>
              {isUrgent
                ? 'A portaria pode devolver pacotes muito antigos. Retire hoje!'
                : 'A portaria tem espaco limitado. Retire em breve para liberar espaco!'}
            </p>
          </div>
          <Button
            onClick={onScanClick}
            variant={isUrgent ? 'destructive' : 'default'}
            className="w-full sm:w-auto"
          >
            Retirar Agora
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
