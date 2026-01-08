'use client';

import { useRouter } from 'next/navigation';
import { UpgradeSection } from './UpgradeSection';
import type { BillingPeriod } from '@/components/pricing/BillingPeriodToggle';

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

interface CurrentSubscription {
  planId: string;
  planName: string;
  billingPeriod: BillingPeriod;
  status: string;
}

interface UpgradeSectionClientProps {
  currentSubscription: CurrentSubscription;
  plans: Plan[];
  className?: string;
}

export function UpgradeSectionClient({
  currentSubscription,
  plans,
  className,
}: UpgradeSectionClientProps) {
  const router = useRouter();

  const handleUpgrade = async (planId: string, billingPeriod: BillingPeriod) => {
    try {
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

      // Handle two different response types:
      // 1. Immediate upgrade (existing Stripe subscription) - returns { success: true, ... }
      // 2. New checkout session (no Stripe subscription) - returns { checkoutUrl, ... }

      if (data.success) {
        // Immediate upgrade completed successfully
        alert(data.message || 'Upgrade realizado com sucesso!');
        router.refresh(); // Refresh to show updated subscription
      } else if (data.checkoutUrl) {
        // Redirect to Stripe checkout
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error('Resposta inesperada do servidor');
      }
    } catch (error) {
      console.error('Upgrade error:', error);
      alert(error instanceof Error ? error.message : 'Erro ao processar upgrade');
      throw error;
    }
  };

  return (
    <UpgradeSection
      currentSubscription={currentSubscription}
      plans={plans}
      onUpgrade={handleUpgrade}
      className={className}
    />
  );
}
