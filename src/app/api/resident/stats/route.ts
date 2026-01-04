import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';

// Helper para calcular tempo de retirada em minutos
function calculatePickupTime(arrivalDate: Date, deliveryDate: Date): number {
  return Math.round((deliveryDate.getTime() - arrivalDate.getTime()) / (1000 * 60));
}

// Helper para calcular badge baseado nas estatísticas
function calculateBadge(stats: {
  totalPickups: number;
  fastestPickup: number | null;
  currentStreak: number;
}): { emoji: string; name: string; nextBadge?: { name: string; progress: number; target: number } } {
  // Badges baseados em total de retiradas
  if (stats.totalPickups >= 100) {
    return { emoji: '👑', name: 'Lenda das Entregas' };
  }
  if (stats.totalPickups >= 50) {
    return {
      emoji: '🏆',
      name: 'Mestre Coletor',
      nextBadge: { name: 'Lenda das Entregas', progress: stats.totalPickups, target: 100 }
    };
  }
  if (stats.totalPickups >= 25) {
    return {
      emoji: '⭐',
      name: 'Coletor Experiente',
      nextBadge: { name: 'Mestre Coletor', progress: stats.totalPickups, target: 50 }
    };
  }
  if (stats.totalPickups >= 10) {
    return {
      emoji: '🎯',
      name: 'Coletor Ativo',
      nextBadge: { name: 'Coletor Experiente', progress: stats.totalPickups, target: 25 }
    };
  }
  if (stats.totalPickups >= 5) {
    return {
      emoji: '📦',
      name: 'Iniciante',
      nextBadge: { name: 'Coletor Ativo', progress: stats.totalPickups, target: 10 }
    };
  }

  return {
    emoji: '🆕',
    name: 'Novato',
    nextBadge: { name: 'Iniciante', progress: stats.totalPickups, target: 5 }
  };
}

// Helper para formatar tempo
function formatTime(minutes: number | null): string {
  if (!minutes) return '-';
  if (minutes < 60) return `${minutes}min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours < 24) return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h`;
}

export async function GET(request: NextRequest) {
  try {
    // Verificar sessão do residente
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('resident_session');

    if (!sessionCookie) {
      return NextResponse.json(
        { success: false, error: 'Nao autenticado' },
        { status: 401 }
      );
    }

    // Decodificar sessão
    let session;
    try {
      session = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
    } catch {
      return NextResponse.json(
        { success: false, error: 'Sessao invalida' },
        { status: 401 }
      );
    }

    const { apartmentId, condominiumId } = session;

    // Buscar ou criar stats do apartamento
    let stats = await prisma.residentStats.findUnique({
      where: { apartmentId }
    });

    if (!stats) {
      // Criar stats iniciais
      stats = await prisma.residentStats.create({
        data: { apartmentId }
      });
    }

    // Calcular estatísticas em tempo real baseadas nas entregas
    const deliveries = await prisma.delivery.findMany({
      where: {
        apartmentId,
        status: 'PICKED_UP'
      },
      select: {
        arrivalDate: true,
        deliveryDate: true,
      },
      orderBy: { deliveryDate: 'desc' }
    });

    // Calcular estatísticas
    let fastestPickup: number | null = null;
    let totalPickupTime = 0;
    let validPickups = 0;

    for (const delivery of deliveries) {
      if (delivery.deliveryDate) {
        const pickupTime = calculatePickupTime(delivery.arrivalDate, delivery.deliveryDate);
        if (pickupTime > 0) {
          validPickups++;
          totalPickupTime += pickupTime;
          if (fastestPickup === null || pickupTime < fastestPickup) {
            fastestPickup = pickupTime;
          }
        }
      }
    }

    const avgPickupTime = validPickups > 0 ? Math.round(totalPickupTime / validPickups) : null;
    const totalPickups = deliveries.length;

    // Atualizar stats no banco se mudou
    if (stats.totalPickups !== totalPickups || stats.fastestPickup !== fastestPickup) {
      stats = await prisma.residentStats.update({
        where: { apartmentId },
        data: {
          totalPickups,
          fastestPickup,
          avgPickupTime,
          lastPickupDate: deliveries[0]?.deliveryDate || null
        }
      });
    }

    // Buscar stats do condomínio para comparação
    const condominiumDeliveries = await prisma.delivery.findMany({
      where: {
        condominiumId,
        status: 'PICKED_UP',
        deliveryDate: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // última semana
        }
      },
      select: {
        arrivalDate: true,
        deliveryDate: true,
      }
    });

    let condoAvgPickupTime: number | null = null;
    if (condominiumDeliveries.length > 0) {
      let condoTotalTime = 0;
      let condoValidPickups = 0;
      for (const d of condominiumDeliveries) {
        if (d.deliveryDate) {
          const time = calculatePickupTime(d.arrivalDate, d.deliveryDate);
          if (time > 0) {
            condoTotalTime += time;
            condoValidPickups++;
          }
        }
      }
      if (condoValidPickups > 0) {
        condoAvgPickupTime = Math.round(condoTotalTime / condoValidPickups);
      }
    }

    // Buscar total de entregas da semana no condomínio
    const weeklyDeliveries = await prisma.delivery.count({
      where: {
        condominiumId,
        arrivalDate: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      }
    });

    // Calcular badge
    const badge = calculateBadge({
      totalPickups: stats.totalPickups,
      fastestPickup: stats.fastestPickup,
      currentStreak: stats.currentStreak
    });

    // Calcular comparação com média do condomínio
    let comparison: string | null = null;
    if (avgPickupTime && condoAvgPickupTime && condoAvgPickupTime > 0) {
      const diff = ((condoAvgPickupTime - avgPickupTime) / condoAvgPickupTime) * 100;
      if (diff > 0) {
        comparison = `${Math.round(diff)}% mais rapido que a media!`;
      } else if (diff < -10) {
        comparison = `Tente retirar mais rapido!`;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        // Estatísticas pessoais
        totalPickups: stats.totalPickups,
        fastestPickup: stats.fastestPickup,
        fastestPickupFormatted: formatTime(stats.fastestPickup),
        avgPickupTime: avgPickupTime,
        avgPickupTimeFormatted: formatTime(avgPickupTime),
        currentStreak: stats.currentStreak,
        longestStreak: stats.longestStreak,
        lastPickupDate: stats.lastPickupDate,

        // Badge
        badge: badge.emoji,
        badgeName: badge.name,
        nextBadge: badge.nextBadge,

        // Estatísticas do condomínio
        condominiumStats: {
          weeklyDeliveries,
          avgPickupTime: condoAvgPickupTime,
          avgPickupTimeFormatted: formatTime(condoAvgPickupTime),
        },

        // Comparação
        comparison
      }
    });
  } catch (error: any) {
    console.error('Stats API error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao buscar estatisticas' },
      { status: 500 }
    );
  }
}
