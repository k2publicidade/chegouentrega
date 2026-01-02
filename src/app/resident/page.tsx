'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';

type Delivery = {
  id: string;
  trackingNumber: string;
  status: 'PENDING' | 'DELIVERED' | 'PICKED_UP';
  sizeType: string;
  arrivalDate: string;
  arrivalTime: string;
  deliveryDate: string | null;
  deliveryTime: string | null;
  notes: string | null;
};

export default function ResidentDashboardPage() {
  const router = useRouter();
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const fetchDeliveries = async () => {
    try {
      const response = await fetch('/api/resident/deliveries');

      if (!response.ok) {
        throw new Error('Erro ao buscar entregas');
      }

      const data = await response.json();
      setDeliveries(data.deliveries || []);
    } catch (err) {
      setError('Erro ao carregar entregas');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/resident/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Portal do Morador</h1>
            <p className="text-gray-600 mt-1">Minhas Entregas</p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            Sair
          </Button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md mb-6">
            {error}
          </div>
        )}

        {/* Deliveries List */}
        <div className="grid gap-4">
          {deliveries.length === 0 ? (
            <Card>
              <CardContent className="p-6">
                <p className="text-center text-gray-500">
                  Nenhuma entrega encontrada
                </p>
              </CardContent>
            </Card>
          ) : (
            deliveries.map((delivery) => (
              <Card key={delivery.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">
                        Código de Rastreio: {delivery.trackingNumber}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        Chegou em: {new Date(delivery.arrivalDate).toLocaleDateString('pt-BR')} às {delivery.arrivalTime}
                      </CardDescription>
                    </div>
                    <StatusBadge status={delivery.status} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-semibold text-gray-700">Tamanho:</span>
                      <p className="text-gray-600">{delivery.sizeType}</p>
                    </div>
                    {delivery.deliveryDate && (
                      <div>
                        <span className="font-semibold text-gray-700">Retirado em:</span>
                        <p className="text-gray-600">
                          {new Date(delivery.deliveryDate).toLocaleDateString('pt-BR')} às {delivery.deliveryTime}
                        </p>
                      </div>
                    )}
                  </div>
                  {delivery.notes && (
                    <div className="mt-3 pt-3 border-t">
                      <span className="font-semibold text-gray-700 text-sm">Observações:</span>
                      <p className="text-gray-600 text-sm mt-1">{delivery.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
