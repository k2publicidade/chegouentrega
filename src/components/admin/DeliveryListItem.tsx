"use client";

import { memo } from 'react';
import Link from 'next/link';
import {
  TableCell,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateBR, formatApartment, getSizeTypeLabel } from '@/lib/utils';
import { Mail, Loader2, CheckCircle, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Delivery, Apartment, DeliveryStatus } from '@prisma/client';

interface DeliveryWithApartment extends Delivery {
  apartment: Apartment;
}

interface DeliveryListItemProps {
  delivery: DeliveryWithApartment;
  sendingEmail: string | null;
  emailSuccess: string | null;
  onSendNotification: (deliveryId: string) => void;
  isMobile?: boolean;
}

/**
 * Memoized delivery list item component for both desktop and mobile views.
 * Prevents unnecessary re-renders when polling updates other deliveries.
 */
const DeliveryListItemComponent = ({
  delivery,
  sendingEmail,
  emailSuccess,
  onSendNotification,
  isMobile = false,
}: DeliveryListItemProps) => {
  if (isMobile) {
    // Mobile Card View
    return (
      <div className="p-4 sm:p-6 [overflow-wrap:anywhere] bg-white border border-slate-100 rounded-[2rem] shadow-soft space-y-4">
        <div className="flex flex-wrap gap-2 justify-between items-start">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">RASTREIO</p>
            <p className="font-black text-slate-900 text-lg">{delivery.trackingNumber}</p>
          </div>
          <StatusBadge status={delivery.status} />
        </div>

        <div className="grid grid-cols-[1.25fr_1fr] gap-2 py-4 border-y border-slate-50">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">APARTAMENTO</p>
            <p className="font-bold text-slate-900">{formatApartment(delivery.apartment.number, delivery.apartment.block)}</p>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">TAMANHO</p>
            <p className="font-bold text-slate-900">{getSizeTypeLabel(delivery.sizeType)}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 items-center justify-between pt-2">
          <div className="flex gap-2">
            {delivery.status !== 'PICKED_UP' && delivery.apartment.residentEmail && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onSendNotification(delivery.id)}
                disabled={sendingEmail === delivery.id}
                className={cn(
                  "rounded-xl gap-2 font-bold text-[10px] uppercase tracking-widest",
                  emailSuccess === delivery.id && "bg-emerald-50 text-emerald-600 border-emerald-100"
                )}
              >
                {sendingEmail === delivery.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
                {emailSuccess === delivery.id ? 'Aviso Enviado' : 'Avisar Morador'}
              </Button>
            )}
          </div>
          <Link href={`/admin/deliveries/${delivery.id}`} className="flex items-center gap-1.5 text-blue-600 font-black text-[10px] uppercase tracking-widest tap-feedback">
            Detalhes
            <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    );
  }

  // Desktop Table View
  return (
    <TableRow className="border-slate-50 hover:bg-slate-50/50 transition-colors">
      <TableCell className="font-black text-slate-900 py-6 px-8">{delivery.trackingNumber}</TableCell>
      <TableCell>
        <p className="font-black text-slate-900 leading-none">
          Apt {delivery.apartment.number}
          {delivery.apartment.block && ` • ${delivery.apartment.block}`}
        </p>
        {delivery.apartment.residentName && (
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
            {delivery.apartment.residentName}
          </p>
        )}
      </TableCell>
      <TableCell>
        <span className="text-xs font-bold text-slate-600 px-3 py-1 bg-slate-100 rounded-full">
          {getSizeTypeLabel(delivery.sizeType)}
        </span>
      </TableCell>
      <TableCell>
        <p className="font-bold text-slate-900 text-xs">
          {formatDateBR(delivery.arrivalDate)}
        </p>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          {delivery.arrivalTime}
        </p>
      </TableCell>
      <TableCell>
        <StatusBadge status={delivery.status} />
      </TableCell>
      <TableCell className="text-right pr-8">
        <div className="flex items-center justify-end gap-2">
          {delivery.status !== 'PICKED_UP' && delivery.apartment.residentEmail && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSendNotification(delivery.id)}
              disabled={sendingEmail === delivery.id}
              className={cn(
                "h-10 w-10 p-0 rounded-xl transition-all tap-feedback",
                emailSuccess === delivery.id ? "bg-emerald-50 text-emerald-600" : "hover:bg-blue-50 hover:text-blue-600 text-slate-400"
              )}
            >
              {sendingEmail === delivery.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : emailSuccess === delivery.id ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <Mail className="h-4 w-4" />
              )}
            </Button>
          )}
          <Link href={`/admin/deliveries/${delivery.id}`}>
            <Button variant="ghost" size="sm" className="h-10 px-4 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-slate-100 tap-feedback">
              Detalhes
            </Button>
          </Link>
        </div>
      </TableCell>
    </TableRow>
  );
};

/**
 * Custom comparison function for React.memo to prevent unnecessary re-renders
 * Only re-render if critical data changes (status, email state, or identity change)
 */
function areEqual(prevProps: DeliveryListItemProps, nextProps: DeliveryListItemProps) {
  return (
    prevProps.delivery.id === nextProps.delivery.id &&
    prevProps.delivery.status === nextProps.delivery.status &&
    prevProps.delivery.trackingNumber === nextProps.delivery.trackingNumber &&
    prevProps.sendingEmail === nextProps.sendingEmail &&
    prevProps.emailSuccess === nextProps.emailSuccess &&
    prevProps.isMobile === nextProps.isMobile &&
    // Only compare handler identity, not invocation
    prevProps.onSendNotification === nextProps.onSendNotification
  );
}

export const DeliveryListItem = memo(DeliveryListItemComponent, areEqual);
