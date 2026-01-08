'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ChevronRight, Home, Users, Package, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  completed: boolean;
  actionLabel: string;
  actionPath: string;
}

interface OnboardingChecklistProps {
  apartmentCount: number;
  residentCount: number;
  deliveryCount: number;
  className?: string;
}

export function OnboardingChecklist({
  apartmentCount,
  residentCount,
  deliveryCount,
  className,
}: OnboardingChecklistProps) {
  const router = useRouter();

  const items: ChecklistItem[] = [
    {
      id: 'apartments',
      title: 'Adicionar Apartamentos',
      description: 'Cadastre os apartamentos do seu condomínio',
      icon: Home,
      completed: apartmentCount > 0,
      actionLabel: apartmentCount > 0 ? 'Adicionar Mais' : 'Começar Agora',
      actionPath: '/admin/apartments',
    },
    {
      id: 'residents',
      title: 'Cadastrar Moradores',
      description: 'Adicione moradores aos apartamentos',
      icon: Users,
      completed: residentCount > 0,
      actionLabel: residentCount > 0 ? 'Adicionar Mais' : 'Começar Agora',
      actionPath: '/admin/residents',
    },
    {
      id: 'deliveries',
      title: 'Registrar Primeira Entrega',
      description: 'Teste o sistema registrando uma entrega',
      icon: Package,
      completed: deliveryCount > 0,
      actionLabel: deliveryCount > 0 ? 'Ver Entregas' : 'Registrar Agora',
      actionPath: '/admin/deliveries',
    },
    {
      id: 'dashboard',
      title: 'Explorar Dashboard',
      description: 'Conheça as estatísticas e relatórios',
      icon: BarChart3,
      completed: false, // Always show as available
      actionLabel: 'Ir para Dashboard',
      actionPath: '/admin',
    },
  ];

  const completedCount = items.filter((item) => item.completed).length;
  const progress = (completedCount / items.length) * 100;

  const handleAction = (path: string) => {
    router.push(path);
  };

  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl">Primeiros Passos</CardTitle>
            <CardDescription>
              Complete o setup inicial do seu condomínio
            </CardDescription>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-blue-600">
              {completedCount}/{items.length}
            </p>
            <p className="text-xs text-muted-foreground">Concluídos</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="pt-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium">Progresso do Setup</p>
            <p className="text-sm text-muted-foreground">{Math.round(progress)}%</p>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {items.map((item, index) => {
          const Icon = item.icon;
          const isCompleted = item.completed;

          return (
            <div
              key={item.id}
              className={cn(
                'group relative flex items-center gap-4 rounded-lg border p-4 transition-all',
                isCompleted
                  ? 'bg-green-50/50 border-green-200'
                  : 'bg-card hover:bg-accent/50 border-border hover:border-blue-300'
              )}
            >
              {/* Step Number / Check Icon */}
              <div
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                  isCompleted
                    ? 'bg-green-600 text-white'
                    : 'bg-muted text-muted-foreground group-hover:bg-blue-100 group-hover:text-blue-600'
                )}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <Icon className="h-5 w-5" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3
                      className={cn(
                        'font-semibold',
                        isCompleted && 'text-green-900'
                      )}
                    >
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {item.description}
                    </p>
                    {isCompleted && (
                      <p className="text-xs text-green-700 mt-1 font-medium">
                        ✓ Concluído
                      </p>
                    )}
                  </div>

                  {/* Action Button */}
                  <Button
                    size="sm"
                    variant={isCompleted ? 'outline' : 'default'}
                    onClick={() => handleAction(item.actionPath)}
                    className="shrink-0"
                  >
                    {item.actionLabel}
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Completion Message */}
        {completedCount === items.length && (
          <div className="rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 p-6 text-center mt-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-600 mb-4">
              <Check className="h-8 w-8 text-white" />
            </div>
            <h3 className="font-bold text-lg text-green-900 mb-2">
              Parabéns! Setup Completo
            </h3>
            <p className="text-sm text-green-800 mb-4">
              Você concluiu todos os passos iniciais. Agora é só aproveitar o
              sistema!
            </p>
            <Button onClick={() => router.push('/admin')}>
              Ir para Dashboard
            </Button>
          </div>
        )}

        {/* Help Section */}
        {completedCount < items.length && (
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 mt-4">
            <p className="text-sm text-blue-900">
              <strong>Precisa de ajuda?</strong> Nossa equipe está disponível
              para auxiliar você no setup inicial.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
