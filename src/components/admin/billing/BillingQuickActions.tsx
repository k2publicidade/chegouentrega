'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, List, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { PaymentSetupModal } from './PaymentSetupModal';
import { PlanComparisonModal } from './PlanComparisonModal';
import { BillingPeriod } from '@/components/pricing/BillingPeriodToggle';

interface Plan {
    id: string;
    name: string;
    description: string;
    monthlyPrice: number;
    semiannualPrice: number | null;
    annualPrice: number;
    maxApartments: number;
    maxAdmins: number;
    features: string[];
    isActive: boolean;
}

interface BillingQuickActionsProps {
    subscription: {
        id: string;
        planId: string;
        plan: {
            name: string;
            monthlyPrice: number;
        };
        status: string;
        billingPeriod: string;
        renewalDate: Date;
        currentPeriodStart: Date | null;
        currentPeriodEnd: Date | null;
        stripeCustomerId: string | null;
        stripeSubscriptionId: string | null;
    };
    plans: Plan[];
}

export function BillingQuickActions({ subscription, plans }: BillingQuickActionsProps) {
    const router = useRouter();
    const { toast } = useToast();
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showPlansModal, setShowPlansModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleManagePayment = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('/api/admin/billing/portal', {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Falha ao criar sessão do portal');
            }

            const data = await response.json();
            if (!data.url) throw new Error('Portal indisponível');
            window.location.href = data.url;
        } catch (error) {
            console.error('Error opening portal:', error);
            toast({
                title: 'Erro',
                description: 'Não foi possível abrir o portal de pagamento. Tente novamente.',
                variant: 'destructive',
            });
            setIsLoading(false);
        }
    };

    const handleUpgrade = async (planId: string, billingPeriod: BillingPeriod) => {
        try {
            setIsLoading(true);
            // Call upgrade API to create checkout session
            const response = await fetch('/api/admin/billing/upgrade', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    planId,
                    billingPeriod,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Erro ao criar checkout de upgrade');
            }

            const data = await response.json();

            if (data.success) {
                // Immediate upgrade completed successfully
                toast({
                    title: 'Sucesso!',
                    description: data.message || 'Upgrade realizado com sucesso!',
                    variant: 'default',
                });
                setShowPlansModal(false);
                router.refresh();
            } else if (data.checkoutUrl) {
                // Redirect to Stripe checkout
                window.location.href = data.checkoutUrl;
            } else {
                throw new Error('Resposta inesperada do servidor');
            }
        } catch (error) {
            console.error('Upgrade error:', error);
            toast({
                title: 'Erro no Upgrade',
                description: error instanceof Error ? error.message : 'Erro ao processar upgrade',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const getDaysRemaining = (): number => {
        if (!subscription.currentPeriodEnd) return 0;
        const now = new Date();
        const diffMs = new Date(subscription.currentPeriodEnd).getTime() - now.getTime();
        return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    };

    const currentBillingPeriod = (subscription.billingPeriod === 'annual' || subscription.billingPeriod === 'semiannual')
        ? subscription.billingPeriod as BillingPeriod
        : 'monthly';

    return (
        <>
            <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6">
                <h3 className="font-semibold text-lg mb-4">Ações Rápidas</h3>
                <div className="space-y-3">
                    {subscription.stripeCustomerId ? (
                        <Button
                            variant="secondary"
                            className="w-full whitespace-normal justify-start h-auto py-3 px-4"
                            onClick={handleManagePayment}
                            disabled={isLoading}
                        >
                            <CreditCard className="shrink-0 mr-2 h-4 w-4 text-slate-500" />
                            <div className="text-left">
                                <span className="block font-medium text-slate-900">Gerenciar Pagamento</span>
                                <span className="block text-xs text-slate-500">Alterar cartão ou ver faturas</span>
                            </div>
                        </Button>
                    ) : (
                        <Button
                            className="w-full whitespace-normal justify-start h-auto py-3 px-4 bg-orange-500 hover:bg-orange-600 text-white"
                            onClick={() => setShowPaymentModal(true)}
                            disabled={isLoading}
                        >
                            <CreditCard className="shrink-0 mr-2 h-4 w-4" />
                            <div className="text-left">
                                <span className="block font-medium">Configurar Pagamento</span>
                                <span className="block text-xs text-orange-100">Adicione um método de pagamento</span>
                            </div>
                        </Button>
                    )}

                    <Button
                        variant="outline"
                        className="w-full whitespace-normal justify-start h-auto py-3 px-4"
                        onClick={() => setShowPlansModal(true)}
                        disabled={isLoading}
                    >
                        <List className="shrink-0 mr-2 h-4 w-4 text-slate-500" />
                        <div className="text-left">
                            <span className="block font-medium text-slate-900">Ver Todos os Planos</span>
                            <span className="block text-xs text-slate-500">Compare recursos e preços</span>
                        </div>
                    </Button>
                </div>
            </div>

            <PaymentSetupModal
                isOpen={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                planId={subscription.planId}
                billingPeriod={subscription.billingPeriod}
                planName={subscription.plan.name}
                trialEndDate={subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd) : null}
                daysRemaining={getDaysRemaining()}
                monthlyPrice={subscription.plan.monthlyPrice}
            />

            <PlanComparisonModal
                open={showPlansModal}
                onOpenChange={setShowPlansModal}
                plans={plans}
                currentPlanId={subscription.planId}
                currentBillingPeriod={currentBillingPeriod}
                onUpgrade={handleUpgrade}
                isLoading={isLoading}
            />
        </>
    );
}
