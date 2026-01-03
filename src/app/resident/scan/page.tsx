'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { QRScanner } from '@/components/resident/QRScanner';
import { extractQRCode } from '@/lib/qrcode';
import { Package, LogOut, Loader2, ScanLine, Keyboard, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function ResidentScanPage() {
    const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [residentData, setResidentData] = useState<any>(null);
    const [showScanner, setShowScanner] = useState(false);
    const [manualCode, setManualCode] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

    const validateQRCode = async (scannedText: string) => {
        setIsProcessing(true);
        setSuccessMessage(null);
        setErrorMessage(null);
        setShowScanner(false);

        try {
            // Extract the actual code from the scanned text (handles JSON format)
            const qrCode = extractQRCode(scannedText);

            if (!qrCode) {
                throw new Error('Código QR inválido');
            }

            const response = await fetch('/api/resident/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ qrCode }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erro ao validar QR Code');
            }

            setSuccessMessage(`✅ Entrega ${data.data?.trackingNumber || ''} validada com sucesso! Retire seu pacote na portaria.`);
            setManualCode('');
        } catch (error: any) {
            setErrorMessage(error.message || 'Erro ao processar QR Code');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleScanSuccess = (decodedText: string) => {
        validateQRCode(decodedText);
    };

    const handleManualSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const code = manualCode.trim();
        if (code) {
            validateQRCode(code);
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
                            <p className="font-medium text-sm">Olá, {residentData.residentName}</p>
                            <p className="text-xs text-muted-foreground">
                                Apto {residentData.apartmentNumber} • {residentData.apartmentBlock ? `Bloco ${residentData.apartmentBlock}` : ''}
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
                                ✕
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
                                ✕
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {/* Scan Section */}
                <Card className="flex-1 border-none shadow-md overflow-hidden flex flex-col">
                    <CardHeader className="pb-2 text-center">
                        <CardTitle>Validar Entrega</CardTitle>
                        <CardDescription>
                            Escaneie o QR Code ou digite o código para confirmar retirada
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
                                    Digite o código manualmente
                                </label>
                                <Input
                                    value={manualCode}
                                    onChange={(e) => setManualCode(e.target.value)}
                                    placeholder="Cole o código aqui..."
                                    className="font-mono text-sm"
                                    disabled={isProcessing}
                                />
                                <p className="text-xs text-muted-foreground mt-1">
                                    O código aparece abaixo do QR Code na etiqueta
                                </p>
                            </div>
                            <Button
                                type="submit"
                                variant="outline"
                                className="w-full"
                                disabled={!manualCode.trim() || isProcessing}
                            >
                                Validar Código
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
                    💡 Dica: Se a câmera não funcionar, use a câmera nativa do celular
                    <br />para escanear e copie o código.
                </p>
            </main>
        </div>
    );
}
