'use client';

import { useState } from 'react';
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
import { Mail, CheckCircle, Loader2 } from 'lucide-react';
import type { Delivery, Apartment, DeliveryStatus } from '@prisma/client';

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

  // Filter deliveries
  const filteredDeliveries = deliveries.filter((delivery) => {
    const matchesSearch =
      delivery.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      delivery.apartment.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      delivery.apartment.residentName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || delivery.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Email Error Message */}
      {emailError && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm flex items-center gap-2">
          <span>⚠️</span>
          {emailError}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEmailError(null)}
            className="ml-auto h-6 px-2"
          >
            ✕
          </Button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Input
          placeholder="Buscar por código de rastreio ou apartamento..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="sm:max-w-xs"
        />
        <Select
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as DeliveryStatus | 'ALL')}
        >
          <SelectTrigger className="sm:w-48">
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos os status</SelectItem>
            <SelectItem value="PENDING">Pendente</SelectItem>
            <SelectItem value="DELIVERED">Entregue</SelectItem>
            <SelectItem value="PICKED_UP">Retirado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {filteredDeliveries.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {searchTerm || statusFilter !== 'ALL'
            ? 'Nenhuma entrega encontrada com os filtros aplicados.'
            : 'Nenhuma entrega registrada ainda.'}
        </div>
      ) : (
        <div className="rounded-md border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código Rastreio</TableHead>
                <TableHead>Apartamento</TableHead>
                <TableHead>Tamanho</TableHead>
                <TableHead>Data Chegada</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDeliveries.map((delivery) => (
                <TableRow key={delivery.id}>
                  <TableCell className="font-medium">
                    {delivery.trackingNumber}
                  </TableCell>
                  <TableCell>
                    {formatApartment(delivery.apartment.number, delivery.apartment.block)}
                    {delivery.apartment.residentName && (
                      <div className="text-xs text-muted-foreground">
                        {delivery.apartment.residentName}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {getSizeTypeLabel(delivery.sizeType)}
                  </TableCell>
                  <TableCell>
                    {formatDateBR(delivery.arrivalDate)}
                    <div className="text-xs text-muted-foreground">
                      {delivery.arrivalTime}
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={delivery.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {/* Email Notification Button */}
                      {delivery.status !== 'PICKED_UP' && delivery.apartment.residentEmail && (
                        <Button
                          variant={emailSuccess === delivery.id ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleSendNotification(delivery.id)}
                          disabled={sendingEmail === delivery.id}
                          className={`gap-1 ${emailSuccess === delivery.id ? 'bg-green-600 hover:bg-green-600' : ''}`}
                          title="Enviar lembrete por email"
                        >
                          {sendingEmail === delivery.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : emailSuccess === delivery.id ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : (
                            <Mail className="h-4 w-4" />
                          )}
                          {emailSuccess === delivery.id ? 'Enviado!' : ''}
                        </Button>
                      )}
                      <Link href={`/admin/deliveries/${delivery.id}`}>
                        <Button variant="outline" size="sm">
                          Ver Detalhes
                        </Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Summary */}
      <div className="text-sm text-muted-foreground">
        Mostrando {filteredDeliveries.length} de {deliveries.length} entregas
      </div>
    </div>
  );
}
