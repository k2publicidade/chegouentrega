'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Package, Copy, Check, Clock, X } from 'lucide-react';

interface DeliveryCardProps {
    delivery: {
        id: string;
        trackingNumber: string;
        orderNumber: string | null;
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
                    width: 240,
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
            if (navigator.vibrate) navigator.vibrate(50);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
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
        <Card className="group relative overflow-hidden border-none bg-white/70 backdrop-blur-md shadow-lg hover:shadow-2xl transition-all duration-500 rounded-3xl animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Ambient Background Gradient */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl group-hover:bg-primary/20 transition-colors duration-700" />

            <CardContent className="p-6 relative z-10">
                <div className="flex flex-col md:flex-row gap-8 items-center">
                    {/* QR Code Section - More prominent */}
                    <div className="relative group/qr">
                        <div className="absolute -inset-4 bg-gradient-to-tr from-primary/20 to-transparent rounded-[2rem] opacity-0 group-hover/qr:opacity-100 transition-opacity duration-500 blur-xl" />

                        <div className="relative bg-white p-4 rounded-2xl shadow-xl ring-1 ring-black/5">
                            {qrCodeImage ? (
                                <img
                                    src={qrCodeImage}
                                    alt="QR Code"
                                    className="w-40 h-40 md:w-48 md:h-48 rounded-lg"
                                />
                            ) : qrError ? (
                                <div className="w-40 h-40 flex items-center justify-center text-destructive bg-destructive/5 rounded-lg">
                                    <X className="h-8 w-8" />
                                </div>
                            ) : (
                                <div className="w-40 h-40 flex items-center justify-center bg-gray-50 rounded-lg">
                                    <div className="h-8 w-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="flex-1 space-y-6 w-full text-center md:text-left">
                        <div className="space-y-2">
                            <div className="flex items-center justify-center md:justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-primary/10 rounded-xl">
                                        <Package className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                                            {delivery.trackingNumber}
                                        </h3>
                                        {delivery.orderNumber && (
                                            <p className="text-sm text-gray-500 font-medium">
                                                Pedido: {delivery.orderNumber}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <StatusBadge status={delivery.status} />
                            </div>

                            <div className="flex flex-wrap justify-center md:justify-start gap-y-2 gap-x-6 text-sm text-gray-500 font-medium">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                                    <span>{sizeLabels[delivery.sizeType] || delivery.sizeType}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock className="h-4 w-4 text-gray-400" />
                                    <span>Chegou em {formatDate(delivery.arrivalDate)} às {delivery.arrivalTime}</span>
                                </div>
                            </div>
                        </div>

                        {delivery.notes && (
                            <div className="p-4 bg-gray-50/80 rounded-2xl text-sm border border-gray-100 leading-relaxed">
                                {delivery.notes.includes('Remetente:') ? (
                                    <>
                                        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                                            Informações da Entrega
                                        </p>
                                        <div className="text-gray-700 whitespace-pre-line font-medium">
                                            {delivery.notes}
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-gray-600 italic">&quot;{delivery.notes}&quot;</p>
                                )}
                            </div>
                        )}

                        <div className="space-y-3">
                            <button
                                onClick={handleCopy}
                                className={`w-full group/btn flex items-center justify-between gap-4 p-4 rounded-[1.25rem] border transition-all duration-300 ${copied
                                    ? 'bg-green-500 border-green-500 text-white shadow-green-200 shadow-xl'
                                    : 'bg-white border-gray-100 hover:border-primary/30 hover:shadow-xl hover:-translate-y-0.5'
                                    }`}
                            >
                                <div className="flex flex-col items-start min-w-0">
                                    <span className={`text-[10px] uppercase font-bold tracking-widest ${copied ? 'text-white/80' : 'text-gray-400'}`}>
                                        Código de Validação
                                    </span>
                                    <code className={`text-sm font-mono truncate w-full ${copied ? 'text-white' : 'text-gray-700'}`}>
                                        {delivery.qrCodeUnique}
                                    </code>
                                </div>
                                <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${copied
                                    ? 'bg-white/20'
                                    : 'bg-primary/5 text-primary group-hover/btn:bg-primary group-hover/btn:text-white'
                                    }`}>
                                    {copied ? (
                                        <Check className="h-4 w-4" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                    <span>{copied ? 'Copiado' : 'Copiar'}</span>
                                </div>
                            </button>
                            <p className="text-[11px] text-gray-400 font-medium tracking-wide">
                                Apresente este QR Code ou código na portaria para retirar sua encomenda
                            </p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
