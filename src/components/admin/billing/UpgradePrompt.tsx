'use client';

import Link from 'next/link';
import { ArrowRight, Crown, Zap, TrendingUp, Package } from 'lucide-react';

interface UpgradePromptProps {
  planName: string;
  deliveryCount?: number;
  planLimit?: number;
  isNearLimit?: boolean;
}

export function UpgradePrompt({
  planName,
  deliveryCount = 0,
  planLimit,
  isNearLimit = false,
}: UpgradePromptProps) {
  // Se não está próximo do limite e não é plano básico, não mostrar
  const isBasicPlan = planName.toLowerCase().includes('basic') || planName.toLowerCase().includes('básico');

  if (!isNearLimit && !isBasicPlan) {
    return null;
  }

  // Calcular porcentagem de uso
  const usagePercentage = planLimit ? Math.round((deliveryCount / planLimit) * 100) : 0;

  // Determinar tipo de prompt baseado no contexto
  const getPromptType = () => {
    if (isNearLimit && usagePercentage >= 90) {
      return 'limit-critical';
    }
    if (isNearLimit && usagePercentage >= 75) {
      return 'limit-warning';
    }
    if (isBasicPlan) {
      return 'basic-upgrade';
    }
    return 'general';
  };

  const promptType = getPromptType();

  // Configurações por tipo de prompt
  const promptConfig = {
    'limit-critical': {
      title: '⚠️ Você está quase no limite!',
      description: `Você usou ${deliveryCount} de ${planLimit} entregas do seu plano. Faça upgrade para continuar sem interrupções.`,
      ctaText: 'Fazer Upgrade Agora',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-900',
      buttonColor: 'bg-red-600 hover:bg-red-700',
      icon: <Package className="h-6 w-6 text-red-600" />,
      benefits: [
        'Entregas ilimitadas',
        'Sem interrupções no serviço',
        'Suporte prioritário',
      ],
    },
    'limit-warning': {
      title: '📊 Aproximando do limite mensal',
      description: `Você já usou ${usagePercentage}% das entregas do seu plano. Considere fazer upgrade para evitar limitações.`,
      ctaText: 'Ver Planos',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      textColor: 'text-amber-900',
      buttonColor: 'bg-amber-600 hover:bg-amber-700',
      icon: <TrendingUp className="h-6 w-6 text-amber-600" />,
      benefits: [
        'Mais entregas por mês',
        'Recursos avançados',
        'Relatórios detalhados',
      ],
    },
    'basic-upgrade': {
      title: '✨ Desbloqueie todo o potencial',
      description: 'Seu condomínio merece mais! Faça upgrade e tenha acesso a recursos premium.',
      ctaText: 'Conhecer Planos Premium',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-900',
      buttonColor: 'bg-blue-600 hover:bg-blue-700',
      icon: <Crown className="h-6 w-6 text-blue-600" />,
      benefits: [
        'Entregas ilimitadas',
        'Relatórios avançados',
        'Suporte prioritário',
        'Integrações premium',
      ],
    },
    'general': {
      title: '🚀 Acelere seu crescimento',
      description: 'Planos superiores oferecem recursos que economizam tempo e melhoram a gestão.',
      ctaText: 'Ver Planos',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      textColor: 'text-purple-900',
      buttonColor: 'bg-purple-600 hover:bg-purple-700',
      icon: <Zap className="h-6 w-6 text-purple-600" />,
      benefits: [
        'Mais recursos',
        'Melhor desempenho',
        'Suporte dedicado',
      ],
    },
  };

  const config = promptConfig[promptType];

  return (
    <div className={`${config.bgColor} border-2 ${config.borderColor} rounded-3xl p-6 shadow-soft`}>
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="flex-shrink-0 mt-1">
          {config.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className={`font-black text-lg ${config.textColor} mb-2`}>
            {config.title}
          </h3>
          <p className={`text-sm ${config.textColor} opacity-90 mb-4`}>
            {config.description}
          </p>

          {/* Benefits */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
            {config.benefits.map((benefit, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className={`h-1.5 w-1.5 rounded-full ${config.textColor} opacity-70`} />
                <span className={`text-xs font-semibold ${config.textColor} opacity-80`}>
                  {benefit}
                </span>
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <Link href="/admin/billing">
            <button className={`${config.buttonColor} text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-md hover:shadow-lg tap-feedback`}>
              {config.ctaText}
              <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
        </div>
      </div>

      {/* Usage bar (apenas para prompts de limite) */}
      {(promptType === 'limit-critical' || promptType === 'limit-warning') && planLimit && (
        <div className="mt-4 pt-4 border-t border-current opacity-20">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold ${config.textColor} opacity-80`}>
              Uso do plano
            </span>
            <span className={`text-xs font-black ${config.textColor}`}>
              {deliveryCount} / {planLimit}
            </span>
          </div>
          <div className="h-2 bg-white bg-opacity-50 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                usagePercentage >= 90 ? 'bg-red-600' : 'bg-amber-500'
              }`}
              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
