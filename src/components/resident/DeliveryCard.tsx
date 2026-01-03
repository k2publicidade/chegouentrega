'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Package, Copy, Check, Clock } from 'lucide-react';

interface DeliveryCardProps {
    delivery: {
        id: string;
        trackingNumber: string;
        status: 'PENDING' | 'DELIVERED' | 'PICKED_UP';
        sizeType: string;
        arrivalDate: string;
        arrivalTime: string;
        notes: string | null;
        qrCodeUnique: string;
    };
}

const sizeLabels: Record<string, string> = {
    SMALL: 'Pequeno',
    MEDIUM: 'Medio',
    LARGE: 'Grande',
    EXTRA_LARGE: 'Extra Grande',
};

export function DeliveryCard({ delivery }: DeliveryCardProps) {
    const [qrCodeImage, setQrCodeImage] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [qrError, setQrError] = useState(false);

    // Generate QR code on mount
    useEffect(() => {
        const generateQR = async () => {
            try {
                const dataUrl = await QRCode.toDataURL(delivery.qrCodeUnique, {
                    errorCorrectionLevel: 'H',
                    margin: 2,
                    width: 200,
                    color: {
                        dark: '#000000',
                        light: '#FFFFFF'
                    }
                });
                setQrCodeImage(dataUrl);
            } catch (err) {
                console.error('Error generating QR code:', err);
                setQrError(true);
            }
        };

        if (delivery.qrCodeUnique) {
            generateQR();
        }
    }, [delivery.qrCodeUnique]);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(delivery.qrCodeUnique);
            setCopied(true);

            // Vibrate on success (mobile)
            if (navigator.vibrate) {
                navigator.vibrate(50);
            }

            // Reset after 2 seconds
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
            // Fallback: select text for manual copy
            const textArea = document.createElement('textarea');
            textArea.value = delivery.qrCodeUnique;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const formatDate = (dateStr: string) => {
        try {
            return new Date(dateStr).toLocaleDateString('pt-BR');
        } catch {
            return dateStr;
        }
    };

    return (
        <Card className="border-2 border-gray-200 hover:border-primary/30 transition-colors">
            <CardContent className="p-4 space-y-4">
                {/* Header with tracking and status */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <Package className="h-5 w-5 text-primary" />
                        <span className="font-bold text-gray-900 text-sm break-all">
                            {delivery.trackingNumber}
                        </span>
                    </div>
                    <StatusBadge status={delivery.status} />
                </div>

                {/* Delivery info */}
                <div className="space-y-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                        <span className="font-medium">Tamanho:</span>
                        <span>{sizeLabels[delivery.sizeType] || delivery.sizeType}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>Chegou em {formatDate(delivery.arrivalDate)} as {delivery.arrivalTime}</span>
                    </div>
                    {delivery.notes && (
                        <div className="text-gray-500 italic">
                            Obs: {delivery.notes}
                        </div>
                    )}
                </div>

                {/* QR Code */}
                <div className="flex justify-center py-2">
                    {qrCodeImage ? (
                        <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                            <img
                                src={qrCodeImage}
                                alt="QR Code para validacao"
                                className="w-48 h-48"
                            />
                        </div>
                    ) : qrError ? (
                        <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-sm text-center p-4">
                            Erro ao gerar QR Code
                        </div>
                    ) : (
                        <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                            <div className="h-6 w-6 border-2 border-gray-300 border-t-primary rounded-full animate-spin" />
                        </div>
                    )}
                </div>

                {/* Code with copy button */}
                <div className="space-y-2">
                    <button
                        onClick={handleCopy}
                        className={`w-full flex items-center justify-between gap-2 p-3 rounded-lg border-2 transition-all ${
                            copied
                                ? 'bg-green-50 border-green-300 text-green-700'
                                : 'bg-gray-50 border-gray-200 hover:border-primary/50 hover:bg-gray-100'
                        }`}
                    >
                        <code className="text-xs font-mono truncate flex-1 text-left">
                            {delivery.qrCodeUnique}
                        </code>
                        <div className={`flex items-center gap-1 text-sm font-medium ${
                            copied ? 'text-green-600' : 'text-primary'
                        }`}>
                            {copied ? (
                                <>
                                    <Check className="h-4 w-4" />
                                    Copiado!
                                </>
                            ) : (
                                <>
                                    <Copy className="h-4 w-4" />
                                    Copiar
                                </>
                            )}
                        </div>
                    </button>
                    <p className="text-xs text-center text-gray-400">
                        Clique para copiar e cole na validacao acima
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
