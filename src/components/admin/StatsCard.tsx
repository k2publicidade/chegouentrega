'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MiniChart } from '@/components/shared/Chart';
import { ArrowUpIcon, ArrowDownIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: number | string;
  icon?: React.ReactNode;
  description?: string;
  trend?: {
    value: number;
    label: string;
    isPositive?: boolean;
  };
  chartData?: Array<{ name: string; value: number }>;
  chartColor?: string;
  className?: string;
}

export function StatsCard({
  title,
  value,
  icon,
  description,
  trend,
  chartData,
  chartColor = 'hsl(var(--primary))',
  className,
}: StatsCardProps) {
  return (
    <Card
      className={cn(
        'transition-smooth hover:shadow-md border-border/50',
        className
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon && (
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            {icon}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-baseline justify-between">
          <div className="text-3xl font-bold tracking-tight">{value}</div>
          {trend && (
            <div
              className={cn(
                'flex items-center gap-1 text-xs font-medium',
                trend.isPositive !== false
                  ? 'text-green-600'
                  : 'text-red-600'
              )}
            >
              {trend.isPositive !== false ? (
                <ArrowUpIcon className="h-3 w-3" />
              ) : (
                <ArrowDownIcon className="h-3 w-3" />
              )}
              <span>{trend.value}%</span>
            </div>
          )}
        </div>

        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}

        {trend?.label && (
          <p className="text-xs text-muted-foreground">
            {trend.label}
          </p>
        )}

        {chartData && chartData.length > 0 && (
          <div className="pt-2 -mb-2">
            <MiniChart
              data={chartData}
              color={chartColor}
              type="area"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
