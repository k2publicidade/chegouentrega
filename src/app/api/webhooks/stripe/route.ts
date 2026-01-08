import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { stripeWebhookService } from '@/services/stripe-subscription-service';
import { webhookIdempotencyService } from '@/services/webhook-idempotency-service';
import { webhookRateLimiter, getClientIp } from '@/lib/rate-limiter';
import { withRetry } from '@/lib/retry';
import { webhookLogger, logDuration, logError } from '@/lib/logger';
import Stripe from 'stripe';
import { Prisma } from '@prisma/client';

// Disable body parsing for raw body access (required for Stripe signature verification)
export const dynamic = 'force-dynamic';

/**
 * Stripe Webhook Handler com:
 * - ✅ Idempotency (previne duplo processamento)
 * - ✅ Rate limiting (proteção contra abuse)
 * - ✅ Retry logic com exponential backoff
 * - ✅ Structured logging
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  const clientIp = getClientIp(request.headers);

  // 1. RATE LIMITING
  const rateLimitResult = await webhookRateLimiter.consume(clientIp);

  if (!rateLimitResult.allowed) {
    webhookLogger.warn({
      clientIp,
      retryAfter: rateLimitResult.retryAfter,
      remaining: rateLimitResult.remaining,
    }, 'Rate limit exceeded for webhook endpoint');

    return NextResponse.json(
      {
        error: 'Too many requests',
        retryAfter: rateLimitResult.retryAfter,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateLimitResult.retryAfter || 60),
          'X-RateLimit-Remaining': String(rateLimitResult.remaining),
          'X-RateLimit-Reset': String(rateLimitResult.resetAt),
        },
      }
    );
  }

  // 2. VALIDAÇÃO DE ASSINATURA
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    webhookLogger.error({ clientIp }, 'Missing Stripe signature');
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    webhookLogger.error('STRIPE_WEBHOOK_SECRET not configured');
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    webhookLogger.error({
      error: error.message,
      clientIp,
    }, 'Stripe webhook signature verification failed');

    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const { id: eventId, type: eventType } = event;

  webhookLogger.info({
    eventId,
    eventType,
    clientIp,
  }, `Stripe webhook received: ${eventType}`);

  // 3. IDEMPOTENCY CHECK + PROCESSING
  const result = await webhookIdempotencyService.processWebhook(
    eventId,
    eventType,
    async () => {
      // Processa o evento com retry logic
      await withRetry(
        async () => {
          await handleWebhookEvent(event);
        },
        {
          maxAttempts: 3,
          initialDelay: 1000,
          onRetry: (attempt, error) => {
            webhookLogger.warn({
              eventId,
              eventType,
              attempt,
              error: error.message,
            }, `Retrying webhook processing (attempt ${attempt})`);
          },
        }
      );
    },
    event.data.object as unknown as Prisma.InputJsonValue
  );

  // 4. RESPONSE
  const duration = logDuration(startTime, `webhook.${eventType}`, {
    eventId,
    success: result.success,
    alreadyProcessed: result.alreadyProcessed,
  });

  if (!result.success) {
    logError(new Error(result.error || 'Unknown error'), 'webhook processing', {
      eventId,
      eventType,
      duration,
    });

    return NextResponse.json(
      { error: 'Webhook handler failed', details: result.error },
      { status: 500 }
    );
  }

  if (result.alreadyProcessed) {
    webhookLogger.info({
      eventId,
      eventType,
      duration,
    }, 'Webhook already processed - returning success');
  }

  return NextResponse.json({
    received: true,
    processed: !result.alreadyProcessed,
    processingTime: result.processingTime,
  });
}

/**
 * Handle different Stripe webhook event types
 */
async function handleWebhookEvent(event: Stripe.Event): Promise<void> {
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
      webhookLogger.info({
        paymentIntentId: (event.data.object as Stripe.PaymentIntent).id,
      }, 'Payment succeeded');
      break;

    case 'payment_intent.payment_failed':
      webhookLogger.warn({
        paymentIntentId: (event.data.object as Stripe.PaymentIntent).id,
      }, 'Payment failed');
      break;

    default:
      webhookLogger.debug({ eventType: event.type }, 'Unhandled event type');
  }
}

/**
 * HEAD request for webhook health check
 */
export async function HEAD() {
  webhookLogger.debug('Webhook health check');
  return new NextResponse(null, { status: 200 });
}

/**
 * GET request for webhook stats (protected - apenas para debugging em dev)
 */
export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 });
  }

  const stats = await webhookIdempotencyService.getStats();

  return NextResponse.json({
    webhookStats: stats,
    rateLimiterStats: webhookRateLimiter.getStats(),
  });
}
