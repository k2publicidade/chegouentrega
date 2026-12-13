-- Additive migration for fresh databases and environments previously set up via db push.
-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "NotificationType" AS ENUM ('DELIVERY_ARRIVED', 'DELIVERY_PICKED_UP', 'DELIVERY_REMINDER', 'APARTMENT_CREATED', 'ADMIN_CREATED', 'SUBSCRIPTION_EXPIRING', 'SUBSCRIPTION_EXPIRED', 'INVOICE_PAID', 'INVOICE_FAILED', 'SYSTEM_ANNOUNCEMENT');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "NotificationPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "RecipientType" AS ENUM ('MASTER', 'ADMIN', 'RESIDENT');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "WebhookEventStatus" AS ENUM ('PROCESSING', 'PROCESSED', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "SubscriptionStatus" ADD VALUE IF NOT EXISTS 'PAST_DUE';
ALTER TYPE "SubscriptionStatus" ADD VALUE IF NOT EXISTS 'INCOMPLETE';
ALTER TYPE "SubscriptionStatus" ADD VALUE IF NOT EXISTS 'INCOMPLETE_EXPIRED';
ALTER TYPE "SubscriptionStatus" ADD VALUE IF NOT EXISTS 'PAUSED';

-- AlterTable
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS     "invoicePdf" TEXT,
ADD COLUMN IF NOT EXISTS     "invoiceUrl" TEXT,
ADD COLUMN IF NOT EXISTS     "stripeInvoiceId" TEXT,
ADD COLUMN IF NOT EXISTS     "stripePaymentIntentId" TEXT;

-- AlterTable
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS     "stripeAnnualPriceId" TEXT,
ADD COLUMN IF NOT EXISTS     "stripeMonthlyPriceId" TEXT,
ADD COLUMN IF NOT EXISTS     "stripeProductId" TEXT;

-- AlterTable
ALTER TABLE "subscriptions" ADD COLUMN IF NOT EXISTS     "billingPeriod" TEXT NOT NULL DEFAULT 'monthly',
ADD COLUMN IF NOT EXISTS     "cancelAtPeriodEnd" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS     "currentPeriodEnd" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS     "currentPeriodStart" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS     "stripeCustomerId" TEXT,
ADD COLUMN IF NOT EXISTS     "stripeSubscriptionId" TEXT;

-- CreateTable
CREATE TABLE IF NOT EXISTS "notifications" (
    "id" TEXT NOT NULL,
    "recipientType" "RecipientType" NOT NULL,
    "recipientId" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "priority" "NotificationPriority" NOT NULL DEFAULT 'MEDIUM',
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "metadata" JSONB,
    "link" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "webhook_events" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "status" "WebhookEventStatus" NOT NULL DEFAULT 'PROCESSING',
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "lastError" TEXT,
    "processedAt" TIMESTAMP(3),
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "payload" JSONB,
    "responseCode" INTEGER,
    "processingTime" INTEGER,

    CONSTRAINT "webhook_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications_recipientType_recipientId_isRead_idx" ON "notifications"("recipientType", "recipientId", "isRead");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications_recipientType_recipientId_createdAt_idx" ON "notifications"("recipientType", "recipientId", "createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications_createdAt_idx" ON "notifications"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "webhook_events_eventId_key" ON "webhook_events"("eventId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "webhook_events_eventId_status_idx" ON "webhook_events"("eventId", "status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "webhook_events_eventType_receivedAt_idx" ON "webhook_events"("eventType", "receivedAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "webhook_events_status_receivedAt_idx" ON "webhook_events"("status", "receivedAt");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "invoices_stripeInvoiceId_key" ON "invoices"("stripeInvoiceId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "invoices_stripeInvoiceId_idx" ON "invoices"("stripeInvoiceId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "subscription_plans_stripeAnnualPriceId_key" ON "subscription_plans"("stripeAnnualPriceId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "subscription_plans_stripeMonthlyPriceId_key" ON "subscription_plans"("stripeMonthlyPriceId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "subscription_plans_stripeProductId_key" ON "subscription_plans"("stripeProductId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "subscriptions_stripeCustomerId_key" ON "subscriptions"("stripeCustomerId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "subscriptions_stripeSubscriptionId_key" ON "subscriptions"("stripeSubscriptionId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "subscriptions_stripeSubscriptionId_idx" ON "subscriptions"("stripeSubscriptionId");
