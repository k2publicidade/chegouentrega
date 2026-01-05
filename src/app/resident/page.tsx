'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { DeliveryCard } from '@/components/resident/DeliveryCard';

// Lazy load QRScanner - heavy component with html5-qrcode
const QRScanner = dynamic(
  () => import('@/components/resident/QRScanner').then(mod => ({ default: mod.QRScanner })),
  {
    loading: () => (
      <div className="flex items-center justify-center w-full h-96 bg-slate-100 rounded-lg">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-slate-600 font-bold">Carregando câmera...</p>
        </div>
      </div>
    ),
    ssr: false
  }
);
import { UrgencyBanner } from '@/components/resident/UrgencyBanner';
import { GamificationCard } from '@/components/resident/GamificationCard';
import { EmptyState } from '@/components/resident/EmptyState';
import { CondominiumStats } from '@/components/resident/CondominiumStats';
import { extractQRCode } from '@/lib/qrcode';
import {
    ScanLine, Package, LogOut, Home, RefreshCw, CheckCircle,
    ClipboardPaste, Loader2, X, Clock, MapPin, Truck, AlertCircle, History
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DashboardEntrance, DashboardEntranceItem } from '@/components/shared/DashboardEntrance';

type Delivery = {
    id: string;
    trackingNumber: string;
    orderNumber: string | null;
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

type ResidentStats = {
    totalPickups: number;
    fastestPickup: number | null;
    fastestPickupFormatted: string;
    avgPickupTime: number | null;
    avgPickupTimeFormatted: string;
    currentStreak: number;
    longestStreak: number;
    lastPickupDate: string | null;
    badge: string;
    badgeName: string;
    nextBadge?: {
        name: string;
        progress: number;
        target: number;
    };
    condominiumStats: {
        weeklyDeliveries: number;
        avgPickupTime: number | null;
        avgPickupTimeFormatted: string;
    };
    comparison: string | null;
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

    // Gamification stats state
    const [stats, setStats] = useState<ResidentStats | null>(null);
    const [statsLoading, setStatsLoading] = useState(true);
    const [showHistory, setShowHistory] = useState(false);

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
            fetchStats();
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

    const fetchStats = async () => {
        try {
            const response = await fetch('/api/resident/stats');
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    setStats(data.data);
                }
            }
        } catch (err) {
            console.error('Error fetching stats:', err);
        } finally {
            setStatsLoading(false);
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
            fetchStats(); // Refresh stats after pickup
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
        <DashboardEntrance className="min-h-screen bg-[#F8FAFC] selection:bg-primary/10">
            {/* Header - Refined Glassmorphism */}
            <DashboardEntranceItem className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-gray-100/50">
                <div className="max-w-5xl mx-auto px-6 md:px-6 py-4 md:py-5">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <motion.div
                                whileHover={{ scale: 1.05, rotate: 2 }}
                                className="relative"
                            >
                                <div className="h-12 w-12 md:h-14 md:w-14 rounded-2xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg transform -rotate-2 group-hover:rotate-0 transition-transform duration-500">
                                    <Home className="h-6 w-6 md:h-7 md:w-7 text-white" />
                                </div>
                                <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 bg-green-500 border-2 border-white rounded-full shadow-sm" />
                            </motion.div>
                            <div className="min-w-0">
                                <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight truncate">
                                    {session?.residentName?.split(' ')[0] || 'Morador'}
                                </h1>
                                <div className="flex items-center gap-1.5 text-slate-500 font-bold text-[10px] md:text-xs uppercase tracking-wider">
                                    <MapPin className="h-3 w-3" />
                                    <span className="truncate">
                                        {session?.apartmentBlock ? `Bloco ${session.apartmentBlock} • ` : ''}
                                        Apt {session?.apartmentNumber}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                onClick={fetchDeliveries}
                                variant="ghost"
                                size="icon"
                                className="md:hidden bg-slate-50 hover:bg-slate-100 rounded-xl tap-feedback"
                            >
                                <RefreshCw className={`h-5 w-5 text-slate-600 ${processingScan ? 'animate-spin' : ''}`} />
                            </Button>
                            <Button
                                onClick={handleLogout}
                                variant="ghost"
                                className="hidden md:flex bg-slate-50 hover:bg-red-50 hover:text-red-600 rounded-xl px-4 font-bold transition-all tap-feedback"
                            >
                                <LogOut className="h-4 w-4 mr-2" />
                                Sair
                            </Button>
                        </div>
                    </div>
                </div>
            </DashboardEntranceItem>

            <main className="max-w-5xl mx-auto px-6 md:px-6 py-6 md:py-10 space-y-8 pb-32">
                {/* Status Notifications - Stacked for mobile */}
                <AnimatePresence>
                    {(successMessage || error) && (
                        <motion.div
                            initial={{ opacity: 0, y: -20, height: 0 }}
                            animate={{ opacity: 1, y: 0, height: 'auto' }}
                            exit={{ opacity: 0, y: -20, height: 0 }}
                            className="space-y-3 overflow-hidden"
                        >
                            {successMessage && (
                                <div className="bg-emerald-500 text-white p-4 md:p-5 rounded-3xl flex items-center gap-4 shadow-xl shadow-emerald-100">
                                    <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center shrink-0">
                                        <CheckCircle className="h-6 w-6" />
                                    </div>
                                    <p className="font-bold flex-1 text-sm md:text-base">{successMessage}</p>
                                    <button onClick={() => setSuccessMessage(null)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            )}

                            {error && (
                                <div className="bg-rose-500 text-white p-4 md:p-5 rounded-3xl flex items-center gap-4 shadow-xl shadow-rose-100">
                                    <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center shrink-0">
                                        <AlertCircle className="h-6 w-6" />
                                    </div>
                                    <p className="font-bold flex-1 text-sm md:text-base">{error}</p>
                                    <button onClick={() => setError(null)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Urgency Banner for old deliveries */}
                <UrgencyBanner
                    deliveries={deliveries}
                    onScanClick={() => setShowScanner(true)}
                />

                {/* Gamification Card */}
                <GamificationCard
                    stats={stats ? {
                        totalPickups: stats.totalPickups,
                        fastestPickupFormatted: stats.fastestPickupFormatted,
                        currentStreak: stats.currentStreak,
                        badge: stats.badge,
                        badgeName: stats.badgeName,
                        nextBadge: stats.nextBadge
                    } : null}
                    isLoading={statsLoading}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">
                    <DashboardEntranceItem className="lg:col-span-8 space-y-8 md:space-y-10">
                        {/* New Deliveries Section */}
                        <section className="space-y-6">
                            <div className="flex items-center justify-between px-1">
                                <div className="space-y-0.5">
                                    <h2 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2.5">
                                        <Package className="h-6 w-6 md:h-7 md:w-7 text-primary" />
                                        Encomendas
                                    </h2>
                                    <p className="text-slate-400 font-bold text-xs md:text-sm uppercase tracking-widest">
                                        {pendingDeliveries.length} volumes pendentes
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    onClick={fetchDeliveries}
                                    className="hidden md:flex bg-white border-slate-200 hover:border-primary hover:text-primary rounded-xl font-bold transition-all tap-feedback"
                                >
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Atualizar
                                </Button>
                            </div>

                            {/* Real-time Indicator - Mobile optimized */}
                            <div className="flex items-center gap-3 px-4 py-3 bg-white border border-slate-100 shadow-soft rounded-2xl">
                                <div className={`h-2 w-2 rounded-full ${isPolling ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`} />
                                <div className="flex-1">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 leading-none mb-1">Status</p>
                                    <p className="text-xs font-bold text-slate-600">
                                        {isPolling ? 'Tempo real' : 'Atualização desat.'}
                                    </p>
                                </div>
                                <div className="text-right mr-2">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 leading-none mb-1">Última</p>
                                    <p className="text-xs font-mono font-bold text-slate-500 italic">
                                        {lastUpdated.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsPolling(!isPolling)}
                                    className={`p-2 rounded-lg transition-colors ${isPolling ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-400'}`}
                                >
                                    <RefreshCw className="h-4 w-4" />
                                </button>
                            </div>

                            {pendingDeliveries.length === 0 ? (
                                <EmptyState
                                    hasHistory={completedDeliveries.length > 0}
                                    onViewHistory={() => setShowHistory(true)}
                                />
                            ) : (
                                <div className="grid grid-cols-1 gap-4 md:gap-6">
                                    {pendingDeliveries.map((delivery) => (
                                        <DeliveryCard key={delivery.id} delivery={delivery} />
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Recent History - Mobile Scrollable */}
                        {completedDeliveries.length > 0 && (
                            <section className="space-y-6">
                                <h3 className="text-lg md:text-xl font-black text-slate-900 px-1 flex items-center gap-3">
                                    <div className="h-2 w-2 rounded-full bg-slate-300" />
                                    Histórico
                                </h3>
                                <div className="flex overflow-x-auto pb-4 gap-4 no-scrollbar -mx-6 px-6 md:mx-0 md:px-0 md:grid md:grid-cols-2">
                                    {completedDeliveries.slice(0, 4).map((delivery) => (
                                        <Card key={delivery.id} className="min-w-[280px] md:min-w-0 border-none bg-white shadow-soft hover:shadow-premium transition-all duration-300 rounded-[2rem] flex-shrink-0">
                                            <CardContent className="p-5 flex flex-col justify-between h-full">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div className="font-black text-slate-800 font-mono text-xs md:text-sm tracking-tighter">
                                                        {delivery.trackingNumber}
                                                    </div>
                                                    <div className="px-3 py-1 bg-slate-50 rounded-full text-[9px] font-black uppercase tracking-[0.15em] text-slate-400 border border-slate-100">
                                                        Retirada
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-wide">
                                                    <Clock className="h-3.5 w-3.5 text-slate-300" />
                                                    {delivery.deliveryDate ? new Date(delivery.deliveryDate).toLocaleDateString('pt-BR') : '-'} • {delivery.deliveryTime || '-'}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </section>
                        )}
                    </DashboardEntranceItem>

                    <DashboardEntranceItem className="lg:col-span-4 space-y-6">
                        {/* Condominium Stats */}
                        <CondominiumStats
                            stats={stats ? {
                                weeklyDeliveries: stats.condominiumStats.weeklyDeliveries,
                                avgPickupTimeFormatted: stats.condominiumStats.avgPickupTimeFormatted,
                                comparison: stats.comparison
                            } : null}
                            isLoading={statsLoading}
                        />

                        {/* Quick Validation Action - App Card Style */}
                        <section className="md:sticky md:top-28 space-y-6">
                            <Card className="border-none bg-slate-900 shadow-uplift rounded-[2.5rem] overflow-hidden">
                                <CardContent className="p-8 space-y-8 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-48 h-48 bg-primary/20 rounded-full blur-3xl" />

                                    <div className="space-y-2 relative z-10">
                                        <h2 className="text-2xl font-black text-white tracking-tight leading-tight">
                                            Está na portaria?
                                        </h2>
                                        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">
                                            Libere sua encomenda agora
                                        </p>
                                    </div>

                                    <form onSubmit={handleValidationSubmit} className="space-y-4 relative z-10">
                                        <div className="relative group">
                                            <Input
                                                value={validationCode}
                                                onChange={(e) => setValidationCode(e.target.value)}
                                                placeholder="Código CT-..."
                                                className="h-14 bg-white/5 border-white/10 text-white placeholder:text-slate-600 rounded-2xl font-mono text-center text-lg focus:ring-primary focus:border-primary/50 transition-all pr-12"
                                                disabled={isValidating}
                                            />
                                            <button
                                                type="button"
                                                onClick={handlePaste}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-xl transition-colors text-slate-500"
                                            >
                                                <ClipboardPaste className="h-5 w-5" />
                                            </button>
                                        </div>
                                        <Button
                                            type="submit"
                                            disabled={!validationCode.trim() || isValidating}
                                            className="w-full h-14 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black text-lg shadow-xl shadow-blue-900/40 transition-all tap-feedback"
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

                                    <div className="flex items-center gap-4 relative z-10">
                                        <div className="flex-1 h-px bg-white/10" />
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">ou</span>
                                        <div className="flex-1 h-px bg-white/10" />
                                    </div>

                                    <Button
                                        onClick={() => setShowScanner(true)}
                                        variant="outline"
                                        className="w-full h-14 bg-white/5 border-white/10 hover:bg-white/10 text-white rounded-2xl font-bold transition-all tap-feedback relative z-10"
                                    >
                                        <ScanLine className="h-5 w-5 mr-3" />
                                        Escanear QR Code
                                    </Button>
                                </CardContent>
                            </Card>

                            <div className="p-6 bg-blue-50/50 border border-blue-100/50 rounded-3xl space-y-3">
                                <div className="h-9 w-9 bg-blue-100 rounded-xl flex items-center justify-center">
                                    <AlertCircle className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                    <p className="font-black text-blue-900 text-[10px] uppercase tracking-widest mb-1">Dica Pro</p>
                                    <p className="text-blue-700/70 text-xs font-bold leading-relaxed">
                                        Mantenha seu app aberto na portaria para uma retirada ultra-rápida.
                                    </p>
                                </div>
                            </div>
                        </section>
                    </DashboardEntranceItem>
                </div>

                <AnimatePresence>
                    {showConfirmation && deliveryPreview && (
                        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 md:p-10">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
                                onClick={() => !isConfirming && setShowConfirmation(false)}
                            />

                            <motion.div
                                initial={{ y: '100%', opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: '100%', opacity: 0 }}
                                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                className="relative w-full max-w-lg bg-white border-none rounded-t-[3rem] sm:rounded-[3rem] shadow-2xl overflow-hidden"
                            >
                                <Card className="border-none shadow-none bg-transparent">
                                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-400" />

                                    <CardContent className="p-8 sm:p-10 space-y-8">
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Confirmação</h2>
                                                <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Verifique os dados abaixo</p>
                                            </div>
                                            <button onClick={() => setShowConfirmation(false)} disabled={isConfirming} className="p-3 bg-slate-50 text-slate-400 hover:text-slate-600 rounded-2xl transition-colors tap-feedback">
                                                <X className="h-6 w-6" />
                                            </button>
                                        </div>

                                        <div className="bg-slate-50/80 rounded-[2rem] p-6 md:p-8 space-y-6 border border-slate-100">
                                            <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                                                <div className="space-y-0.5">
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Rastreio</p>
                                                    <p className="font-bold text-slate-800 font-mono text-sm tracking-tight">{deliveryPreview.trackingNumber}</p>
                                                </div>
                                                <div className="space-y-0.5 text-right">
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Tamanho</p>
                                                    <p className="font-bold text-slate-800 text-sm tracking-tight">{sizeLabels[deliveryPreview.sizeType] || deliveryPreview.sizeType}</p>
                                                </div>
                                                <div className="space-y-0.5">
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Chegada</p>
                                                    <p className="font-bold text-slate-800 text-sm tracking-tight">{formatDate(deliveryPreview.arrivalDate)}</p>
                                                </div>
                                                <div className="space-y-0.5 text-right">
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Local</p>
                                                    <p className="font-bold text-slate-800 text-sm tracking-tight">Apt {deliveryPreview.apartment.number}</p>
                                                </div>
                                            </div>

                                            {deliveryPreview.notes && (
                                                <div className="pt-5 border-t border-slate-200">
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 mb-1">Anotação</p>
                                                    <p className="text-slate-500 font-medium italic text-sm leading-relaxed">"{deliveryPreview.notes}"</p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 flex gap-4">
                                            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                                            <p className="text-amber-900/80 text-[11px] md:text-xs font-bold leading-snug">
                                                Atenção: Ao confirmar, você declara que está com o pacote em mãos. Esta ação não pode ser desfeita.
                                            </p>
                                        </div>

                                        <div className="flex gap-4 pt-2">
                                            <Button
                                                variant="ghost"
                                                onClick={() => setShowConfirmation(false)}
                                                disabled={isConfirming}
                                                className="flex-1 h-14 rounded-2xl font-bold bg-slate-50 text-slate-600 hover:bg-slate-100 tap-feedback"
                                            >
                                                Cancelar
                                            </Button>
                                            <Button
                                                onClick={confirmPickup}
                                                disabled={isConfirming}
                                                className="flex-2 h-14 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black text-lg shadow-xl shadow-blue-100 transition-all tap-feedback"
                                            >
                                                {isConfirming ? (
                                                    <Loader2 className="h-6 w-6 animate-spin" />
                                                ) : (
                                                    'Confirmar'
                                                )}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {showScanner && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[110] bg-black flex flex-col"
                        >
                            <div className="p-6 flex justify-between items-center bg-black/40 backdrop-blur-md relative z-10">
                                <h3 className="text-white font-black uppercase tracking-[0.2em] text-sm">Escaneando...</h3>
                                <button onClick={() => setShowScanner(false)} className="p-3 bg-white/10 text-white rounded-2xl tap-feedback">
                                    <X className="h-6 w-6" />
                                </button>
                            </div>

                            <div className="flex-1 relative flex items-center justify-center">
                                <QRScanner
                                    onScanSuccess={handleScanSuccess}
                                    onScanError={(err: any) => console.error(err)}
                                    onClose={() => setShowScanner(false)}
                                />
                                {/* Overlay scan Frame */}
                                <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-12">
                                    <motion.div
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: 0.5 }}
                                        className="w-full aspect-square border-2 border-primary/50 relative"
                                    >
                                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary -mt-1 -ml-1" />
                                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary -mt-1 -mr-1" />
                                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary -mb-1 -ml-1" />
                                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary -mb-1 -mr-1" />

                                        {/* Scan laser animation */}
                                        <motion.div
                                            animate={{ top: ['0%', '100%', '0%'] }}
                                            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                                            className="absolute left-0 right-0 h-0.5 bg-primary/50 shadow-[0_0_15px_rgba(59,130,246,0.5)] z-20"
                                        />
                                    </motion.div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            {/* Premium Bottom Navigation Mobile */}
            <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden pb-safe-bottom">
                {/* Visual Blur background */}
                <div className="absolute inset-0 bg-white/80 backdrop-blur-2xl border-t border-slate-100 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]" />

                <div className="relative flex items-center justify-around h-20 px-4">
                    <button
                        onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); fetchDeliveries(); }}
                        className="flex flex-col items-center gap-1.5 px-6 tap-feedback group"
                    >
                        <div className="p-1 rounded-xl group-active:bg-slate-100 transition-colors">
                            <Home className="h-6 w-6 text-primary" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">Início</span>
                    </button>

                    {/* Scan Center Button */}
                    <div className="relative -mt-10">
                        <button
                            onClick={() => setShowScanner(true)}
                            className="bg-primary text-white p-4 rounded-3xl shadow-uplift shadow-primary/30 active:scale-90 transition-all tap-feedback"
                        >
                            <ScanLine className="h-8 w-8" />
                        </button>
                    </div>

                    <button
                        onClick={() => { document.getElementById('histórico')?.scrollIntoView({ behavior: 'smooth' }) }}
                        className="flex flex-col items-center gap-1.5 px-6 tap-feedback group"
                    >
                        <div className="p-1 rounded-xl group-active:bg-slate-100 transition-colors">
                            <Clock className="h-6 w-6 text-slate-400" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Histórico</span>
                    </button>
                </div>
            </div>

            {/* Bottom Credit - Hide on mobile to avoid overlap */}
            <footer className="hidden md:block py-12 text-center space-y-4">
                <div className="flex justify-center">
                    <Image
                        src="/logo.webp"
                        alt="Chegou Entrega"
                        width={140}
                        height={35}
                        quality={90}
                        className="h-10 w-auto opacity-30 grayscale hover:opacity-50 hover:grayscale-0 transition-all duration-500"
                    />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                    © 2026 Chegou Entrega • Sistema de Logística Premium
                </p>
            </footer>
        </DashboardEntrance>
    );
}
