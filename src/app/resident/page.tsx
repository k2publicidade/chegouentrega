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
    ClipboardPaste, Loader2, X, Clock, MapPin, Truck, AlertCircle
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
    const [isPolling, setIsPolling] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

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

    // Polling for deliveries
    useEffect(() => {
        if (!isPolling || !session) return;

        const intervalId = setInterval(fetchDeliveries, 10000); // 10 seconds for residents is enough

        return () => clearInterval(intervalId);
    }, [isPolling, session]);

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
            setLastUpdated(new Date());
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
        <div className="min-h-screen bg-[#F8FAFC]">
            {/* Header - Glassmorphism */}
            <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
                <div className="max-w-5xl mx-auto px-6 py-5">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-5">
                            <div className="relative">
                                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg transform -rotate-3 hover:rotate-0 transition-transform duration-300">
                                    <Home className="h-7 w-7 text-white" />
                                </div>
                                <div className="absolute -bottom-1 -right-1 h-5 w-5 bg-green-500 border-2 border-white rounded-full" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                                    {session?.residentName || 'Morador'}
                                </h1>
                                <div className="flex items-center gap-2 text-slate-500 font-medium text-sm">
                                    <MapPin className="h-3.5 w-3.5" />
                                    <span>
                                        {session?.apartmentBlock ? `Bloco ${session.apartmentBlock} • ` : ''}
                                        Apartamento {session?.apartmentNumber}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <Button
                            onClick={handleLogout}
                            variant="ghost"
                            className="bg-slate-50 hover:bg-red-50 hover:text-red-600 rounded-xl px-4 font-bold transition-all"
                        >
                            <LogOut className="h-4 w-4 mr-2" />
                            Sair
                        </Button>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-6 py-10 space-y-12 pb-32">
                {/* Status Notifications */}
                <div className="space-y-4">
                    {successMessage && (
                        <div className="bg-emerald-500 text-white p-5 rounded-[2rem] flex items-center gap-4 shadow-xl shadow-emerald-100 animate-in fade-in slide-in-from-top-4">
                            <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center">
                                <CheckCircle className="h-6 w-6" />
                            </div>
                            <p className="font-bold flex-1">{successMessage}</p>
                            <Button variant="ghost" size="sm" onClick={() => setSuccessMessage(null)} className="hover:bg-white/20 text-white rounded-full">
                                <X className="h-5 w-5" />
                            </Button>
                        </div>
                    )}

                    {error && (
                        <div className="bg-rose-500 text-white p-5 rounded-[2rem] flex items-center gap-4 shadow-xl shadow-rose-100 animate-in fade-in slide-in-from-top-4">
                            <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center">
                                <AlertCircle className="h-6 w-6" />
                            </div>
                            <p className="font-bold flex-1">{error}</p>
                            <Button variant="ghost" size="sm" onClick={() => setError(null)} className="hover:bg-white/20 text-white rounded-full">
                                <X className="h-5 w-5" />
                            </Button>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-8 space-y-10">
                        {/* New Deliveries Section */}
                        <section className="space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <div className="space-y-1">
                                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                                        <Package className="h-7 w-7 text-primary" />
                                        Novas Encomendas
                                    </h2>
                                    <p className="text-slate-500 font-medium">Você tem {pendingDeliveries.length} volumes para retirar</p>
                                </div>
                                <Button
                                    variant="outline"
                                    onClick={fetchDeliveries}
                                    className="bg-white border-slate-200 hover:border-primary hover:text-primary rounded-xl font-bold transition-all"
                                >
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Atualizar
                                </Button>
                            </div>

                            {/* Real-time Indicator for Resident */}
                            <div className="flex items-center gap-3 px-4 py-3 bg-white/50 backdrop-blur-md rounded-2xl border border-slate-100 shadow-sm">
                                <div className={`h-2 w-2 rounded-full ${isPolling ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`} />
                                <div className="flex-1">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 leading-none">Status</p>
                                    <p className="text-xs font-bold text-slate-700 mt-1">
                                        {isPolling ? 'Monitoramento em tempo real ativo' : 'Atualização automática pausada'}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 leading-none">Sincronizado</p>
                                    <p className="text-xs font-mono font-bold text-slate-500 mt-1">
                                        {lastUpdated.toLocaleTimeString('pt-BR')}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setIsPolling(!isPolling)}
                                    className="h-8 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100"
                                >
                                    {isPolling ? 'Pausar' : 'Ativar'}
                                </Button>
                            </div>

                            {pendingDeliveries.length === 0 ? (
                                <Card className="border-2 border-dashed border-slate-200 bg-slate-50/50 rounded-[3rem]">
                                    <CardContent className="p-16 text-center space-y-4">
                                        <div className="h-24 w-24 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                                            <Package className="h-12 w-12 text-slate-300" />
                                        </div>
                                        <div>
                                            <p className="text-xl font-bold text-slate-900">Tudo em dia por aqui!</p>
                                            <p className="text-slate-500 font-medium">Avisaremos assim que chegar algo novo.</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="grid grid-cols-1 gap-6">
                                    {pendingDeliveries.slice(0, 3).map((delivery) => (
                                        <DeliveryCard key={delivery.id} delivery={delivery} />
                                    ))}
                                    {pendingDeliveries.length > 3 && (
                                        <div className="p-6 bg-slate-50 rounded-[2rem] text-center border-2 border-slate-100 hover:border-primary/20 transition-all group">
                                            <p className="font-bold text-slate-600">
                                                Existem mais <span className="text-primary">{pendingDeliveries.length - 3}</span> encomendas na sua lista
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </section>

                        {/* Recent History */}
                        {completedDeliveries.length > 0 && (
                            <section className="space-y-6">
                                <h3 className="text-xl font-bold text-slate-900 px-2 flex items-center gap-3">
                                    <div className="h-2 w-2 rounded-full bg-slate-300" />
                                    Histórico Recente
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {completedDeliveries.slice(0, 4).map((delivery) => (
                                        <Card key={delivery.id} className="border-none bg-slate-100/50 hover:bg-white hover:shadow-lg transition-all duration-300 rounded-3xl">
                                            <CardContent className="p-5">
                                                <div className="flex justify-between items-start mb-3">
                                                    <div className="font-bold text-slate-700 font-mono text-sm leading-none pt-1">
                                                        {delivery.trackingNumber}
                                                    </div>
                                                    <div className="px-3 py-1 bg-white rounded-full text-[10px] font-black uppercase tracking-widest text-slate-400 border border-slate-200">
                                                        Retirada
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-slate-500 font-bold">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {delivery.deliveryDate ? new Date(delivery.deliveryDate).toLocaleDateString('pt-BR') : '-'} um {delivery.deliveryTime || '-'}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    <div className="lg:col-span-4 space-y-8">
                        {/* Quick Validation Action */}
                        <section className="sticky top-28 space-y-6">
                            <Card className="border-none bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-[3rem] shadow-2xl p-2">
                                <CardContent className="p-8 space-y-8">
                                    <div className="space-y-2">
                                        <h2 className="text-2xl font-black tracking-tight">
                                            Está na portaria?
                                        </h2>
                                        <p className="text-slate-400 font-medium">
                                            Valide agora para retirar seu pacote com segurança.
                                        </p>
                                    </div>

                                    <form onSubmit={handleValidationSubmit} className="space-y-4">
                                        <div className="relative group">
                                            <Input
                                                value={validationCode}
                                                onChange={(e) => setValidationCode(e.target.value)}
                                                placeholder="Código CT-..."
                                                className="h-14 bg-white/10 border-white/10 text-white placeholder:text-slate-500 rounded-2xl font-mono text-center text-lg focus:ring-primary focus:border-primary transition-all pr-12"
                                                disabled={isValidating}
                                            />
                                            <button
                                                type="button"
                                                onClick={handlePaste}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-xl transition-colors"
                                                title="Colar"
                                            >
                                                <ClipboardPaste className="h-5 w-5 text-slate-400" />
                                            </button>
                                        </div>
                                        <Button
                                            type="submit"
                                            disabled={!validationCode.trim() || isValidating}
                                            className="w-full h-14 bg-primary hover:bg-primary/90 text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 transition-all active:scale-[0.98]"
                                        >
                                            {isValidating ? (
                                                <Loader2 className="h-6 w-6 animate-spin text-white" />
                                            ) : (
                                                <>
                                                    <CheckCircle className="h-5 w-5 mr-3" />
                                                    Validar Retirada
                                                </>
                                            )}
                                        </Button>
                                    </form>

                                    <div className="flex items-center gap-4">
                                        <div className="flex-1 h-px bg-white/10" />
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">ou use a câmera</span>
                                        <div className="flex-1 h-px bg-white/10" />
                                    </div>

                                    <Button
                                        onClick={() => setShowScanner(true)}
                                        variant="outline"
                                        className="w-full h-14 bg-transparent border-white/20 hover:bg-white/5 text-white rounded-2xl font-bold transition-all"
                                    >
                                        <ScanLine className="h-5 w-5 mr-3" />
                                        Escanear QR Code
                                    </Button>
                                </CardContent>
                            </Card>

                            <div className="p-8 bg-blue-50/50 border border-blue-100 rounded-[2.5rem] space-y-4">
                                <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                    <AlertCircle className="h-6 w-6 text-blue-600" />
                                </div>
                                <div className="space-y-1">
                                    <p className="font-black text-blue-900 text-sm">Avisos Importantes</p>
                                    <p className="text-blue-700/70 text-xs font-medium leading-relaxed">
                                        Mantenha seus dados atualizados para receber notificações em tempo real por email.
                                    </p>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                {/* Confirm Pickup Modal (Overlaid on dashboard) */}
                {showConfirmation && deliveryPreview && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-10">
                        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => !isConfirming && setShowConfirmation(false)} />

                        <Card className="relative w-full max-w-lg bg-white border-none rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-primary via-blue-400 to-indigo-500" />

                            <CardContent className="p-8 sm:p-10 space-y-8">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Confirmar Retirada</h2>
                                        <p className="text-slate-500 font-medium">Verifique os detalhes abaixo</p>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => setShowConfirmation(false)} disabled={isConfirming} className="rounded-full bg-slate-50">
                                        <X className="h-6 w-6" />
                                    </Button>
                                </div>

                                <div className="bg-slate-50 rounded-[2.5rem] p-8 space-y-6">
                                    <div className="grid grid-cols-2 gap-8">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rastreio</p>
                                            <p className="font-bold text-slate-900 font-mono">{deliveryPreview.trackingNumber}</p>
                                        </div>
                                        <div className="space-y-1 text-right">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tamanho</p>
                                            <p className="font-bold text-slate-900">{sizeLabels[deliveryPreview.sizeType] || deliveryPreview.sizeType}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Chegada</p>
                                            <p className="font-bold text-slate-900">{formatDate(deliveryPreview.arrivalDate)}</p>
                                        </div>
                                        <div className="space-y-1 text-right">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Apartamento</p>
                                            <p className="font-bold text-slate-900">{deliveryPreview.apartment.number} {deliveryPreview.apartment.block ? `(${deliveryPreview.apartment.block})` : ''}</p>
                                        </div>
                                    </div>

                                    {deliveryPreview.notes && (
                                        <div className="pt-4 border-t border-slate-200">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Notas da Portaria</p>
                                            <p className="text-slate-600 font-medium italic">"{deliveryPreview.notes}"</p>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-amber-50 border-2 border-amber-100 rounded-2xl p-5 flex gap-4">
                                    <div className="h-10 w-10 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
                                        <AlertCircle className="h-6 w-6 text-amber-600" />
                                    </div>
                                    <p className="text-amber-900/80 text-sm font-bold leading-tight">
                                        Atenção: Esta ação confirmará que você recebeu o pacote físico. Prossiga apenas se estiver retirando agora.
                                    </p>
                                </div>

                                <div className="flex gap-4">
                                    <Button
                                        variant="outline"
                                        onClick={() => setShowConfirmation(false)}
                                        disabled={isConfirming}
                                        className="flex-1 h-14 rounded-2xl font-bold border-slate-200"
                                    >
                                        Voltar
                                    </Button>
                                    <Button
                                        onClick={confirmPickup}
                                        disabled={isConfirming}
                                        className="flex-1 h-14 bg-primary hover:bg-primary/90 text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 transition-all"
                                    >
                                        {isConfirming ? (
                                            <Loader2 className="h-6 w-6 animate-spin" />
                                        ) : (
                                            'Confirmar Recebimento'
                                        )}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </main>

            {/* Bottom Credit */}
            <footer className="py-12 text-center space-y-4">
                <div className="flex justify-center">
                    <img
                        src="https://i.imgur.com/TO8zwZd.png"
                        alt="Chegou Entrega"
                        className="h-10 opacity-30 grayscale hover:opacity-50 hover:grayscale-0 transition-all duration-500"
                    />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                    © 2026 Chegou Entrega • Sistema Inteligente de Logística
                </p>
            </footer>
        </div>
    );
}
