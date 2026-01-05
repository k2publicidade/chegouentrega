import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { stripeWebhookService } from '@/services/stripe-subscription-service';
import Stripe from 'stripe';

// Disable body parsing for raw body access (required for Stripe signature verification)
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    console.error('Stripe webhook: Missing signature');
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('Stripe webhook: STRIPE_WEBHOOK_SECRET not configured');
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Stripe webhook signature verification failed:', err);
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    );
  }

  console.log(`Stripe webhook received: ${event.type}`);

  try {
    switch (event.type) {
      // Subscription events
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await stripeWebhookService.handleSubscriptionChange(
          event.data.object as Stripe.Subscription
        );
        break;

      case 'customer.subscription.deleted':
        await stripeWebhookService.handleSubscriptionDeleted(
          event.data.object as Stripe.Subscription
        );
        break;

      // Invoice events
      case 'invoice.paid':
        await stripeWebhookService.handleInvoicePaid(
          event.data.object as Stripe.Invoice
        );
        break;

      case 'invoice.payment_failed':
        await stripeWebhookService.handleInvoiceFailed(
          event.data.object as Stripe.Invoice
        );
        break;

      // Checkout events
      case 'checkout.session.completed':
        await stripeWebhookService.handleCheckoutCompleted(
          event.data.object as Stripe.Checkout.Session
        );
        break;

      // Payment intent events (for manual tracking if needed)
      case 'payment_intent.succeeded':
        console.log('Payment succeeded:', (event.data.object as Stripe.PaymentIntent).id);
        break;

      case 'payment_intent.payment_failed':
        console.log('Payment failed:', (event.data.object as Stripe.PaymentIntent).id);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook handler error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

// HEAD request for webhook health check
export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}
