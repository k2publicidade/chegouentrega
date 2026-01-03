'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { QRScanner } from '@/components/resident/QRScanner';
import { DeliveryCard } from '@/components/resident/DeliveryCard';
import { extractQRCode } from '@/lib/qrcode';
import {
    ScanLine, Package, LogOut, Home, RefreshCw, CheckCircle,
    ClipboardPaste, Loader2, X, Clock, MapPin, Truck
} from 'lucide-react';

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
    qrCodeUnique: string;
};

type SessionData = {
    apartmentId: string;
    apartmentNumber: string;
    apartmentBlock: string | null;
    residentName: string | null;
    condominiumName: string;
};

type DeliveryPreview = {
    id: string;
    trackingNumber: string;
    notes: string | null;
    sizeType: string;
    status: string;
    arrivalDate: string | null;
    arrivalTime: string | null;
    apartment: {
        number: string;
        block: string | null;
    };
    qrCodeUnique: string;
};

const sizeLabels: Record<string, string> = {
    SMALL: 'Pequeno',
    MEDIUM: 'Medio',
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

    // Validation input state
    const [validationCode, setValidationCode] = useState('');
    const [isValidating, setIsValidating] = useState(false);

    // Confirmation modal state
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [deliveryPreview, setDeliveryPreview] = useState<DeliveryPreview | null>(null);
    const [isConfirming, setIsConfirming] = useState(false);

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

    // Preview delivery before confirming
    const previewDelivery = async (code: string) => {
        setIsValidating(true);
        setError(null);

        try {
            const qrCode = extractQRCode(code);

            if (!qrCode) {
                throw new Error('Codigo invalido');
            }

            const response = await fetch('/api/resident/scan/preview', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ qrCode })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erro ao validar codigo');
            }

            // Show confirmation modal
            setDeliveryPreview(data.data);
            setShowConfirmation(true);
            setValidationCode('');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsValidating(false);
        }
    };

    // Confirm pickup
    const confirmPickup = async () => {
        if (!deliveryPreview) return;

        setIsConfirming(true);
        try {
            const response = await fetch('/api/resident/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ qrCode: deliveryPreview.qrCodeUnique })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erro ao confirmar retirada');
            }

            setShowConfirmation(false);
            setDeliveryPreview(null);
            setSuccessMessage(`Entrega ${data.data?.trackingNumber || ''} validada com sucesso! Retire seu pacote na portaria.`);

            // Vibrate on success
            if (navigator.vibrate) {
                navigator.vibrate([100, 50, 100, 50, 100]);
            }

            fetchDeliveries();
        } catch (err: any) {
            setError(err.message);
            setShowConfirmation(false);
            setDeliveryPreview(null);
        } finally {
            setIsConfirming(false);
        }
    };

    const handleValidationSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const code = validationCode.trim();
        if (code) {
            previewDelivery(code);
        }
    };

    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            if (text) {
                setValidationCode(text.trim());
            }
        } catch (err) {
            // Clipboard access denied - user must paste manually
        }
    };

    const handleScanSuccess = async (decodedText: string) => {
        setShowScanner(false);
        previewDelivery(decodedText);
    };

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '-';
        try {
            return new Date(dateStr).toLocaleDateString('pt-BR');
        } catch {
            return dateStr;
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

            {/* Confirmation Modal */}
            {showConfirmation && deliveryPreview && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                    <Card className="w-full max-w-md bg-white max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-4 border-b">
                            <h2 className="text-lg font-bold">Confirmar Retirada</h2>
                            <Button variant="ghost" size="icon" onClick={() => setShowConfirmation(false)} disabled={isConfirming}>
                                <X className="h-5 w-5" />
                            </Button>
                        </div>
                        <CardContent className="p-4 space-y-4">
                            {/* Delivery Info */}
                            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                                <div className="flex items-start gap-3">
                                    <Truck className="h-5 w-5 text-primary mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">Rastreio</p>
                                        <p className="text-sm text-muted-foreground font-mono">
                                            {deliveryPreview.trackingNumber}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Package className="h-5 w-5 text-primary mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">Tamanho</p>
                                        <p className="text-sm text-muted-foreground">
                                            {sizeLabels[deliveryPreview.sizeType] || deliveryPreview.sizeType}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Clock className="h-5 w-5 text-primary mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">Chegou em</p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(deliveryPreview.arrivalDate)}
                                            {deliveryPreview.arrivalTime && ` as ${deliveryPreview.arrivalTime}`}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <MapPin className="h-5 w-5 text-primary mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">Destino</p>
                                        <p className="text-sm text-muted-foreground">
                                            Apto {deliveryPreview.apartment.number}
                                            {deliveryPreview.apartment.block && ` - Bloco ${deliveryPreview.apartment.block}`}
                                        </p>
                                    </div>
                                </div>

                                {deliveryPreview.notes && (
                                    <div className="text-sm text-gray-500 italic pt-2 border-t">
                                        Obs: {deliveryPreview.notes}
                                    </div>
                                )}
                            </div>

                            {/* Warning */}
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                                <strong>Atencao:</strong> Ao confirmar, a entrega sera marcada como retirada.
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    onClick={() => setShowConfirmation(false)}
                                    disabled={isConfirming}
                                    className="flex-1"
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    onClick={confirmPickup}
                                    disabled={isConfirming}
                                    className="flex-1 gap-2"
                                >
                                    {isConfirming ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Confirmando...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="h-4 w-4" />
                                            Confirmar
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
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
                                    {session?.condominiumName && ` - ${session.condominiumName}`}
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
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-3">
                        <span>Erro:</span>
                        <span>{error}</span>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setError(null)}
                            className="ml-auto"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                )}

                {/* Validation Input - Prominent */}
                <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
                    <CardContent className="p-4">
                        <form onSubmit={handleValidationSubmit} className="space-y-3">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900 mb-1">
                                    Validar Retirada
                                </h2>
                                <p className="text-sm text-gray-600">
                                    Cole o codigo da encomenda para confirmar a retirada
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <div className="flex-1 flex gap-2">
                                    <Input
                                        value={validationCode}
                                        onChange={(e) => setValidationCode(e.target.value)}
                                        placeholder="Cole o codigo aqui (CT-...)"
                                        className="font-mono text-sm flex-1"
                                        disabled={isValidating}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={handlePaste}
                                        disabled={isValidating}
                                        title="Colar"
                                    >
                                        <ClipboardPaste className="h-4 w-4" />
                                    </Button>
                                </div>
                                <Button
                                    type="submit"
                                    disabled={!validationCode.trim() || isValidating}
                                    className="gap-2"
                                >
                                    {isValidating ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <CheckCircle className="h-4 w-4" />
                                    )}
                                    Validar
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Pending Deliveries with QR Codes */}
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Package className="h-5 w-5 text-primary" />
                            <h2 className="text-lg font-semibold text-gray-900">
                                Suas Encomendas ({pendingDeliveries.length})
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
                                    Voce recebera um email quando uma nova entrega chegar
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {pendingDeliveries.slice(0, 3).map((delivery) => (
                                <DeliveryCard key={delivery.id} delivery={delivery} />
                            ))}
                            {pendingDeliveries.length > 3 && (
                                <p className="text-center text-sm text-gray-500">
                                    + {pendingDeliveries.length - 3} encomenda(s) adicional(is)
                                </p>
                            )}
                        </div>
                    )}
                </section>

                {/* Scan Button - Secondary */}
                <Card className="bg-gray-50 border-dashed">
                    <CardContent className="p-4">
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                            <div className="flex-1 text-center sm:text-left">
                                <p className="text-sm text-gray-600">
                                    Prefere usar a camera? Escaneie o QR Code diretamente
                                </p>
                            </div>
                            <Button
                                onClick={() => setShowScanner(true)}
                                variant="outline"
                                className="gap-2 w-full sm:w-auto"
                                disabled={processingScan}
                            >
                                <ScanLine className="h-4 w-4" />
                                Escanear QR Code
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Completed Deliveries */}
                {completedDeliveries.length > 0 && (
                    <section>
                        <div className="flex items-center gap-2 mb-4">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                            <h2 className="text-lg font-semibold text-gray-900">
                                Ja Retiradas ({completedDeliveries.length})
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
                                                    Retirado em {delivery.deliveryDate ? new Date(delivery.deliveryDate).toLocaleDateString('pt-BR') : '-'} as {delivery.deliveryTime || '-'}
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
                2026 Chegou Entrega. Todos os direitos reservados.
            </footer>
        </div>
    );
}
