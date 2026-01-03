'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { QRScanner } from '@/components/resident/QRScanner';
import { extractQRCode } from '@/lib/qrcode';
import { ScanLine, Package, LogOut, Home, RefreshCw, CheckCircle } from 'lucide-react';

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

type SessionData = {
  apartmentId: string;
  apartmentNumber: string;
  apartmentBlock: string | null;
  residentName: string | null;
  condominiumName: string;
};

const sizeLabels: Record<string, string> = {
  SMALL: 'Pequeno',
  MEDIUM: 'Médio',
  LARGE: 'Grande',
  EXTRA_LARGE: 'Extra Grande',
};

export default function ResidentDashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [processingScan, setProcessingScan] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const response = await fetch('/api/resident/auth/session');
      const result = await response.json();

      if (!result.authenticated) {
        router.push('/resident/login');
        return;
      }

      setSession(result.data);
      fetchDeliveries();
    } catch (err) {
      router.push('/resident/login');
    }
  };

  const fetchDeliveries = async () => {
    try {
      const response = await fetch('/api/resident/deliveries');

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/resident/login');
          return;
        }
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
    try {
      await fetch('/api/resident/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
    router.push('/resident/login');
  };

  const handleScanSuccess = async (decodedText: string) => {
    setShowScanner(false);
    setProcessingScan(true);
    setError(null);
    setSuccessMessage(null);

    try {
      // Extract the actual code from the scanned text (handles JSON format)
      const qrCode = extractQRCode(decodedText);

      if (!qrCode) {
        throw new Error('Código QR inválido');
      }

      const response = await fetch('/api/resident/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrCode })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao processar QR Code');
      }

      setSuccessMessage('Entrega validada com sucesso! Retire seu pacote na portaria.');
      fetchDeliveries();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setProcessingScan(false);
    }
  };

  const pendingDeliveries = deliveries.filter(d => d.status === 'PENDING' || d.status === 'DELIVERED');
  const completedDeliveries = deliveries.filter(d => d.status === 'PICKED_UP');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="h-8 w-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando suas entregas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Scanner Modal */}
      {showScanner && (
        <QRScanner
          onScanSuccess={handleScanSuccess}
          onClose={() => setShowScanner(false)}
        />
      )}

      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Home className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="font-bold text-gray-900">
                  {session?.residentName || 'Morador'}
                </h1>
                <p className="text-sm text-gray-500">
                  {session?.apartmentBlock ? `Bloco ${session.apartmentBlock} - ` : ''}
                  Apto {session?.apartmentNumber}
                  {session?.condominiumName && ` • ${session.condominiumName}`}
                </p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="ghost" size="sm" className="gap-2">
              <LogOut className="h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Success Message */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg flex items-center gap-3 animate-slide-down">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <span>{successMessage}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSuccessMessage(null)}
              className="ml-auto"
            >
              ✕
            </Button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-3">
            <span>⚠️</span>
            <span>{error}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setError(null)}
              className="ml-auto"
            >
              ✕
            </Button>
          </div>
        )}

        {/* Scan Button - Prominent */}
        <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  Retirar Encomenda
                </h2>
                <p className="text-gray-600 text-sm">
                  Escaneie o QR Code do pacote para confirmar a retirada
                </p>
              </div>
              <Button
                onClick={() => setShowScanner(true)}
                size="lg"
                className="gap-2 w-full sm:w-auto h-12 text-base"
                disabled={processingScan}
              >
                {processingScan ? (
                  <>
                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <ScanLine className="h-5 w-5" />
                    Escanear QR Code
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Pending Deliveries */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold text-gray-900">
                Para Retirar ({pendingDeliveries.length})
              </h2>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchDeliveries}
              className="gap-1"
            >
              <RefreshCw className="h-4 w-4" />
              Atualizar
            </Button>
          </div>

          {pendingDeliveries.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  Nenhuma entrega pendente
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Você receberá um email quando uma nova entrega chegar
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {pendingDeliveries.map((delivery) => (
                <Card key={delivery.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-gray-900">
                            {delivery.trackingNumber}
                          </span>
                          <StatusBadge status={delivery.status} />
                        </div>
                        <p className="text-sm text-gray-500">
                          Chegou em {new Date(delivery.arrivalDate).toLocaleDateString('pt-BR')} às {delivery.arrivalTime}
                        </p>
                        <div className="flex gap-4 mt-2 text-xs text-gray-500">
                          <span>Tamanho: {sizeLabels[delivery.sizeType] || delivery.sizeType}</span>
                          {delivery.notes && <span>• {delivery.notes}</span>}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Completed Deliveries */}
        {completedDeliveries.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Já Retiradas ({completedDeliveries.length})
              </h2>
            </div>

            <div className="space-y-3">
              {completedDeliveries.slice(0, 5).map((delivery) => (
                <Card key={delivery.id} className="bg-gray-50/50">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-700">
                            {delivery.trackingNumber}
                          </span>
                          <StatusBadge status={delivery.status} />
                        </div>
                        <p className="text-sm text-gray-500">
                          Retirado em {delivery.deliveryDate ? new Date(delivery.deliveryDate).toLocaleDateString('pt-BR') : '-'} às {delivery.deliveryTime || '-'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-xs text-gray-400">
        © 2026 Chegou Entrega. Todos os direitos reservados.
      </footer>
    </div>
  );
}
