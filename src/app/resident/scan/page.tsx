'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { QRScanner } from '@/components/resident/QRScanner';
import { extractQRCode } from '@/lib/qrcode';
import {
    Package, LogOut, Loader2, ScanLine, Keyboard, CheckCircle, AlertCircle,
    X, MapPin, Clock, Truck, Building, Copy
} from 'lucide-react';
import Link from 'next/link';

interface DeliveryPreview {
    id: string;
    trackingNumber: string;
    notes: string | null;
    sizeType: 'SMALL' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE';
    status: string;
    arrivalDate: string | null;
    arrivalTime: string | null;
    apartment: {
        number: string;
        block: string | null;
    };
    qrCodeUnique: string;
}

const sizeTypeLabels: Record<string, string> = {
    SMALL: 'Pequeno',
    MEDIUM: 'Medio',
    LARGE: 'Grande',
    EXTRA_LARGE: 'Extra Grande',
};

export default function ResidentScanPage() {
    const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [residentData, setResidentData] = useState<any>(null);
    const [showScanner, setShowScanner] = useState(false);
    const [manualCode, setManualCode] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isConfirming, setIsConfirming] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Confirmation dialog state
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [deliveryPreview, setDeliveryPreview] = useState<DeliveryPreview | null>(null);

    useEffect(() => {
        // Fetch resident data from session
        fetch('/api/resident/auth/session')
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setResidentData(data.data);
                } else {
                    router.push('/resident/login');
                }
            })
            .catch(() => router.push('/resident/login'));
    }, [router]);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            await fetch('/api/resident/auth/logout', { method: 'POST' });
            router.push('/resident/login');
        } catch (error) {
            console.error('Logout failed:', error);
            setIsLoggingOut(false);
        }
    };

    // Step 1: Preview the delivery (without confirming pickup)
    const previewQRCode = async (scannedText: string) => {
        setIsProcessing(true);
        setSuccessMessage(null);
        setErrorMessage(null);
        setShowScanner(false);

        try {
            const qrCode = extractQRCode(scannedText);

            if (!qrCode) {
                throw new Error('Codigo QR invalido');
            }

            // Call preview API to get delivery info
            const response = await fetch('/api/resident/scan/preview', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ qrCode }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erro ao validar QR Code');
            }

            // Show confirmation dialog with delivery data
            setDeliveryPreview(data.data);
            setShowConfirmation(true);
            setManualCode('');
        } catch (error: any) {
            setErrorMessage(error.message || 'Erro ao processar QR Code');
        } finally {
            setIsProcessing(false);
        }
    };

    // Step 2: Confirm pickup
    const confirmPickup = async () => {
        if (!deliveryPreview) return;

        setIsConfirming(true);
        try {
            const response = await fetch('/api/resident/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ qrCode: deliveryPreview.qrCodeUnique }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erro ao confirmar retirada');
            }

            // Success!
            setShowConfirmation(false);
            setDeliveryPreview(null);
            setSuccessMessage(
                `Entrega ${data.data?.trackingNumber || ''} validada com sucesso! Retire seu pacote na portaria.`
            );

            // Vibrate on success
            if (navigator.vibrate) {
                navigator.vibrate([100, 50, 100, 50, 100]);
            }
        } catch (error: any) {
            setErrorMessage(error.message || 'Erro ao confirmar retirada');
            setShowConfirmation(false);
            setDeliveryPreview(null);
        } finally {
            setIsConfirming(false);
        }
    };

    const cancelConfirmation = () => {
        setShowConfirmation(false);
        setDeliveryPreview(null);
    };

    const handleScanSuccess = (decodedText: string) => {
        previewQRCode(decodedText);
    };

    const handleManualSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const code = manualCode.trim();
        if (code) {
            previewQRCode(code);
        }
    };

    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            if (text) {
                setManualCode(text.trim());
            }
        } catch (err) {
            // Fallback: just focus the input
        }
    };

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '-';
        try {
            return new Date(dateStr).toLocaleDateString('pt-BR');
        } catch {
            return dateStr;
        }
    };

    if (!residentData) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* QR Scanner Modal */}
            {showScanner && (
                <QRScanner
                    onScanSuccess={handleScanSuccess}
                    onClose={() => setShowScanner(false)}
                />
            )}

            {/* Confirmation Dialog */}
            {showConfirmation && deliveryPreview && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                    <Card className="w-full max-w-md bg-white max-h-[90vh] overflow-y-auto">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-lg font-bold">Confirmar Retirada</CardTitle>
                            <Button variant="ghost" size="icon" onClick={cancelConfirmation} disabled={isConfirming}>
                                <X className="h-5 w-5" />
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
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
                                            {sizeTypeLabels[deliveryPreview.sizeType] || deliveryPreview.sizeType}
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
                                    <div className="flex items-start gap-3">
                                        <Building className="h-5 w-5 text-primary mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-sm font-medium">Observacoes</p>
                                            <p className="text-sm text-muted-foreground">
                                                {deliveryPreview.notes}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Warning */}
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                                <strong>Atencao:</strong> Ao confirmar, a entrega sera marcada como retirada.
                                Esta acao nao pode ser desfeita.
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    onClick={cancelConfirmation}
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
                                            Confirmar Retirada
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Header */}
            <header className="bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <Package className="h-6 w-6 text-primary" />
                    <span className="font-bold text-lg">Chegou Entrega</span>
                </div>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                >
                    <LogOut className="h-5 w-5 text-gray-500" />
                </Button>
            </header>

            <main className="flex-1 p-4 flex flex-col max-w-md mx-auto w-full gap-4">
                {/* Welcome Card */}
                <Card className="border-none shadow-sm bg-primary/5">
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {residentData.apartmentNumber}
                        </div>
                        <div>
                            <p className="font-medium text-sm">Ola, {residentData.residentName}</p>
                            <p className="text-xs text-muted-foreground">
                                Apto {residentData.apartmentNumber} {residentData.apartmentBlock ? `- Bloco ${residentData.apartmentBlock}` : ''}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Success Message */}
                {successMessage && (
                    <Card className="border-green-200 bg-green-50">
                        <CardContent className="p-4 flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-green-800 text-sm">{successMessage}</p>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSuccessMessage(null)}
                                className="h-6 w-6 p-0"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {/* Error Message */}
                {errorMessage && (
                    <Card className="border-red-200 bg-red-50">
                        <CardContent className="p-4 flex items-start gap-3">
                            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-red-800 text-sm">{errorMessage}</p>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setErrorMessage(null)}
                                className="h-6 w-6 p-0"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {/* Scan Section */}
                <Card className="flex-1 border-none shadow-md overflow-hidden flex flex-col">
                    <CardHeader className="pb-2 text-center">
                        <CardTitle>Validar Entrega</CardTitle>
                        <CardDescription>
                            Escaneie o QR Code ou digite o codigo para confirmar retirada
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col gap-4 p-4">
                        {/* Scan Button */}
                        <Button
                            onClick={() => setShowScanner(true)}
                            size="lg"
                            className="w-full gap-2 h-14 text-base"
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    Processando...
                                </>
                            ) : (
                                <>
                                    <ScanLine className="h-5 w-5" />
                                    Escanear QR Code
                                </>
                            )}
                        </Button>

                        <div className="flex items-center gap-3">
                            <div className="flex-1 h-px bg-gray-200" />
                            <span className="text-xs text-muted-foreground">ou</span>
                            <div className="flex-1 h-px bg-gray-200" />
                        </div>

                        {/* Manual Input */}
                        <form onSubmit={handleManualSubmit} className="space-y-3">
                            <div>
                                <label className="text-sm font-medium mb-1 block flex items-center gap-1">
                                    <Keyboard className="h-4 w-4" />
                                    Digite o codigo manualmente
                                </label>
                                <div className="flex gap-2">
                                    <Input
                                        value={manualCode}
                                        onChange={(e) => setManualCode(e.target.value)}
                                        placeholder="Ex: CT-abc123..."
                                        className="font-mono text-sm flex-1"
                                        disabled={isProcessing}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={handlePaste}
                                        disabled={isProcessing}
                                        title="Colar"
                                    >
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    O codigo aparece abaixo do QR Code na etiqueta (comeca com CT-)
                                </p>
                            </div>
                            <Button
                                type="submit"
                                variant="outline"
                                className="w-full"
                                disabled={!manualCode.trim() || isProcessing}
                            >
                                Validar Codigo
                            </Button>
                        </form>
                    </CardContent>

                    <div className="p-4 bg-white border-t">
                        <Link href="/resident/deliveries">
                            <Button variant="outline" className="w-full gap-2">
                                <Package className="h-4 w-4" />
                                Ver Minhas Entregas
                            </Button>
                        </Link>
                    </div>
                </Card>

                <p className="text-center text-xs text-muted-foreground mt-auto pb-4">
                    Dica: Se a camera nao funcionar, use a camera nativa do celular
                    <br />para escanear e copie o codigo.
                </p>
            </main>
        </div>
    );
}
