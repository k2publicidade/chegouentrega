"use client";

import { useState, useEffect, useCallback } from 'react';
import { formatDateBR, formatApartment } from '@/lib/utils';
import { StatusBadge } from '@/components/shared/StatusBadge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
    Package,
    RefreshCw,
    TrendingUp,
    ChevronRight,
    Search
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdminDashboardRealTimeProps {
    initialDeliveries: any[];
}

export function AdminDashboardRealTime({ initialDeliveries }: AdminDashboardRealTimeProps) {
    const [recentDeliveries, setRecentDeliveries] = useState(initialDeliveries);
    const [isPolling, setIsPolling] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
    const [isUpdating, setIsUpdating] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            const deliveriesRes = await fetch('/admin/api/deliveries');
            const deliveriesResult = await deliveriesRes.json();

            if (deliveriesResult.success && deliveriesResult.data) {
                setRecentDeliveries(deliveriesResult.data.slice(0, 10));
            }

            setLastUpdated(new Date());
        } catch (error) {
            console.error('Error polling dashboard data:', error);
        }
    }, []);

    useEffect(() => {
        if (!isPolling) return;

        const intervalId = setInterval(fetchData, 10000); // 10s poll
        return () => clearInterval(intervalId);
    }, [isPolling, fetchData]);

    const handleManualRefresh = async () => {
        setIsUpdating(true);
        await fetchData();
        setIsUpdating(false);
    };

    return (
        <div className="space-y-6">
            {/* Real-time Status & Controls */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-3xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "h-2.5 w-2.5 rounded-full transition-all duration-500",
                        isPolling ? "bg-green-500 animate-pulse" : "bg-slate-300"
                    )} />
                    <div>
                        <p className="text-xs font-black text-slate-900 uppercase tracking-wider leading-none">
                            {isPolling ? 'Monitoramento Ativo' : 'Monitoramento Pausado'}
                        </p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                            Atualizado às {lastUpdated.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                        onClick={() => setIsPolling(!isPolling)}
                        className={cn(
                            "flex-1 sm:flex-none px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all tap-feedback",
                            isPolling
                                ? "bg-white text-slate-500 border border-slate-200 hover:bg-slate-100"
                                : "bg-blue-600 text-white shadow-premium shadow-blue-100"
                        )}
                    >
                        {isPolling ? 'Pausar' : 'Ativar'}
                    </button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 bg-white rounded-xl border border-slate-200 tap-feedback"
                        onClick={handleManualRefresh}
                        disabled={isUpdating}
                    >
                        <RefreshCw className={cn("h-4 w-4 text-slate-500", isUpdating && "animate-spin")} />
                    </Button>
                </div>
            </div>

            {/* Recent Deliveries List */}
            <div className="space-y-3">
                {recentDeliveries.length === 0 ? (
                    <div className="text-center py-16 px-6 bg-slate-50/50 rounded-[2rem] border border-dashed border-slate-200">
                        <div className="h-16 w-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-soft">
                            <Package className="h-8 w-8 text-slate-200" />
                        </div>
                        <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Nenhuma entrega hoje</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3">
                        {recentDeliveries.map((delivery) => (
                            <Link
                                key={delivery.id}
                                href={`/admin/deliveries/${delivery.id}`}
                                className="group block"
                            >
                                <div className="flex items-center justify-between p-5 bg-white border border-slate-50 rounded-2xl hover:border-blue-100 hover:shadow-premium transition-all duration-300 tap-feedback">
                                    <div className="flex items-center gap-4 min-w-0">
                                        <div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                                            <Package className="h-5 w-5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-black text-slate-900 truncate">
                                                {delivery.trackingNumber}
                                            </p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate mt-0.5">
                                                Apt {delivery.apartment.number}
                                                {delivery.apartment.block && ` • Bloco ${delivery.apartment.block}`}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 shrink-0">
                                        <div className="hidden sm:block text-right">
                                            <p className="text-[10px] font-black text-slate-900 uppercase tracking-wider">
                                                {new Date(delivery.arrivalDate).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                {new Date(delivery.arrivalDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                                            </p>
                                        </div>
                                        <StatusBadge status={delivery.status} />
                                        <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-blue-400 transition-colors" />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            <Button
                variant="ghost"
                className="w-full py-6 rounded-[1.5rem] border border-slate-100 text-slate-500 font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 tap-feedback"
                asChild
            >
                <Link href="/admin/deliveries">
                    Ver Histórico Completo
                </Link>
            </Button>
        </div>
    );
}
