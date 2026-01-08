'use client';

import { Check, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface Plan {
  name: string;
  maxApartments: number;
  maxAdmins: number;
  features: string[];
}

interface FeatureComparisonProps {
  plans: Plan[];
  className?: string;
}

interface FeatureCategory {
  category: string;
  features: {
    name: string;
    basic: boolean | number | string;
    pro: boolean | number | string;
    enterprise: boolean | number | string;
  }[];
}

const FEATURE_CATEGORIES: FeatureCategory[] = [
  {
    category: 'Limites de Recursos',
    features: [
      {
        name: 'Apartamentos',
        basic: 50,
        pro: 200,
        enterprise: 'Ilimitado',
      },
      {
        name: 'Administradores',
        basic: 2,
        pro: 5,
        enterprise: 'Ilimitado',
      },
      {
        name: 'Moradores',
        basic: 'Ilimitado',
        pro: 'Ilimitado',
        enterprise: 'Ilimitado',
      },
      {
        name: 'Entregas por mês',
        basic: 'Ilimitado',
        pro: 'Ilimitado',
        enterprise: 'Ilimitado',
      },
    ],
  },
  {
    category: 'Funcionalidades Principais',
    features: [
      {
        name: 'Gestão de entregas',
        basic: true,
        pro: true,
        enterprise: true,
      },
      {
        name: 'QR Code para rastreamento',
        basic: true,
        pro: true,
        enterprise: true,
      },
      {
        name: 'Notificações em tempo real',
        basic: true,
        pro: true,
        enterprise: true,
      },
      {
        name: 'Dashboard de estatísticas',
        basic: true,
        pro: true,
        enterprise: true,
      },
      {
        name: 'Exportação de relatórios (PDF)',
        basic: false,
        pro: true,
        enterprise: true,
      },
      {
        name: 'Histórico completo de entregas',
        basic: true,
        pro: true,
        enterprise: true,
      },
    ],
  },
  {
    category: 'Administração',
    features: [
      {
        name: 'Gestão de moradores',
        basic: true,
        pro: true,
        enterprise: true,
      },
      {
        name: 'Múltiplos administradores',
        basic: '2 admins',
        pro: '5 admins',
        enterprise: 'Ilimitado',
      },
      {
        name: 'Controle de permissões',
        basic: false,
        pro: true,
        enterprise: true,
      },
      {
        name: 'Auditoria de ações',
        basic: false,
        pro: false,
        enterprise: true,
      },
    ],
  },
  {
    category: 'Suporte',
    features: [
      {
        name: 'Suporte por email',
        basic: true,
        pro: true,
        enterprise: true,
      },
      {
        name: 'Suporte prioritário',
        basic: false,
        pro: true,
        enterprise: true,
      },
      {
        name: 'Gerente de conta dedicado',
        basic: false,
        pro: false,
        enterprise: true,
      },
      {
        name: 'Treinamento personalizado',
        basic: false,
        pro: false,
        enterprise: true,
      },
    ],
  },
];

function FeatureValue({ value }: { value: boolean | number | string }) {
  if (typeof value === 'boolean') {
    return value ? (
      <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
    ) : (
      <X className="h-5 w-5 text-muted-foreground/40" />
    );
  }

  if (typeof value === 'number') {
    return <span className="font-semibold">{value}</span>;
  }

  return <span className="text-sm font-medium">{value}</span>;
}

export function FeatureComparison({ plans, className }: FeatureComparisonProps) {
  return (
    <Card className={cn('w-full', className)}>
      <CardHeader>
        <CardTitle>Comparação Detalhada de Planos</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Desktop view */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="pb-4 text-left font-semibold">Recursos</th>
                {plans.map((plan) => (
                  <th
                    key={plan.name}
                    className="pb-4 text-center font-semibold"
                  >
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FEATURE_CATEGORIES.map((category, categoryIndex) => (
                <>
                  <tr
                    key={category.category}
                    className={cn(
                      'bg-muted/50',
                      categoryIndex > 0 && 'border-t-2'
                    )}
                  >
                    <td
                      colSpan={plans.length + 1}
                      className="py-3 px-4 font-semibold text-sm"
                    >
                      {category.category}
                    </td>
                  </tr>
                  {category.features.map((feature, index) => (
                    <tr
                      key={`${category.category}-${index}`}
                      className="border-b border-border/50"
                    >
                      <td className="py-3 pr-4 text-sm">{feature.name}</td>
                      <td className="py-3 text-center">
                        <div className="flex justify-center">
                          <FeatureValue value={feature.basic} />
                        </div>
                      </td>
                      <td className="py-3 text-center">
                        <div className="flex justify-center">
                          <FeatureValue value={feature.pro} />
                        </div>
                      </td>
                      <td className="py-3 text-center">
                        <div className="flex justify-center">
                          <FeatureValue value={feature.enterprise} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile view */}
        <div className="md:hidden space-y-6">
          {plans.map((plan) => (
            <div key={plan.name} className="space-y-4">
              <h3 className="font-semibold text-lg">{plan.name}</h3>
              {FEATURE_CATEGORIES.map((category) => (
                <div key={category.category} className="space-y-2">
                  <h4 className="font-medium text-sm text-muted-foreground">
                    {category.category}
                  </h4>
                  <div className="space-y-2">
                    {category.features.map((feature, index) => {
                      const planKey = plan.name.toLowerCase() as keyof typeof feature;
                      const value = feature[planKey];

                      return (
                        <div
                          key={index}
                          className="flex items-center justify-between text-sm py-1"
                        >
                          <span>{feature.name}</span>
                          <FeatureValue value={value as boolean | number | string} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              {plan.name !== plans[plans.length - 1].name && (
                <hr className="my-4" />
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
