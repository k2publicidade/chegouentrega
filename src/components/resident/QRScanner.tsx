'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { BrowserMultiFormatReader, DecodeHintType, BarcodeFormat } from '@zxing/library';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { X, Camera, Upload, Keyboard, Loader2, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';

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
    const [isProcessingImage, setIsProcessingImage] = useState(false);
    const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const zxingReaderRef = useRef<BrowserMultiFormatReader | null>(null);

    // Initialize ZXing reader with optimized hints
    useEffect(() => {
        const hints = new Map();
        hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]);
        hints.set(DecodeHintType.TRY_HARDER, true);
        zxingReaderRef.current = new BrowserMultiFormatReader(hints);

        return () => {
            if (zxingReaderRef.current) {
                zxingReaderRef.current.reset();
            }
        };
    }, []);

    useEffect(() => {
        if (scanMode !== 'camera') {
            setIsInitializing(false);
            return;
        }

        let mounted = true;

        const initScanner = async () => {
            setIsInitializing(true);
            setError(null);

            // Wait for DOM to be ready
            await new Promise(resolve => setTimeout(resolve, 300));

            if (!mounted) return;

            try {
                // Check camera permissions first
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                    stream.getTracks().forEach(track => track.stop());
                } catch (permErr) {
                    console.error('Camera permission denied:', permErr);
                    setCameraAvailable(false);
                    setError('Permissao de camera negada. Por favor, permita o acesso a camera nas configuracoes do navegador.');
                    setIsInitializing(false);
                    return;
                }

                const scanner = new Html5Qrcode("qr-reader", {
                    formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
                    verbose: false
                });
                scannerRef.current = scanner;

                // Get available cameras
                const cameras = await Html5Qrcode.getCameras();

                if (cameras.length === 0) {
                    setCameraAvailable(false);
                    setError('Nenhuma camera encontrada. Use o upload de imagem ou digite o codigo.');
                    setIsInitializing(false);
                    return;
                }

                // Find back camera (environment) - prefer it for QR scanning
                const backCamera = cameras.find(camera =>
                    camera.label.toLowerCase().includes('back') ||
                    camera.label.toLowerCase().includes('rear') ||
                    camera.label.toLowerCase().includes('environment') ||
                    camera.label.toLowerCase().includes('traseira')
                );

                // Calculate responsive qrbox size - larger for better detection
                const containerWidth = containerRef.current?.offsetWidth || 300;
                const qrboxSize = Math.min(280, Math.max(200, containerWidth - 30));

                const config = {
                    fps: 10, // Lower FPS for better compatibility
                    qrbox: { width: qrboxSize, height: qrboxSize },
                    aspectRatio: 1.0,
                    disableFlip: false, // Allow mirrored images
                    experimentalFeatures: {
                        useBarCodeDetectorIfSupported: true // Use native API if available
                    }
                };

                const successCallback = (decodedText: string) => {
                    // Vibrate on success if supported
                    if (navigator.vibrate) {
                        navigator.vibrate(100);
                    }
                    scanner.stop().then(() => {
                        onScanSuccess(decodedText);
                    }).catch(console.error);
                };

                // Try back camera first, then fallback
                try {
                    if (backCamera) {
                        await scanner.start(
                            backCamera.id,
                            config,
                            successCallback,
                            () => { }
                        );
                    } else {
                        await scanner.start(
                            { facingMode: "environment" },
                            config,
                            successCallback,
                            () => { }
                        );
                    }

                    if (mounted) {
                        setIsInitializing(false);
                    }
                } catch (startErr: any) {
                    console.warn('Primary camera failed, trying fallback:', startErr);

                    // Fallback: try any available camera
                    try {
                        await scanner.start(
                            cameras[0].id,
                            config,
                            successCallback,
                            () => { }
                        );

                        if (mounted) {
                            setIsInitializing(false);
                        }
                    } catch (fallbackErr: any) {
                        console.error('All camera attempts failed:', fallbackErr);
                        if (mounted) {
                            setCameraAvailable(false);
                            setError('Nao foi possivel acessar a camera. Use o upload de imagem ou digite o codigo.');
                            setIsInitializing(false);
                        }
                    }
                }
            } catch (err: any) {
                console.error('Camera initialization failed:', err);
                if (mounted) {
                    setCameraAvailable(false);
                    setError('Erro ao inicializar camera. Use o upload de imagem ou digite o codigo.');
                    setIsInitializing(false);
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

    // Robust image processing and QR code reading
    const processImageWithZxing = useCallback(async (file: File): Promise<string | null> => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const img = new Image();
                    img.onload = async () => {
                        // Try multiple sizes and processing options
                        const sizes = [
                            { width: img.width, height: img.height }, // Original
                            { width: 1200, height: 1200 }, // Large
                            { width: 800, height: 800 },   // Medium
                            { width: 500, height: 500 },   // Small
                        ];

                        for (const size of sizes) {
                            try {
                                const canvas = document.createElement('canvas');
                                const ctx = canvas.getContext('2d');
                                if (!ctx) continue;

                                // Calculate aspect ratio
                                const scale = Math.min(size.width / img.width, size.height / img.height);
                                canvas.width = img.width * scale;
                                canvas.height = img.height * scale;

                                // Draw with high quality
                                ctx.imageSmoothingEnabled = true;
                                ctx.imageSmoothingQuality = 'high';
                                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                                // Try normal
                                try {
                                    const result = await zxingReaderRef.current?.decodeFromImageElement(canvas as any);
                                    if (result?.getText()) {
                                        resolve(result.getText());
                                        return;
                                    }
                                } catch { }

                                // Try with increased contrast
                                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                                const data = imageData.data;

                                // Increase contrast
                                const factor = 1.5;
                                for (let i = 0; i < data.length; i += 4) {
                                    data[i] = Math.min(255, Math.max(0, (data[i] - 128) * factor + 128));
                                    data[i + 1] = Math.min(255, Math.max(0, (data[i + 1] - 128) * factor + 128));
                                    data[i + 2] = Math.min(255, Math.max(0, (data[i + 2] - 128) * factor + 128));
                                }
                                ctx.putImageData(imageData, 0, 0);

                                try {
                                    const result = await zxingReaderRef.current?.decodeFromImageElement(canvas as any);
                                    if (result?.getText()) {
                                        resolve(result.getText());
                                        return;
                                    }
                                } catch { }

                                // Try with grayscale + threshold (binary)
                                const imageData2 = ctx.getImageData(0, 0, canvas.width, canvas.height);
                                const data2 = imageData2.data;
                                const threshold = 128;

                                for (let i = 0; i < data2.length; i += 4) {
                                    const gray = 0.299 * data2[i] + 0.587 * data2[i + 1] + 0.114 * data2[i + 2];
                                    const binary = gray > threshold ? 255 : 0;
                                    data2[i] = binary;
                                    data2[i + 1] = binary;
                                    data2[i + 2] = binary;
                                }
                                ctx.putImageData(imageData2, 0, 0);

                                try {
                                    const result = await zxingReaderRef.current?.decodeFromImageElement(canvas as any);
                                    if (result?.getText()) {
                                        resolve(result.getText());
                                        return;
                                    }
                                } catch { }

                            } catch (sizeErr) {
                                console.warn('Size attempt failed:', size, sizeErr);
                            }
                        }

                        resolve(null);
                    };
                    img.onerror = () => resolve(null);
                    img.src = e.target?.result as string;
                } catch {
                    resolve(null);
                }
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
        });
    }, []);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setError(null);
        setIsProcessingImage(true);
        setSelectedFileName(file.name);

        try {
            // Method 1: Try html5-qrcode first (fastest)
            try {
                const scanner = new Html5Qrcode("qr-file-reader-hidden", {
                    formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
                    verbose: false
                });
                const decodedText = await scanner.scanFile(file, true);
                if (decodedText) {
                    // Vibrate on success
                    if (navigator.vibrate) {
                        navigator.vibrate(100);
                    }
                    setIsProcessingImage(false);
                    onScanSuccess(decodedText);
                    return;
                }
            } catch (html5Err) {
                console.warn('html5-qrcode failed, trying ZXing:', html5Err);
            }

            // Method 2: Try ZXing with image processing
            const zxingResult = await processImageWithZxing(file);
            if (zxingResult) {
                // Vibrate on success
                if (navigator.vibrate) {
                    navigator.vibrate(100);
                }
                setIsProcessingImage(false);
                onScanSuccess(zxingResult);
                return;
            }

            // Method 3: Last resort - try with inverted colors
            try {
                const invertedResult = await processImageInverted(file);
                if (invertedResult) {
                    if (navigator.vibrate) {
                        navigator.vibrate(100);
                    }
                    setIsProcessingImage(false);
                    onScanSuccess(invertedResult);
                    return;
                }
            } catch { }

            // All methods failed
            setError('Nao foi possivel ler o QR Code da imagem. Tente:\n• Uma foto mais nitida\n• Aproximar mais do QR Code\n• Melhor iluminacao\n• Ou digite o codigo manualmente');
        } catch (err) {
            console.error('File processing error:', err);
            setError('Erro ao processar imagem. Tente novamente ou digite o codigo.');
        } finally {
            setIsProcessingImage(false);
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    // Process image with inverted colors (for inverted QR codes)
    const processImageInverted = async (file: File): Promise<string | null> => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const img = new Image();
                    img.onload = async () => {
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        if (!ctx) {
                            resolve(null);
                            return;
                        }

                        canvas.width = img.width;
                        canvas.height = img.height;
                        ctx.drawImage(img, 0, 0);

                        // Invert colors
                        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                        const data = imageData.data;
                        for (let i = 0; i < data.length; i += 4) {
                            data[i] = 255 - data[i];
                            data[i + 1] = 255 - data[i + 1];
                            data[i + 2] = 255 - data[i + 2];
                        }
                        ctx.putImageData(imageData, 0, 0);

                        try {
                            const result = await zxingReaderRef.current?.decodeFromImageElement(canvas as any);
                            resolve(result?.getText() || null);
                        } catch {
                            resolve(null);
                        }
                    };
                    img.onerror = () => resolve(null);
                    img.src = e.target?.result as string;
                } catch {
                    resolve(null);
                }
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
        });
    };

    const handleManualSubmit = () => {
        const code = manualCode.trim();
        if (!code) {
            setError('Digite o codigo do QR Code');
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
        setSelectedFileName(null);
        setScanMode(mode);
    };

    const retryCamera = () => {
        setCameraAvailable(true);
        setError(null);
        setIsInitializing(true);
        // Force re-mount by switching modes
        setScanMode('manual');
        setTimeout(() => setScanMode('camera'), 100);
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
                                <div className="py-8 text-center space-y-3">
                                    <Camera className="h-12 w-12 text-gray-300 mx-auto" />
                                    <p className="text-sm text-muted-foreground">
                                        Camera nao disponivel
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={retryCamera}
                                        className="gap-2"
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                        Tentar novamente
                                    </Button>
                                    <p className="text-xs text-muted-foreground">
                                        Ou use as opcoes de imagem ou codigo acima
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div id="qr-reader" className="overflow-hidden rounded-lg" />
                                    <p className="text-center text-sm text-muted-foreground">
                                        Aponte a camera para o QR Code da encomenda
                                    </p>
                                </>
                            )}
                        </div>
                    )}

                    {/* File Upload Mode */}
                    {scanMode === 'file' && (
                        <div className="space-y-4">
                            <div id="qr-file-reader-hidden" className="hidden" />
                            <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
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
                                        <label className="cursor-pointer">
                                            <span className="text-primary font-medium hover:underline">
                                                Selecionar imagem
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
                                        <p className="text-xs text-muted-foreground mt-2">
                                            Tire uma foto do QR Code ou selecione da galeria
                                        </p>
                                        <div className="mt-4 pt-4 border-t">
                                            <p className="text-xs text-muted-foreground">
                                                <strong>Dicas para melhor leitura:</strong>
                                            </p>
                                            <ul className="text-xs text-muted-foreground mt-1 text-left list-disc list-inside">
                                                <li>Boa iluminacao (sem reflexos)</li>
                                                <li>QR Code nitido e focado</li>
                                                <li>Enquadramento reto</li>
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
                                <Input
                                    value={manualCode}
                                    onChange={(e) => setManualCode(e.target.value)}
                                    placeholder="Ex: a1b2c3d4e5f6..."
                                    className="font-mono text-sm"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && manualCode.trim()) {
                                            handleManualSubmit();
                                        }
                                    }}
                                />
                                <p className="text-xs text-muted-foreground mt-2">
                                    O codigo aparece abaixo do QR Code na etiqueta da encomenda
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
                            Dica: Se a camera nao funcionar, use a camera nativa do seu celular
                            para escanear e copie o codigo
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
