'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { Html5Qrcode, Html5QrcodeScanType, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { X, Camera, Upload, Keyboard, Loader2, AlertCircle, RefreshCw, CheckCircle2, Smartphone, Copy } from 'lucide-react';

interface QRScannerProps {
    onScanSuccess: (decodedText: string) => void;
    onScanError?: (error: any) => void;
    onClose: () => void;
}

type ScanMode = 'camera' | 'file' | 'manual';

export function QRScanner({ onScanSuccess, onScanError, onClose }: QRScannerProps) {
    const [scanMode, setScanMode] = useState<ScanMode>('camera');
    const [manualCode, setManualCode] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isInitializing, setIsInitializing] = useState(true);
    const [cameraAvailable, setCameraAvailable] = useState(true);
    const [isProcessingImage, setIsProcessingImage] = useState(false);
    const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
    const [cameraPermissionDenied, setCameraPermissionDenied] = useState(false);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const isMountedRef = useRef(true);

    // Check if we're on mobile
    const isMobile = typeof window !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    // Cleanup function
    const cleanupScanner = useCallback(async () => {
        if (scannerRef.current) {
            try {
                const state = scannerRef.current.getState();
                if (state === 2) { // SCANNING
                    await scannerRef.current.stop();
                }
            } catch (e) {
                // Ignore errors during cleanup
            }
            scannerRef.current = null;
        }
    }, []);

    // Initialize camera scanner
    useEffect(() => {
        isMountedRef.current = true;

        if (scanMode !== 'camera') {
            setIsInitializing(false);
            return;
        }

        const initScanner = async () => {
            setIsInitializing(true);
            setError(null);

            // Wait for DOM to be ready
            await new Promise(resolve => setTimeout(resolve, 300));

            if (!isMountedRef.current) return;

            // Check if mediaDevices is supported
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                setCameraAvailable(false);
                setError('Seu navegador nao suporta acesso a camera. Use o upload de imagem ou digite o codigo.');
                setIsInitializing(false);
                return;
            }

            try {
                // Request camera permission
                let stream: MediaStream;
                try {
                    stream = await navigator.mediaDevices.getUserMedia({
                        video: {
                            facingMode: 'environment', // Back camera
                            width: { ideal: 1280 },
                            height: { ideal: 720 }
                        }
                    });
                    // Stop the test stream
                    stream.getTracks().forEach(track => track.stop());
                } catch (permErr: any) {
                    console.error('Camera permission error:', permErr);
                    setCameraPermissionDenied(true);
                    setCameraAvailable(false);

                    if (permErr.name === 'NotAllowedError' || permErr.name === 'PermissionDeniedError') {
                        setError('Permissao de camera negada. Clique no icone de camera na barra de endereco para permitir.');
                    } else if (permErr.name === 'NotFoundError' || permErr.name === 'DevicesNotFoundError') {
                        setError('Nenhuma camera encontrada no dispositivo.');
                    } else if (permErr.name === 'NotReadableError' || permErr.name === 'TrackStartError') {
                        setError('Camera em uso por outro aplicativo. Feche outros apps que usam camera.');
                    } else {
                        setError('Nao foi possivel acessar a camera. Use o upload de imagem ou digite o codigo.');
                    }
                    setIsInitializing(false);
                    return;
                }

                if (!isMountedRef.current) return;

                // Create scanner instance
                const scanner = new Html5Qrcode("qr-reader", {
                    formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
                    verbose: false
                });
                scannerRef.current = scanner;

                // Calculate responsive size
                const containerWidth = containerRef.current?.offsetWidth || 300;
                const qrboxSize = Math.min(250, Math.max(180, containerWidth - 40));

                const config = {
                    fps: 10,
                    qrbox: { width: qrboxSize, height: qrboxSize },
                    aspectRatio: 1.0,
                    disableFlip: false,
                    supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
                    rememberLastUsedCamera: true,
                    showTorchButtonIfSupported: true,
                };

                const successCallback = (decodedText: string) => {
                    // Vibrate on success
                    if (navigator.vibrate) {
                        navigator.vibrate([100, 50, 100]);
                    }
                    cleanupScanner().then(() => {
                        if (isMountedRef.current) {
                            onScanSuccess(decodedText);
                        }
                    });
                };

                // Try to start with environment camera
                try {
                    await scanner.start(
                        { facingMode: "environment" },
                        config,
                        successCallback,
                        (errorMessage: string) => {
                            if (onScanError) onScanError(new Error(errorMessage));
                        }
                    );

                    if (isMountedRef.current) {
                        setIsInitializing(false);
                    }
                } catch (startErr: any) {
                    console.warn('Environment camera failed, trying any camera:', startErr);

                    // Fallback: try any available camera
                    try {
                        const cameras = await Html5Qrcode.getCameras();
                        if (cameras.length > 0) {
                            await scanner.start(
                                cameras[0].id,
                                config,
                                successCallback,
                                () => { }
                            );

                            if (isMountedRef.current) {
                                setIsInitializing(false);
                            }
                        } else {
                            throw new Error('No cameras found');
                        }
                    } catch (fallbackErr: any) {
                        console.error('All camera attempts failed:', fallbackErr);
                        if (isMountedRef.current) {
                            setCameraAvailable(false);
                            setError('Nao foi possivel iniciar a camera. Use o upload de imagem ou digite o codigo.');
                            setIsInitializing(false);
                        }
                    }
                }
            } catch (err: any) {
                console.error('Camera initialization error:', err);
                if (isMountedRef.current) {
                    setCameraAvailable(false);
                    setError('Erro ao inicializar camera. Use o upload ou digite o codigo.');
                    setIsInitializing(false);
                }
            }
        };

        initScanner();

        return () => {
            isMountedRef.current = false;
            cleanupScanner();
        };
    }, [scanMode, onScanSuccess, cleanupScanner]);

    // Handle file upload with simple approach
    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setError(null);
        setIsProcessingImage(true);
        setSelectedFileName(file.name);

        try {
            // Create a temporary scanner for file scanning
            const tempScanner = new Html5Qrcode("qr-file-reader-temp", {
                formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
                verbose: false
            });

            try {
                const decodedText = await tempScanner.scanFile(file, true);
                if (decodedText) {
                    if (navigator.vibrate) {
                        navigator.vibrate([100, 50, 100]);
                    }
                    setIsProcessingImage(false);
                    onScanSuccess(decodedText);
                    return;
                }
            } catch (scanErr) {
                console.warn('File scan failed:', scanErr);
            }

            // If html5-qrcode fails, show error with tips
            setError('Nao foi possivel ler o QR Code da imagem. Dicas:\n- Tire uma foto mais proxima\n- Garanta boa iluminacao\n- Evite reflexos\n- Ou digite o codigo manualmente');
        } catch (err) {
            console.error('File processing error:', err);
            setError('Erro ao processar imagem. Tente novamente.');
        } finally {
            setIsProcessingImage(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleManualSubmit = () => {
        const code = manualCode.trim();
        if (!code) {
            setError('Digite o codigo do QR Code');
            return;
        }
        onScanSuccess(code);
    };

    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            if (text) {
                setManualCode(text.trim());
            }
        } catch (err) {
            setError('Nao foi possivel acessar a area de transferencia. Cole manualmente no campo.');
        }
    };

    const switchMode = async (mode: ScanMode) => {
        await cleanupScanner();
        setError(null);
        setSelectedFileName(null);
        setScanMode(mode);
    };

    const retryCamera = () => {
        setCameraAvailable(true);
        setCameraPermissionDenied(false);
        setError(null);
        setIsInitializing(true);
        setScanMode('manual');
        setTimeout(() => setScanMode('camera'), 100);
    };

    // Open native camera app (for mobile devices)
    const openNativeCamera = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
            <Card className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl max-h-[90vh] overflow-y-auto border-none">
                <CardHeader className="flex flex-row items-center justify-between pb-4 pt-8 px-8">
                    <CardTitle className="text-xl font-black text-slate-900">Validar Entrega</CardTitle>
                    <Button variant="ghost" size="icon" onClick={onClose} className="rounded-2xl hover:bg-slate-100 tap-feedback">
                        <X className="h-6 w-6 text-slate-400" />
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
                            Camera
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
                            Codigo
                        </Button>
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg flex items-start gap-2 text-sm">
                            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            <span className="whitespace-pre-line">{error}</span>
                        </div>
                    )}

                    {/* Camera Mode */}
                    {scanMode === 'camera' && (
                        <div ref={containerRef} className="space-y-3">
                            {isInitializing ? (
                                <div className="flex flex-col items-center justify-center py-12 gap-3">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                    <p className="text-sm text-muted-foreground">Iniciando camera...</p>
                                </div>
                            ) : !cameraAvailable ? (
                                <div className="py-8 text-center space-y-4">
                                    <Camera className="h-12 w-12 text-gray-300 mx-auto" />
                                    <p className="text-sm text-muted-foreground">
                                        Camera nao disponivel
                                    </p>

                                    <div className="space-y-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={retryCamera}
                                            className="gap-2"
                                        >
                                            <RefreshCw className="h-4 w-4" />
                                            Tentar novamente
                                        </Button>

                                        {isMobile && (
                                            <div className="pt-2">
                                                <p className="text-xs text-muted-foreground mb-2">
                                                    Alternativa: Use a camera nativa do celular
                                                </p>
                                                <Button
                                                    variant="default"
                                                    size="sm"
                                                    onClick={openNativeCamera}
                                                    className="gap-2"
                                                >
                                                    <Smartphone className="h-4 w-4" />
                                                    Tirar foto com camera nativa
                                                </Button>
                                            </div>
                                        )}
                                    </div>

                                    <p className="text-xs text-muted-foreground pt-2">
                                        Ou use as opcoes de imagem/codigo acima
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div
                                        id="qr-reader"
                                        className="overflow-hidden rounded-lg bg-gray-100"
                                        style={{ minHeight: '280px' }}
                                    />
                                    <p className="text-center text-sm text-muted-foreground">
                                        Aponte a camera para o QR Code
                                    </p>
                                </>
                            )}
                        </div>
                    )}

                    {/* File Upload Mode */}
                    {scanMode === 'file' && (
                        <div className="space-y-4">
                            <div id="qr-file-reader-temp" className="hidden" />
                            <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center">
                                {isProcessingImage ? (
                                    <div className="flex flex-col items-center gap-3">
                                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                        <p className="text-sm text-muted-foreground">
                                            Processando imagem...
                                        </p>
                                        {selectedFileName && (
                                            <p className="text-xs text-muted-foreground truncate max-w-full">
                                                {selectedFileName}
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <>
                                        <Upload className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                                        <div className="space-y-3">
                                            <label className="cursor-pointer">
                                                <span className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
                                                    <Camera className="h-4 w-4" />
                                                    Tirar Foto
                                                </span>
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept="image/*"
                                                    capture="environment"
                                                    onChange={handleFileUpload}
                                                    className="hidden"
                                                />
                                            </label>

                                            <p className="text-xs text-muted-foreground">ou</p>

                                            <label className="cursor-pointer">
                                                <span className="text-primary font-medium hover:underline">
                                                    Selecionar da galeria
                                                </span>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleFileUpload}
                                                    className="hidden"
                                                />
                                            </label>
                                        </div>

                                        <div className="mt-4 pt-4 border-t text-left">
                                            <p className="text-xs font-medium text-muted-foreground mb-1">
                                                Dicas para melhor leitura:
                                            </p>
                                            <ul className="text-xs text-muted-foreground list-disc list-inside space-y-0.5">
                                                <li>Boa iluminacao (sem reflexos)</li>
                                                <li>QR Code nitido e focado</li>
                                                <li>Foto de perto, enquadramento reto</li>
                                            </ul>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Manual Input Mode */}
                    {scanMode === 'manual' && (
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium mb-2 block">
                                    Cole ou digite o codigo do QR Code:
                                </label>
                                <div className="flex gap-2">
                                    <Input
                                        value={manualCode}
                                        onChange={(e) => setManualCode(e.target.value)}
                                        placeholder="Ex: CT-abc123..."
                                        className="font-mono text-sm flex-1"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && manualCode.trim()) {
                                                handleManualSubmit();
                                            }
                                        }}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={handlePaste}
                                        title="Colar da area de transferencia"
                                    >
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                </div>
                                <p className="text-xs text-muted-foreground mt-2">
                                    O codigo aparece abaixo do QR Code na etiqueta (comeca com CT-)
                                </p>
                            </div>
                            <Button
                                onClick={handleManualSubmit}
                                className="w-full gap-2"
                                disabled={!manualCode.trim()}
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                Validar Codigo
                            </Button>
                        </div>
                    )}

                    {/* Help Text */}
                    <div className="pt-2 border-t">
                        <p className="text-xs text-center text-muted-foreground">
                            {isMobile ? (
                                <>
                                    Dica: Se a camera do app nao funcionar, use a
                                    <br />
                                    <strong>camera nativa do celular</strong> para ler o QR e copie o codigo
                                </>
                            ) : (
                                <>
                                    Dica: Se a camera nao funcionar, tire uma foto do QR
                                    <br />
                                    com seu celular e use o upload de imagem
                                </>
                            )}
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
