'use client';

import { useEffect, useState, useRef } from 'react';
import { Html5Qrcode, Html5QrcodeScanType } from 'html5-qrcode';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { X, Camera, Upload, Keyboard, Loader2, AlertCircle } from 'lucide-react';

interface QRScannerProps {
    onScanSuccess: (decodedText: string) => void;
    onClose: () => void;
}

type ScanMode = 'camera' | 'file' | 'manual';

export function QRScanner({ onScanSuccess, onClose }: QRScannerProps) {
    const [scanMode, setScanMode] = useState<ScanMode>('camera');
    const [manualCode, setManualCode] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isInitializing, setIsInitializing] = useState(true);
    const [cameraAvailable, setCameraAvailable] = useState(true);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scanMode !== 'camera') {
            setIsInitializing(false);
            return;
        }

        let mounted = true;

        const initScanner = async () => {
            setIsInitializing(true);
            setError(null);

            // Small delay to help with Android Chrome camera issues
            await new Promise(resolve => setTimeout(resolve, 500));

            if (!mounted) return;

            try {
                const scanner = new Html5Qrcode("qr-reader");
                scannerRef.current = scanner;

                // Get available cameras
                const cameras = await Html5Qrcode.getCameras();

                if (cameras.length === 0) {
                    setCameraAvailable(false);
                    setError('Nenhuma câmera encontrada. Use o upload de imagem ou digite o código.');
                    setIsInitializing(false);
                    return;
                }

                // Calculate responsive qrbox size
                const containerWidth = containerRef.current?.offsetWidth || 300;
                const qrboxSize = Math.min(250, containerWidth - 40);

                // Try to use back camera (environment) first
                await scanner.start(
                    { facingMode: { exact: "environment" } },
                    {
                        fps: 15,
                        qrbox: { width: qrboxSize, height: qrboxSize },
                        aspectRatio: 1.0,
                    },
                    (decodedText) => {
                        scanner.stop().then(() => {
                            onScanSuccess(decodedText);
                        }).catch(console.error);
                    },
                    () => {
                        // Ignore scan errors (common during scanning)
                    }
                );

                if (mounted) {
                    setIsInitializing(false);
                }
            } catch (err: any) {
                console.warn('Back camera failed, trying any camera:', err);

                // Fallback: try any available camera
                try {
                    const scanner = scannerRef.current || new Html5Qrcode("qr-reader");
                    scannerRef.current = scanner;

                    const containerWidth = containerRef.current?.offsetWidth || 300;
                    const qrboxSize = Math.min(250, containerWidth - 40);

                    await scanner.start(
                        { facingMode: "environment" },
                        {
                            fps: 15,
                            qrbox: { width: qrboxSize, height: qrboxSize },
                            aspectRatio: 1.0,
                        },
                        (decodedText) => {
                            scanner.stop().then(() => {
                                onScanSuccess(decodedText);
                            }).catch(console.error);
                        },
                        () => { }
                    );

                    if (mounted) {
                        setIsInitializing(false);
                    }
                } catch (fallbackErr: any) {
                    console.error('Camera initialization failed:', fallbackErr);
                    if (mounted) {
                        setCameraAvailable(false);
                        setError('Não foi possível acessar a câmera. Verifique as permissões ou use outra opção.');
                        setIsInitializing(false);
                    }
                }
            }
        };

        initScanner();

        return () => {
            mounted = false;
            if (scannerRef.current) {
                scannerRef.current.stop().catch(() => { });
                scannerRef.current = null;
            }
        };
    }, [scanMode, onScanSuccess]);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setError(null);

        try {
            const scanner = new Html5Qrcode("qr-file-reader");
            const decodedText = await scanner.scanFile(file, true);
            onScanSuccess(decodedText);
        } catch (err) {
            setError('Não foi possível ler o QR Code da imagem. Tente outra imagem ou digite o código.');
        }
    };

    const handleManualSubmit = () => {
        const code = manualCode.trim();
        if (!code) {
            setError('Digite o código do QR Code');
            return;
        }
        onScanSuccess(code);
    };

    const switchMode = (mode: ScanMode) => {
        // Stop camera if switching away
        if (scannerRef.current && scanMode === 'camera') {
            scannerRef.current.stop().catch(() => { });
            scannerRef.current = null;
        }
        setError(null);
        setScanMode(mode);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <Card className="w-full max-w-md bg-white max-h-[90vh] overflow-y-auto">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg font-bold">Validar Entrega</CardTitle>
                    <Button variant="ghost" size="icon" onClick={onClose}>
                        <X className="h-5 w-5" />
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Mode Selection */}
                    <div className="flex gap-2">
                        <Button
                            variant={scanMode === 'camera' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => switchMode('camera')}
                            className="flex-1 gap-1"
                        >
                            <Camera className="h-4 w-4" />
                            Câmera
                        </Button>
                        <Button
                            variant={scanMode === 'file' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => switchMode('file')}
                            className="flex-1 gap-1"
                        >
                            <Upload className="h-4 w-4" />
                            Imagem
                        </Button>
                        <Button
                            variant={scanMode === 'manual' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => switchMode('manual')}
                            className="flex-1 gap-1"
                        >
                            <Keyboard className="h-4 w-4" />
                            Código
                        </Button>
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg flex items-start gap-2 text-sm">
                            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Camera Mode */}
                    {scanMode === 'camera' && (
                        <div ref={containerRef} className="space-y-3">
                            {isInitializing ? (
                                <div className="flex flex-col items-center justify-center py-12 gap-3">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                    <p className="text-sm text-muted-foreground">Iniciando câmera...</p>
                                </div>
                            ) : !cameraAvailable ? (
                                <div className="py-8 text-center space-y-3">
                                    <Camera className="h-12 w-12 text-gray-300 mx-auto" />
                                    <p className="text-sm text-muted-foreground">
                                        Câmera não disponível
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Use as opções de imagem ou código acima
                                    </p>
                                </div>
                            ) : (
                                <div id="qr-reader" className="overflow-hidden rounded-lg" />
                            )}
                            <p className="text-center text-sm text-muted-foreground">
                                Aponte a câmera para o QR Code da encomenda
                            </p>
                        </div>
                    )}

                    {/* File Upload Mode */}
                    {scanMode === 'file' && (
                        <div className="space-y-4">
                            <div id="qr-file-reader" className="hidden" />
                            <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
                                <Upload className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                                <label className="cursor-pointer">
                                    <span className="text-primary font-medium hover:underline">
                                        Selecionar imagem
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                </label>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Tire uma foto do QR Code ou selecione da galeria
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Manual Input Mode */}
                    {scanMode === 'manual' && (
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium mb-2 block">
                                    Cole ou digite o código do QR Code:
                                </label>
                                <Input
                                    value={manualCode}
                                    onChange={(e) => setManualCode(e.target.value)}
                                    placeholder="Ex: a1b2c3d4e5f6..."
                                    className="font-mono text-sm"
                                />
                                <p className="text-xs text-muted-foreground mt-2">
                                    O código aparece abaixo do QR Code na etiqueta da encomenda
                                </p>
                            </div>
                            <Button
                                onClick={handleManualSubmit}
                                className="w-full"
                                disabled={!manualCode.trim()}
                            >
                                Validar Código
                            </Button>
                        </div>
                    )}

                    {/* Help Text */}
                    <div className="pt-2 border-t">
                        <p className="text-xs text-center text-muted-foreground">
                            💡 Dica: Se a câmera não funcionar, use a câmera nativa do seu celular
                            para escanear e copie o código
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
