import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';
import { formatPriceFromStripe } from '@/lib/stripe';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// Lazy initialize Stripe
function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    console.warn('STRIPE_SECRET_KEY not configured, using database prices');
    return null;
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2026-01-28.clover',
  });
}

/**
 * GET /api/public/plans
 * Public endpoint to fetch active plans with real-time prices from Stripe
 * (for landing page / pricing page)
 */
export async function GET() {
  try {
    // Get active plans from database with Stripe IDs
    const dbPlans = await prisma.subscriptionPlan.findMany({
      where: {
        isActive: true,
        OR: [
          { stripeMonthlyPriceId: { not: null } },
          { stripeSemiannualPriceId: { not: null } },
          { stripeAnnualPriceId: { not: null } },
        ],
      },
      orderBy: { displayOrder: 'asc' },
    });

    const stripe = getStripe();

    // If Stripe is not configured, return database prices
    if (!stripe) {
      return NextResponse.json({
        plans: dbPlans.map((plan) => ({
          id: plan.id,
          name: plan.name,
          description: plan.description,
          maxApartments: plan.maxApartments,
          maxAdmins: plan.maxAdmins,
          maxResidents: plan.maxResidents,
          maxDeliveriesPerMonth: plan.maxDeliveriesPerMonth,
          features: plan.features,
          isActive: plan.isActive,
          displayOrder: plan.displayOrder,
          monthlyPrice: plan.monthlyPrice,
          semiannualPrice: plan.semiannualPrice,
          annualPrice: plan.annualPrice,
        })),
      });
    }

    // Fetch real-time prices from Stripe
    const plansWithStripePrices = await Promise.all(
      dbPlans.map(async (plan) => {
        const stripePrices: {
          monthly?: number;
          semiannual?: number;
          annual?: number;
        } = {};

        // Fetch monthly price
        if (plan.stripeMonthlyPriceId) {
          try {
            const price = await stripe.prices.retrieve(plan.stripeMonthlyPriceId);
            if (price.unit_amount) {
              stripePrices.monthly = formatPriceFromStripe(price.unit_amount);
            }
          } catch (error) {
            console.error(`Error fetching monthly price for ${plan.name}:`, error);
            stripePrices.monthly = plan.monthlyPrice; // Fallback to DB price
          }
        }

        // Fetch semiannual price
        if (plan.stripeSemiannualPriceId) {
          try {
            const price = await stripe.prices.retrieve(plan.stripeSemiannualPriceId);
            if (price.unit_amount) {
              stripePrices.semiannual = formatPriceFromStripe(price.unit_amount);
            }
          } catch (error) {
            console.error(`Error fetching semiannual price for ${plan.name}:`, error);
            stripePrices.semiannual = plan.semiannualPrice ?? undefined; // Fallback to DB price
          }
        }

        // Fetch annual price
        if (plan.stripeAnnualPriceId) {
          try {
            const price = await stripe.prices.retrieve(plan.stripeAnnualPriceId);
            if (price.unit_amount) {
              stripePrices.annual = formatPriceFromStripe(price.unit_amount);
            }
          } catch (error) {
            console.error(`Error fetching annual price for ${plan.name}:`, error);
            stripePrices.annual = plan.annualPrice; // Fallback to DB price
          }
        }

        return {
          id: plan.id,
          name: plan.name,
          description: plan.description,
          maxApartments: plan.maxApartments,
          maxAdmins: plan.maxAdmins,
          maxResidents: plan.maxResidents,
          maxDeliveriesPerMonth: plan.maxDeliveriesPerMonth,
          features: plan.features,
          isActive: plan.isActive,
          displayOrder: plan.displayOrder,
          // Prices from Stripe (real-time)
          monthlyPrice: stripePrices.monthly || plan.monthlyPrice,
          semiannualPrice: stripePrices.semiannual || plan.semiannualPrice,
          annualPrice: stripePrices.annual || plan.annualPrice,
        };
      })
    );

    return NextResponse.json({
      plans: plansWithStripePrices,
    });
  } catch (error) {
    console.error('Error fetching plans with Stripe prices:', error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Erro ao buscar planos';

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
