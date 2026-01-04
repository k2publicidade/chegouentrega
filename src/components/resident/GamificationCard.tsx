'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Trophy, Zap, Target, TrendingUp } from 'lucide-react';

interface GamificationCardProps {
  stats: {
    totalPickups: number;
    fastestPickupFormatted: string;
    currentStreak: number;
    badge: string;
    badgeName: string;
    nextBadge?: {
      name: string;
      progress: number;
      target: number;
    };
  } | null;
  isLoading?: boolean;
}

export function GamificationCard({ stats, isLoading }: GamificationCardProps) {
  if (isLoading) {
    return (
      <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white overflow-hidden">
        <CardContent className="p-6">
          <div className="animate-pulse flex items-center justify-between">
            <div className="space-y-3">
              <div className="h-8 w-48 bg-white/20 rounded"></div>
              <div className="h-4 w-32 bg-white/20 rounded"></div>
              <div className="flex gap-2 mt-3">
                <div className="h-6 w-24 bg-white/20 rounded-full"></div>
                <div className="h-6 w-24 bg-white/20 rounded-full"></div>
              </div>
            </div>
            <div className="h-16 w-16 bg-white/20 rounded-full"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold mb-1">
                Comece sua jornada!
              </h3>
              <p className="text-purple-100 text-sm">
                Retire sua primeira entrega para comecar a ganhar badges
              </p>
            </div>
            <div className="text-5xl">📦</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white overflow-hidden relative">
      {/* Decoração de fundo */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

      <CardContent className="p-6 relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Trophy className="h-5 w-5" />
              <span className="text-purple-100 text-sm">{stats.badgeName}</span>
            </div>
            <h3 className="text-2xl font-bold mb-1">
              Recorde: {stats.fastestPickupFormatted}
            </h3>
            <p className="text-purple-100 text-sm">
              Tempo mais rapido de retirada
            </p>

            {/* Estatísticas em badges */}
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="bg-white/20 px-3 py-1 rounded-full text-xs flex items-center gap-1">
                <Zap className="h-3 w-3" />
                {stats.totalPickups} retiradas
              </span>
              {stats.currentStreak > 0 && (
                <span className="bg-white/20 px-3 py-1 rounded-full text-xs flex items-center gap-1">
                  <Target className="h-3 w-3" />
                  {stats.currentStreak} dias seguidos
                </span>
              )}
            </div>
          </div>

          {/* Badge grande */}
          <div className="text-5xl">{stats.badge}</div>
        </div>

        {/* Progress bar para próximo badge */}
        {stats.nextBadge && (
          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1">
              <span className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                Proximo: {stats.nextBadge.name}
              </span>
              <span>{stats.nextBadge.progress}/{stats.nextBadge.target}</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-500"
                style={{ width: `${(stats.nextBadge.progress / stats.nextBadge.target) * 100}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
