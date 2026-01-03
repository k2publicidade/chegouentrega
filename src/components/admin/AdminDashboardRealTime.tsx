'use client';

import { useState, useEffect, useCallback } from 'react';
import { StatsCard } from '@/components/admin/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Chart } from '@/components/shared/Chart';
import { formatDateBR, formatApartment } from '@/lib/utils';
import { StatusBadge } from '@/components/shared/StatusBadge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
    Package,
    Clock,
    CheckCircle2,
    TrendingUp,
    Calendar,
    RefreshCw,
    AlertCircle
} from 'lucide-react';

interface AdminDashboardRealTimeProps {
    initialStats: {
        total: number;
        pending: number;
        delivered: number;
        pickedUp: number;
        todayCount: number;
        deliveriesByDay: { name: string; value: number }[];
    };
    initialRecentDeliveries: any[];
}

export function AdminDashboardRealTime({ initialStats, initialRecentDeliveries }: AdminDashboardRealTimeProps) {
    const [stats, setStats] = useState(initialStats);
    const [recentDeliveries, setRecentDeliveries] = useState(initialRecentDeliveries);
    const [isPolling, setIsPolling] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
    const [isUpdating, setIsUpdating] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            // Fetch stats and deliveries in parallel
            const [statsRes, deliveriesRes] = await Promise.all([
                fetch('/admin/api/deliveries/stats'),
                fetch('/admin/api/deliveries')
            ]);

            const statsResult = await statsRes.json();
            const deliveriesResult = await deliveriesRes.json();

            if (statsResult.success && statsResult.data) {
                // The stats API returns a slightly different structure than what we need for the chart,
                // but for now let's update the main counts.
                // We'll keep the initial deliveriesByDay as it's harder to calculate client-side without more data.
                setStats(prev => ({
                    ...prev,
                    total: statsResult.data.total,
                    pending: statsResult.data.pending,
                    delivered: statsResult.data.delivered,
                    pickedUp: statsResult.data.pickedUp,
                    todayCount: statsResult.data.todayCount,
                }));
            }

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

        const intervalId = setInterval(fetchData, 5000);
        return () => clearInterval(intervalId);
    }, [isPolling, fetchData]);

    const handleManualRefresh = async () => {
        setIsUpdating(true);
        await fetchData();
        setIsUpdating(false);
    };

    // Helper for mock trends (simulated visual activity)
    const generateMockTrend = (baseValue: number) => {
        return Array.from({ length: 7 }, (_, i) => ({
            name: `D${i + 1}`,
            value: Math.max(0, baseValue + Math.floor(Math.random() * 20 - 10)),
        }));
    };

    return (
        <div className="space-y-6">
            {/* Real-time Status Header */}
            <div className="flex items-center justify-between bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-slate-100 shadow-sm mb-6">
                <div className="flex items-center gap-3">
                    <div className={`h-3 w-3 rounded-full ${isPolling ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`} />
                    <div>
                        <p className="text-sm font-bold text-slate-900 leading-none">
                            {isPolling ? 'Monitoramento em Tempo Real Ativo' : 'Auto-atualização Pausada'}
                        </p>
                        <p className="text-[10px] text-slate-500 font-medium mt-1">
                            Última verificação: {lastUpdated.toLocaleTimeString('pt-BR')}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsPolling(!isPolling)}
                        className={`text-xs font-bold rounded-xl ${isPolling ? 'text-slate-500 hover:bg-slate-100' : 'text-primary bg-primary/5 hover:bg-primary/10'}`}
                    >
                        {isPolling ? 'Pausar' : 'Ativar Auto-refresh'}
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 rounded-xl border-slate-200"
                        onClick={handleManualRefresh}
                        disabled={isUpdating}
                    >
                        <RefreshCw className={`h-3.5 w-3.5 ${isUpdating ? 'animate-spin' : ''}`} />
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard
                    title="Total de Entregas"
                    value={stats.total}
                    icon={<Package className="h-4 w-4" />}
                    trend={{ value: 12, label: '+12% vs mês anterior', isPositive: true }}
                    chartData={generateMockTrend(stats.total)}
                />
                <StatsCard
                    title="Pendentes"
                    value={stats.pending}
                    icon={<Clock className="h-4 w-4" />}
                    trend={{ value: 8, label: '+8% vs semana anterior', isPositive: true }}
                    chartData={generateMockTrend(stats.pending)}
                    chartColor="hsl(var(--chart-2))"
                />
                <StatsCard
                    title="Entregues Hoje"
                    value={stats.todayCount}
                    icon={<TrendingUp className="h-4 w-4" />}
                    trend={{ value: 5, label: '+5% vs ontem', isPositive: true }}
                    chartData={generateMockTrend(stats.todayCount)}
                    chartColor="hsl(var(--chart-3))"
                />
                <StatsCard
                    title="Retiradas"
                    value={stats.pickedUp}
                    icon={<CheckCircle2 className="h-4 w-4" />}
                    trend={{ value: 15, label: '+15% vs mês anterior', isPositive: true }}
                    chartData={generateMockTrend(stats.pickedUp)}
                    chartColor="hsl(var(--chart-4))"
                />
            </div>

            {/* Deliveries Chart */}
            <Card className="transition-smooth hover:shadow-md">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Entregas dos Últimos 7 Dias</CardTitle>
                            <CardDescription>Tendência de entregas recebidas</CardDescription>
                        </div>
                        <Calendar className="h-5 w-5 text-muted-foreground" />
                    </div>
                </CardHeader>
                <CardContent>
                    <Chart
                        data={stats.deliveriesByDay}
                        type="area"
                        height={250}
                        color="hsl(var(--primary))"
                        gradient={true}
                        showGrid={true}
                    />
                </CardContent>
            </Card>

            {/* Recent Deliveries List */}
            <Card className="transition-smooth hover:shadow-md">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Entregas Recentes</CardTitle>
                            <CardDescription>Últimas 10 entregas registradas no sistema</CardDescription>
                        </div>
                        <Link href="/admin/deliveries">
                            <Button variant="outline" size="sm">Ver todas</Button>
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    {recentDeliveries.length === 0 ? (
                        <div className="text-center py-12">
                            <Package className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
                            <p className="text-sm text-muted-foreground">Nenhuma entrega registrada ainda.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {recentDeliveries.map((delivery, index) => (
                                <div
                                    key={delivery.id}
                                    className="flex items-center justify-between border-b border-border/50 last:border-0 pb-3 last:pb-0"
                                >
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium">{delivery.trackingNumber}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatApartment(delivery.apartment.number, delivery.apartment.block)}
                                            {delivery.apartment.residentName && <> • {delivery.apartment.residentName}</>}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs text-muted-foreground">
                                            {formatDateBR(new Date(delivery.arrivalDate))}
                                        </span>
                                        <StatusBadge status={delivery.status} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
