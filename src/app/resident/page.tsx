'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { QRScanner } from '@/components/resident/QRScanner';
import { ScanLine } from 'lucide-react';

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

  const [showScanner, setShowScanner] = useState(false);
  const [processingScan, setProcessingScan] = useState(false);
  // Import QRScanner dynamically to avoid SSR issues if necessary, but standard import works if client-side
  // We need to import it at the top, I will add the import in a separate tool call if needed or assume user adds it.
  // Actually, I can use replace_file_content to add import + logic.
  // I will assume I can update the whole file or chunks.

  // Let's add the import first in a previous step? No, I'll do chunks.

  const handleScanSuccess = async (decodedText: string) => {
    setShowScanner(false);
    setProcessingScan(true);

    // The decodedText is the qrCodeUnique string.
    // We need to find the delivery with this QR code and mark it as PICKED_UP.
    // But verify_admin.ts says we need to call API.
    // We don't have an endpoint to search by QR code directly? 
    // Wait, the resident deliveries API returns ALL deliveries.
    // We can filter locally? 
    // OR we can create an endpoint to scan.

    // Better: GET /api/admin/deliveries?search=QRCODE?
    // But resident API?
    // Let's create a specific action or use the ID if we can find it.

    // Strategy: 
    // 1. Find delivery in local list (if it exists).
    // 2. Call PUT /api/admin/deliveries/[id] ? No, resident doesn't have access to ADMIN api.
    // 3. We need a RESIDENT api to update status.
    // The user said: "validar a entregar no painel do condominio, atualizando o status para ENTREGUE".
    // "morador ... tem a função de leitor ... para validar o código ... e validar a entregar"
    // Usually this means marking as PICKED_UP (Retirado).

    // I need a NEW API endpoint: `POST /api/resident/scan` or `PUT /api/resident/deliveries/[id]`.
    // Since I implemented the Admin one (`PUT /api/admin/deliveries/[id]`), I should check if Resident has one.
    // The current Resident API seems to be only GET.

    // I will IMPLEMENT `PUT` in `src/app/api/resident/deliveries/[id]/route.ts` (if it exists) or `route.ts`.
    // Or simpler: `POST /api/resident/scan` which takes `{ qrCode }`.

    try {
      const response = await fetch('/api/resident/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrCode: decodedText })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao processar QR Code');
      }

      alert('Entrega validada com sucesso!');
      fetchDeliveries(); // Refresh list
    } catch (err: any) {
      alert(err.message);
    } finally {
      setProcessingScan(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      {/* Scanner Modal */}
      {showScanner && (
        <QRScanner
          onScanSuccess={handleScanSuccess}
          onClose={() => setShowScanner(false)}
        />
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Portal do Morador</h1>
            <p className="text-gray-600 mt-1">Minhas Entregas</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowScanner(true)} className="gap-2 bg-blue-600 hover:bg-blue-700">
              <ScanLine className="h-4 w-4" />
              Escanear Entrega
            </Button>
            <Button onClick={handleLogout} variant="outline">
              Sair
            </Button>
          </div>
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
