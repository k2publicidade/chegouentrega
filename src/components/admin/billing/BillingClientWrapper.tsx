'use client';

import { useState, useEffect } from 'react';
import { PaymentSetupModal } from '@/components/admin/billing/PaymentSetupModal';

interface BillingClientWrapperProps {
  children: React.ReactNode;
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
  } | null;
}

export function BillingClientWrapper({
  children,
  subscription,
}: BillingClientWrapperProps) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [hasShownModal, setHasShownModal] = useState(false);

  // Check if user needs to setup payment (trial without Stripe)
  useEffect(() => {
    if (!hasShownModal &&
        subscription &&
        subscription.status === 'TRIAL' &&
        !subscription.stripeCustomerId) {
      // Show modal after a short delay to allow page to render
      const timer = setTimeout(() => {
        setShowPaymentModal(true);
        setHasShownModal(true);
      }, 1500);
      
      return () => clearTimeout(timer);
    }
  }, [subscription, hasShownModal]);

  // Calculate days remaining
  const getDaysRemaining = (): number => {
    if (!subscription?.currentPeriodEnd) return 0;
    const now = new Date();
    const diffMs = subscription.currentPeriodEnd.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  };

  return (
    <>
      {children}
      {subscription && (
        <PaymentSetupModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          planId={subscription.planId}
          billingPeriod={subscription.billingPeriod}
          planName={subscription.plan.name}
          trialEndDate={subscription.currentPeriodEnd}
          daysRemaining={getDaysRemaining()}
          monthlyPrice={subscription.plan.monthlyPrice}
        />
      )}
    </>
  );
}
