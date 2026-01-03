"use client";

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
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
  const [isPolling, setIsPolling] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchDeliveries = useCallback(async () => {
    try {
      const response = await fetch('/admin/api/deliveries');
      const result = await response.json();

      if (result.success && result.data) {
        setDeliveries(result.data);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error('Error polling deliveries:', error);
    }
  }, []);

  useEffect(() => {
    if (!isPolling) return;
    const intervalId = setInterval(fetchDeliveries, 10000);
    return () => clearInterval(intervalId);
  }, [isPolling, fetchDeliveries]);

  const handleManualRefresh = async () => {
    setIsUpdating(true);
    await fetchDeliveries();
    setIsUpdating(false);
  };

  const handleSendNotification = async (deliveryId: string) => {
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
  };

  const filteredDeliveries = deliveries.filter((delivery) => {
    const matchesSearch =
      delivery.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      delivery.apartment.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      delivery.apartment.residentName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || delivery.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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
          <div className="hidden md:block rounded-[2rem] border border-slate-100 overflow-hidden">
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
                  <TableRow key={delivery.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors">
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
                            onClick={() => handleSendNotification(delivery.id)}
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
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {filteredDeliveries.map((delivery) => (
              <div key={delivery.id} className="p-6 bg-white border border-slate-100 rounded-[2rem] shadow-soft space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">RASTREIO</p>
                    <p className="font-black text-slate-900 text-lg">{delivery.trackingNumber}</p>
                  </div>
                  <StatusBadge status={delivery.status} />
                </div>

                <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-50">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">APARTAMENTO</p>
                    <p className="font-bold text-slate-900">{formatApartment(delivery.apartment.number, delivery.apartment.block)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">TAMANHO</p>
                    <p className="font-bold text-slate-900">{getSizeTypeLabel(delivery.sizeType)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex gap-2">
                    {delivery.status !== 'PICKED_UP' && delivery.apartment.residentEmail && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSendNotification(delivery.id)}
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
            ))}
          </div>
        </>
      )}

      {/* Summary Footer */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 rounded-2xl">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {filteredDeliveries.length} de {deliveries.length} Volumes
        </p>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">
          CondomTrack v2.0
        </p>
      </div>
    </div>
  );
}
