import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering - don't pre-render during build
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// The Vercel scheduler calls GET. Both methods require CRON_SECRET.
export async function POST(request: NextRequest) {
  try {
    // Verificar autenticação do cron job
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      console.error('[TRIAL EXPIRATION CRON] CRON_SECRET not configured');
      return NextResponse.json(
        { error: 'Cron secret not configured' },
        { status: 500 }
      );
    }

    if (authHeader !== `Bearer ${cronSecret}`) {
      console.error('[TRIAL EXPIRATION CRON] Invalid authorization');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('[TRIAL EXPIRATION CRON] Starting trial expiration check...');

    // Calcular datas para 2 dias, 1 dia e hoje
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const threeDaysFromNow = new Date(today);
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    // Buscar subscriptions em trial que expiram em 2 dias, 1 dia ou hoje
    const expiringTrials = await prisma.subscription.findMany({
      where: {
        status: 'TRIAL',
        condominium: { active: true },
        currentPeriodEnd: {
          gte: today, // Expira hoje ou depois
          lt: threeDaysFromNow, // Mas antes de 3 dias
        },
      },
      include: {
        condominium: {
          include: {
            administrators: {
              where: { active: true },
              select: {
                name: true,
                email: true,
              },
              take: 1, // Pega apenas o primeiro admin ativo
            },
          },
        },
        plan: {
          select: {
            name: true,
          },
        },
      },
    });

    console.log(`[TRIAL EXPIRATION CRON] Found ${expiringTrials.length} trials expiring soon`);

    const results = {
      sent: 0,
      failed: 0,
      skipped: 0,
    };

    for (const subscription of expiringTrials) {
      if (!subscription.currentPeriodEnd) {
        console.log(`[TRIAL EXPIRATION CRON] Skipping subscription ${subscription.id} - no end date`);
        results.skipped++;
        continue;
      }

      const admin = subscription.condominium.administrators[0];
      if (!admin) {
        console.log(`[TRIAL EXPIRATION CRON] Skipping subscription ${subscription.id} - no admin found`);
        results.skipped++;
        continue;
      }

      // Calcular dias restantes
      const endDate = new Date(subscription.currentPeriodEnd);
      const endDateOnly = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
      const diffTime = endDateOnly.getTime() - today.getTime();
      const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Enviar apenas para 2 dias, 1 dia ou 0 dias (hoje)
      if (![0, 1, 2].includes(daysRemaining)) {
        console.log(`[TRIAL EXPIRATION CRON] Skipping subscription ${subscription.id} - ${daysRemaining} days remaining (not in alert range)`);
        results.skipped++;
        continue;
      }

      console.log(`[TRIAL EXPIRATION CRON] Sending alert to administrador - ${daysRemaining} days remaining`);

      try {
        // Dynamic import to prevent build-time analysis
        const { sendTrialExpirationEmail } = await import('@/lib/email');
        await sendTrialExpirationEmail({
          to: admin.email,
          adminName: admin.name,
          condominiumName: subscription.condominium.name,
          planName: subscription.plan.name,
          daysRemaining,
          trialEndDate: endDate.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          }),
        });

        results.sent++;
        console.log(`[TRIAL EXPIRATION CRON] Email sent successfully to administrador`);
      } catch (emailError) {
        results.failed++;
        console.error(`[TRIAL EXPIRATION CRON] Failed to send email to administrador:`, emailError);
      }
    }

    console.log('[TRIAL EXPIRATION CRON] Completed:', results);

    return NextResponse.json({
      success: true,
      message: 'Trial expiration check completed',
      results,
    });

  } catch (error) {
    console.error('[TRIAL EXPIRATION CRON] Error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',

      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
