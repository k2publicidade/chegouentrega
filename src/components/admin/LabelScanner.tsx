'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Camera,
  Upload,
  Loader2,
  X,
  Sparkles,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { compressImage, COMPRESSION_TIERS } from '@/lib/image-optimizer';

interface ScanResult {
  trackingNumber: string | null;
  orderNumber: string | null;
  recipientName: string | null;
  recipientStreet: string | null;
  recipientStreetNumber: string | null;
  recipientNeighborhood: string | null;
  recipientCep: string | null;
  recipientComplement: string | null;
  apartmentNumber: string | null;
  block: string | null;
  carrier: string | null;
  sizeEstimate: 'SMALL' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE' | null;
  senderInfo: string | null;
  matchedApartmentId: string | null;
  matchedApartmentLabel: string | null;
  confidence: number;
  rawText: string;
}

interface LabelScannerProps {
  onScanComplete: (result: ScanResult) => void;
  onClose: () => void;
}

export function LabelScanner({ onScanComplete, onClose }: LabelScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const optimizeImage = async (base64: string): Promise<string> => {
    try {
      const { compressed } = await compressImage(base64, COMPRESSION_TIERS.STANDARD);
      return compressed;
    } catch (error) {
      console.error('Image optimization failed, using fallback:', error);
      // Fallback to basic compression if optimization fails
      return new Promise((resolve) => {
        const img = new Image();
        img.src = base64;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > 1000) {
            height *= 1000 / width;
            width = 1000;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.55));
        };
      });
    }
  };

  const processImage = async (imageBase64: string) => {
    setIsScanning(true);
    setError(null);
    setProcessingStep('Otimizando imagem...');

    try {
      // Optimize image using multi-tier compression (FASE 1: Quick Win)
      setProcessingStep('Comprimindo imagem para melhor desempenho...');
      const optimizedBase64 = await optimizeImage(imageBase64);

      setProcessingStep('Enviando para análise com IA e OCR...');

      // Set up timeout: increased from 45s to 90s for more reliable processing (FASE 1)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 90000); // 90 seconds timeout

      const response = await fetch('/admin/api/deliveries/scan-label', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: optimizedBase64 }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      setProcessingStep('Processando resultados...');

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Erro ao processar etiqueta');
      }

      setProcessingStep('');
      onScanComplete(result.data);
    } catch (err: any) {
      console.error('OCR Process error full details:', err);
      // Check if it's the specific DOMException from atob/Base64
      if (err.name === 'InvalidCharacterError' || err.message?.includes('match the expected pattern')) {
        console.error('Base64/Encoding error detected. Check image payload.');
      }
      setProcessingStep('');
      if (err.name === 'AbortError') {
        setError('O processamento demorou muito. Tente uma imagem mais clara ou insira os dados manualmente.');
      } else {
        setError(err.message || 'Erro ao processar imagem');
      }
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Por favor, selecione uma imagem');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setPreviewImage(base64);
      processImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setShowCamera(true);
      setError(null);
    } catch (err) {
      setError('Nao foi possivel acessar a camera. Verifique as permissoes.');
    }
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  }, []);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    const imageBase64 = canvas.toDataURL('image/jpeg', 0.9);
    setPreviewImage(imageBase64);
    stopCamera();
    processImage(imageBase64);
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl">
        <CardContent className="p-0">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Smart Scan</h2>
                  <p className="text-blue-100 text-sm">Escaneie a etiqueta da encomenda</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {isScanning && (
              <div className="py-12 text-center space-y-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl">
                  <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
                </div>
                <div className="space-y-3">
                  <p className="font-bold text-gray-900">Processando imagem...</p>
                  <p className="text-sm text-gray-500">
                    {processingStep || 'Extraindo informações da etiqueta'}
                  </p>
                  {/* FASE 3: Progress indicators for each step */}
                  <div className="flex flex-col gap-2 mt-4 text-xs text-gray-600">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span>Imagem recebida</span>
                    </div>
                    <div
                      className={`flex items-center gap-2 ${processingStep.includes('Comprimindo')
                        ? 'text-blue-600 font-medium'
                        : processingStep.includes('Enviando') ||
                          processingStep.includes('Processando')
                          ? 'text-green-500'
                          : 'text-gray-400'
                        }`}
                    >
                      <div
                        className={`w-2 h-2 rounded-full ${processingStep.includes('Comprimindo') ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                      />
                      <span>Otimizando imagem</span>
                    </div>
                    <div
                      className={`flex items-center gap-2 ${processingStep.includes('Enviando')
                        ? 'text-blue-600 font-medium'
                        : processingStep.includes('Processando')
                          ? 'text-green-500'
                          : 'text-gray-400'
                        }`}
                    >
                      <div
                        className={`w-2 h-2 rounded-full ${processingStep.includes('Enviando') ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                      />
                      <span>Analisando com IA e OCR</span>
                    </div>
                    <div
                      className={`flex items-center gap-2 ${processingStep.includes('Processando')
                        ? 'text-blue-600 font-medium'
                        : 'text-gray-400'
                        }`}
                    >
                      <div
                        className={`w-2 h-2 rounded-full ${processingStep.includes('Processando') ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                      />
                      <span>Finalizando...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {showCamera && !isScanning && (
              <div className="space-y-4">
                <div className="relative aspect-[4/3] bg-black rounded-2xl overflow-hidden">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  {/* Scan frame overlay */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-8 border-2 border-white/50 rounded-xl">
                      <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white -mt-1 -ml-1 rounded-tl-lg" />
                      <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white -mt-1 -mr-1 rounded-tr-lg" />
                      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white -mb-1 -ml-1 rounded-bl-lg" />
                      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white -mb-1 -mr-1 rounded-br-lg" />
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={stopCamera}
                    variant="outline"
                    className="flex-1 rounded-xl"
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={capturePhoto}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl"
                  >
                    <Camera className="h-5 w-5 mr-2" />
                    Capturar
                  </Button>
                </div>
              </div>
            )}

            {previewImage && !showCamera && !isScanning && (
              <div className="space-y-4">
                <div className="relative aspect-[4/3] bg-gray-100 rounded-2xl overflow-hidden">
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute top-2 right-2">
                    <Button
                      onClick={() => setPreviewImage(null)}
                      size="sm"
                      variant="secondary"
                      className="rounded-full h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {!showCamera && !previewImage && !isScanning && (
              <div className="flex flex-col items-center">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-8 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-dashed border-blue-300 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-blue-500 hover:from-blue-100 hover:to-indigo-100 transition-all group cursor-pointer"
                >
                  <div className="p-5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-all">
                    <Camera className="h-10 w-10 text-white" />
                  </div>
                  <div className="text-center">
                    <span className="block font-bold text-lg text-gray-900">Tirar Foto da Etiqueta</span>
                    <span className="block text-sm text-gray-500 mt-1">Toque para abrir a camera</span>
                  </div>
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileSelect}
              className="hidden"
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* Tips */}
            {!showCamera && !previewImage && !isScanning && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-sm text-amber-800">
                  <strong>Dica:</strong> Posicione a etiqueta centralizada, com boa iluminacao e sem reflexos para melhor resultado.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
