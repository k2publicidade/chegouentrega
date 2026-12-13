import { NextRequest, NextResponse } from 'next/server';
import { resetMonthlyCounters } from '@/services/usage-tracking-service';

/**
 * Cron job para resetar contadores mensais
 *
 * Deve ser configurado para rodar no dia 1 de cada mês
 *
 * Vercel Cron: https://vercel.com/docs/cron-jobs
 * Adicione no vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/cron/reset-usage",
 *     "schedule": "0 0 1 * *"
 *   }]
 * }
 */
export async function GET(request: NextRequest) {
  try {
    // Validar autorização do cron
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    // Em produção, verificar secret do cron
    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('Starting monthly usage reset...');

    // Resetar contadores
    const result = await resetMonthlyCounters();

    console.log('Monthly usage reset completed successfully');

    return NextResponse.json({
      success: true,
      message: 'Monthly counters reset successfully',
      updatedCount: result.count,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error in monthly reset cron:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to reset monthly counters',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// Também aceitar POST para compatibilidade com diferentes cron services
export async function POST(request: NextRequest) {
  return GET(request);
}
