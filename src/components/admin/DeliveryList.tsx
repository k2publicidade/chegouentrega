"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { usePolling } from '@/hooks/usePolling';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateBR, formatApartment, getSizeTypeLabel } from '@/lib/utils';
import { Mail, CheckCircle, Loader2, RefreshCw, Package, Search, Filter, ChevronRight, Clock } from 'lucide-react';
import type { Delivery, Apartment, DeliveryStatus } from '@prisma/client';
import { cn } from '@/lib/utils';
import { DeliveryListItem } from './DeliveryListItem';

interface DeliveryWithApartment extends Delivery {
  apartment: Apartment;
}

interface DeliveryListProps {
  deliveries: DeliveryWithApartment[];
}

export function DeliveryList({ deliveries: initialDeliveries }: DeliveryListProps) {
  const [deliveries, setDeliveries] = useState(initialDeliveries);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<DeliveryStatus | 'ALL'>('ALL');
  const [sendingEmail, setSendingEmail] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchDeliveries = useCallback(async () => {
    try {
      const response = await fetch('/admin/api/deliveries');
      const result = await response.json();

      if (result.success && result.data) {
        setDeliveries(result.data);
      }
    } catch (error) {
      console.error('Error polling deliveries:', error);
    }
  }, []);

  // Use optimized polling hook with tab visibility detection and exponential backoff
  const { isPolling, setIsPolling, lastUpdated } = usePolling(
    fetchDeliveries,
    10000,
    { pauseWhenHidden: true, retryOnError: true }
  );

  const handleManualRefresh = async () => {
    setIsUpdating(true);
    await fetchDeliveries();
    setIsUpdating(false);
  };

  // Memoize notification handler to prevent breaking child memoization
  const handleSendNotification = useCallback(async (deliveryId: string) => {
    setSendingEmail(deliveryId);
    setEmailError(null);
    setEmailSuccess(null);

    try {
      const response = await fetch(`/admin/api/deliveries/${deliveryId}/notify`, {
        method: 'POST',
      });
      const result = await response.json();
      if (!result.success) {
        setEmailError(result.error || 'Erro ao enviar email');
        return;
      }
      setEmailSuccess(deliveryId);
      setTimeout(() => setEmailSuccess(null), 3000);
    } catch (error) {
      setEmailError('Erro ao enviar notificação');
    } finally {
      setSendingEmail(null);
    }
  }, []);

  // Memoize filtered list to prevent recalculation on every render
  const filteredDeliveries = useMemo(() => {
    const searchLower = searchTerm.toLowerCase();
    return deliveries.filter((delivery) => {
      const matchesSearch =
        delivery.trackingNumber.toLowerCase().includes(searchLower) ||
        delivery.apartment.number.toLowerCase().includes(searchLower) ||
        delivery.apartment.residentName?.toLowerCase().includes(searchLower);
      const matchesStatus = statusFilter === 'ALL' || delivery.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [deliveries, searchTerm, statusFilter]);

  return (
    <div className="space-y-8">
      {/* Email Status Alert */}
      {emailError && (
        <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-xs font-bold uppercase tracking-widest flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>⚠️</span>
            {emailError}
          </div>
          <button onClick={() => setEmailError(null)}>✕</button>
        </div>
      )}

      {/* Filters Area */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Buscar por código, apartamento ou morador..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-11 h-12 bg-slate-50 border-slate-100 rounded-2xl focus:ring-blue-600 focus:border-blue-600 transition-all font-bold text-sm"
          />
        </div>

        <div className="flex gap-2 w-full lg:w-auto">
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as DeliveryStatus | 'ALL')}
          >
            <SelectTrigger className="flex-1 lg:w-48 h-12 bg-slate-50 border-slate-100 rounded-2xl font-bold text-xs uppercase tracking-widest">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-slate-100 shadow-premium">
              <SelectItem value="ALL">Todos os status</SelectItem>
              <SelectItem value="PENDING">Pendente</SelectItem>
              <SelectItem value="DELIVERED">Entregue</SelectItem>
              <SelectItem value="PICKED_UP">Retirado</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="icon"
            className="h-12 w-12 bg-white border-slate-100 rounded-2xl tap-feedback"
            onClick={handleManualRefresh}
            disabled={isUpdating}
          >
            <RefreshCw className={cn("h-4 w-4 text-slate-400", isUpdating && "animate-spin")} />
          </Button>
        </div>

        <div className="hidden lg:flex items-center gap-2 ml-auto">
          <div className={cn(
            "h-2 w-2 rounded-full",
            isPolling ? "bg-green-500 animate-pulse" : "bg-slate-300"
          )} />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            {isPolling ? 'Live' : 'Pausado'}
          </span>
        </div>
      </div>

      {/* Mobile-Friendly List / Desktop Table */}
      {filteredDeliveries.length === 0 ? (
        <div className="text-center py-20 bg-slate-50/50 rounded-[2.5rem] border border-dashed border-slate-200">
          <Package className="h-16 w-16 mx-auto text-slate-200 mb-4" />
          <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Nenhum resultado encontrado</p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden xl:block rounded-[2rem] border border-slate-100 overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="hover:bg-transparent border-slate-100">
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6 px-8">Código</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Apartamento</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Tamanho</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Chegada</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400">Status</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 text-right pr-8">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDeliveries.map((delivery) => (
                  <DeliveryListItem
                    key={delivery.id}
                    delivery={delivery}
                    sendingEmail={sendingEmail}
                    emailSuccess={emailSuccess}
                    onSendNotification={handleSendNotification}
                    isMobile={false}
                  />
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:hidden">
            {filteredDeliveries.map((delivery) => (
              <DeliveryListItem
                key={delivery.id}
                delivery={delivery}
                sendingEmail={sendingEmail}
                emailSuccess={emailSuccess}
                onSendNotification={handleSendNotification}
                isMobile={true}
              />
            ))}
          </div>
        </>
      )}

      {/* Summary Footer */}
      <div className="flex flex-wrap gap-2 items-center justify-between px-4 py-4 bg-slate-50/50 rounded-2xl">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {filteredDeliveries.length} de {deliveries.length} Volumes
        </p>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">
          Chegou Entrega
        </p>
      </div>
    </div>
  );
}
