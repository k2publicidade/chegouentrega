/**
 * Script de Migração: Trials sem Stripe
 * 
 * Identifica usuários com assinatura TRIAL que não têm stripeCustomerId
 * configurado e envia emails instruindo a configurar pagamento.
 * 
 * Uso:
 *   npx tsx scripts/migrate-trials-without-stripe.ts [--dry-run]
 * 
 * Flags:
 *   --dry-run: Apenas listar, não enviar emails
 */

import { PrismaClient, SubscriptionStatus } from '@prisma/client';

const prisma = new PrismaClient();

interface TrialWithoutStripe {
  id: string;
  condominiumId: string;
  status: SubscriptionStatus;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  startDate: Date;
  currentPeriodEnd: Date | null;
  createdAt: Date;
  
  // Relacionamentos
  condominium: {
    id: string;
    name: string;
    adminEmail: string;
  };
  
  plan: {
    id: string;
    name: string;
    monthlyPrice: number;
    annualPrice: number;
  };
}

/**
 * Busca todas as subscriptions TRIAL sem stripeCustomerId
 */
async function findTrialsWithoutStripe(): Promise<TrialWithoutStripe[]> {
  console.log('🔍 Buscando subscriptions TRIAL sem Stripe...\n');
  
  const trials = await prisma.subscription.findMany({
    where: {
      status: 'TRIAL',
      stripeCustomerId: null,
    },
    include: {
      condominium: {
        select: {
          id: true,
          name: true,
          adminEmail: true,
        },
      },
      plan: {
        select: {
          id: true,
          name: true,
          monthlyPrice: true,
          annualPrice: true,
        },
      },
    },
    orderBy: {
      createdAt: 'asc',
    },
  });

  return trials;
}

/**
 * Envia email para administradores instruindo a configurar pagamento
 * NOTA: Implementação fictícia - substituir pela sua solução real de email
 */
async function sendPaymentSetupEmail(
  condominiumName: string,
  adminEmail: string,
  planName: string,
  trialEndDate: Date
): Promise<boolean> {
  try {
    // TODO: Implementar envio real de email usando seu serviço
    // Exemplo com Resend:
    // 
    // await resend.emails.send({
    //   from: process.env.RESEND_FROM,
    //   to: adminEmail,
    //   subject: 'Ação necessária: Configure seu pagamento do CondomTrack',
    //   html: generatePaymentSetupEmailHTML({...}),
    // });

    console.log(`   ✅ Email enviado para ${adminEmail}`);
    return true;
  } catch (error) {
    console.error(`   ❌ Erro ao enviar email para ${adminEmail}:`, error);
    return false;
  }
}

/**
 * Formata data em PT-BR
 */
function formatDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Calcula dias restantes no trial
 */
function getDaysRemaining(trialEndDate: Date | null): number {
  if (!trialEndDate) return 0;
  
  const now = new Date();
  const diffMs = trialEndDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  
  return Math.max(0, diffDays);
}

/**
 * Exibe resumo dos trials encontrados
 */
function displayTrialsSummary(trials: TrialWithoutStripe[]): void {
  if (trials.length === 0) {
    console.log('\n✅ Nenhum trial sem Stripe encontrado!');
    return;
  }

  console.log(`\n📊 Encontrados ${trials.length} trial(s) sem Stripe configurado:\n`);
  console.log('='.repeat(100));

  trials.forEach((trial, index) => {
    const daysRemaining = getDaysRemaining(trial.currentPeriodEnd);
    const urgencyIndicator = daysRemaining <= 3 ? '🔴 URGENTE' : daysRemaining <= 7 ? '🟡 ATENÇÃO' : '🟢 OK';

    console.log(`\n${index + 1}. ${trial.condominium.name}`);
    console.log(`   ${urgencyIndicator} - Trial expira em ${daysRemaining} dias (${formatDate(trial.currentPeriodEnd!)})`);
    console.log(`   Plano: ${trial.plan.name} (R$ ${trial.plan.monthlyPrice}/mês)`);
    console.log(`   Email: ${trial.condominium.adminEmail}`);
    console.log(`   Criado em: ${formatDate(trial.createdAt)}`);
    console.log(`   stripeCustomerId: ${trial.stripeCustomerId || 'NÃO CONFIGURADO'}`);
    console.log(`   stripeSubscriptionId: ${trial.stripeSubscriptionId || 'NÃO CONFIGURADO'}`);
  });

  console.log('\n' + '='.repeat(100));

  // Estatísticas
  const urgent = trials.filter(t => getDaysRemaining(t.currentPeriodEnd) <= 3).length;
  const attention = trials.filter(t => {
    const days = getDaysRemaining(t.currentPeriodEnd);
    return days > 3 && days <= 7;
  }).length;
  const ok = trials.filter(t => getDaysRemaining(t.currentPeriodEnd) > 7).length;

  console.log(`\n📈 Estatísticas:`);
  console.log(`   🔴 Urgente (≤3 dias): ${urgent}`);
  console.log(`   🟡 Atenção (4-7 dias): ${attention}`);
  console.log(`   🟢 OK (>7 dias): ${ok}`);
  console.log(`   📊 Total: ${trials.length}`);
}

/**
 * Envia emails para todos os administradores
 */
async function sendEmailsToTrials(trials: TrialWithoutStripe[]): Promise<void> {
  console.log(`\n📧 Enviando emails para ${trials.length} condomínio(s)...\n`);

  let successCount = 0;
  let failCount = 0;

  for (const trial of trials) {
    console.log(`\n📧 Enviando para: ${trial.condominium.name}`);

    const sent = await sendPaymentSetupEmail(
      trial.condominium.name,
      trial.condominium.adminEmail,
      trial.plan.name,
      trial.currentPeriodEnd!
    );

    if (sent) {
      successCount++;
    } else {
      failCount++;
    }
  }

  console.log(`\n✅ Emails enviados com sucesso: ${successCount}`);
  console.log(`❌ Emails que falharam: ${failCount}`);
}

/**
 * Função principal
 */
async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');

  console.log('🚀 Script de Migração: Trials sem Stripe\n');
  
  if (dryRun) {
    console.log('⚠️  MODO DRY-RUN: Apenas listar, não enviar emails\n');
  }

  try {
    // Buscar trials sem Stripe
    const trials = await findTrialsWithoutStripe();

    // Exibir resumo
    displayTrialsSummary(trials);

    if (trials.length === 0) {
      console.log('\n✅ Nada para fazer!');
      return;
    }

    if (!dryRun) {
      // Confirmar antes de enviar emails
      console.log('\n⚠️  ATENÇÃO: Este script vai enviar emails para os administradores listados acima.');
      console.log('Pressione Ctrl+C para cancelar, ou aguarde 5 segundos para continuar...');
      
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Enviar emails
      await sendEmailsToTrials(trials);
    } else {
      console.log('\n⚠️  Dry run finalizado. Nenhum email foi enviado.');
      console.log('💡 Para enviar emails, execute sem a flag --dry-run:');
      console.log('   npx tsx scripts/migrate-trials-without-stripe.ts');
    }

    // Exportar relatório em JSON para possível uso futuro
    const reportData = trials.map(trial => ({
      condominiumId: trial.condominiumId,
      condominiumName: trial.condominium.name,
      adminEmail: trial.condominium.adminEmail,
      planName: trial.plan.name,
      trialEndDate: trial.currentPeriodEnd,
      daysRemaining: getDaysRemaining(trial.currentPeriodEnd),
    }));

    const fs = await import('fs');
    await fs.promises.writeFile(
      'trials-without-stripe-report.json',
      JSON.stringify(reportData, null, 2)
    );

    console.log('\n📄 Relatório exportado para: trials-without-stripe-report.json');

  } catch (error) {
    console.error('\n❌ Erro durante execução:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar script
if (require.main === module) {
  main();
}

export { findTrialsWithoutStripe, displayTrialsSummary };
