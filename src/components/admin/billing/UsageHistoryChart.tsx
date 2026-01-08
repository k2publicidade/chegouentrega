'use client';

import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface UsageDataPoint {
  month: string;
  apartments: number;
  admins: number;
  deliveries: number;
  recordedAt: Date;
}

interface UsageHistoryChartProps {
  data: UsageDataPoint[];
  maxApartments: number;
  maxAdmins: number;
  className?: string;
}

export function UsageHistoryChart({
  data,
  maxApartments,
  maxAdmins,
  className,
}: UsageHistoryChartProps) {
  // Format data for chart
  const chartData = useMemo(() => {
    return data
      .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())
      .map((point) => ({
        month: format(new Date(point.recordedAt), 'MMM/yy', { locale: ptBR }),
        Apartamentos: point.apartments,
        Administradores: point.admins,
        Entregas: point.deliveries,
      }));
  }, [data]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (data.length === 0) return null;

    const latest = data[data.length - 1];
    const oldest = data[0];

    return {
      apartmentGrowth: latest.apartments - oldest.apartments,
      adminGrowth: latest.admins - oldest.admins,
      totalDeliveries: data.reduce((sum, point) => sum + point.deliveries, 0),
      avgDeliveries: Math.round(
        data.reduce((sum, point) => sum + point.deliveries, 0) / data.length
      ),
    };
  }, [data]);

  if (data.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Dados de histórico ainda não disponíveis</p>
            <p className="text-sm mt-2">
              O histórico será registrado mensalmente após o primeiro mês de uso
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Histórico de Uso
            </CardTitle>
            <CardDescription>
              Últimos {data.length} {data.length === 1 ? 'mês' : 'meses'} de atividade
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-lg border bg-card p-4">
              <p className="text-xs text-muted-foreground">Crescimento</p>
              <p className="text-2xl font-bold">
                {stats.apartmentGrowth >= 0 ? '+' : ''}
                {stats.apartmentGrowth}
              </p>
              <p className="text-xs text-muted-foreground">apartamentos</p>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <p className="text-xs text-muted-foreground">Novos Admins</p>
              <p className="text-2xl font-bold">
                {stats.adminGrowth >= 0 ? '+' : ''}
                {stats.adminGrowth}
              </p>
              <p className="text-xs text-muted-foreground">administradores</p>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <p className="text-xs text-muted-foreground">Total Entregas</p>
              <p className="text-2xl font-bold">{stats.totalDeliveries}</p>
              <p className="text-xs text-muted-foreground">no período</p>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <p className="text-xs text-muted-foreground">Média Mensal</p>
              <p className="text-2xl font-bold">{stats.avgDeliveries}</p>
              <p className="text-xs text-muted-foreground">entregas/mês</p>
            </div>
          </div>
        )}

        {/* Chart */}
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-semibold mb-4">Apartamentos & Administradores</h4>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorApartments" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="colorAdmins" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="month"
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                />
                <YAxis className="text-xs" tick={{ fill: 'currentColor' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                {maxApartments !== -1 && (
                  <ReferenceLine
                    y={maxApartments}
                    stroke="#3b82f6"
                    strokeDasharray="3 3"
                    label={{
                      value: `Limite: ${maxApartments}`,
                      position: 'insideTopRight',
                      fill: '#3b82f6',
                      fontSize: 12,
                    }}
                  />
                )}
                {maxAdmins !== -1 && (
                  <ReferenceLine
                    y={maxAdmins}
                    stroke="#8b5cf6"
                    strokeDasharray="3 3"
                    label={{
                      value: `Limite: ${maxAdmins}`,
                      position: 'insideBottomRight',
                      fill: '#8b5cf6',
                      fontSize: 12,
                    }}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="Apartamentos"
                  stroke="#3b82f6"
                  fillOpacity={1}
                  fill="url(#colorApartments)"
                />
                <Area
                  type="monotone"
                  dataKey="Administradores"
                  stroke="#8b5cf6"
                  fillOpacity={1}
                  fill="url(#colorAdmins)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4">Entregas Mensais</h4>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorDeliveries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="month"
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                />
                <YAxis className="text-xs" tick={{ fill: 'currentColor' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Entregas"
                  stroke="#10b981"
                  fillOpacity={1}
                  fill="url(#colorDeliveries)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Data Table */}
        <div className="rounded-lg border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="text-left p-3 font-semibold">Mês</th>
                  <th className="text-right p-3 font-semibold">Apartamentos</th>
                  <th className="text-right p-3 font-semibold">Admins</th>
                  <th className="text-right p-3 font-semibold">Entregas</th>
                </tr>
              </thead>
              <tbody>
                {data
                  .slice()
                  .reverse()
                  .map((point, index) => (
                    <tr key={index} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="p-3">
                        {format(new Date(point.recordedAt), 'MMMM yyyy', {
                          locale: ptBR,
                        })}
                      </td>
                      <td className="text-right p-3 font-medium">{point.apartments}</td>
                      <td className="text-right p-3 font-medium">{point.admins}</td>
                      <td className="text-right p-3 font-medium">{point.deliveries}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
