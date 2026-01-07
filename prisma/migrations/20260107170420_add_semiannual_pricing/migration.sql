-- AlterTable
ALTER TABLE "subscription_plans" ADD COLUMN IF NOT EXISTS "semiannualPrice" DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS "stripeSemiannualPriceId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "subscription_plans_stripeSemiannualPriceId_key" ON "subscription_plans"("stripeSemiannualPriceId");

-- Update existing plans with semiannual pricing (6 months)
-- Basic: R$40/month * 6 * 0.95 (5% discount) = R$228
-- Pro: R$100/month * 6 * 0.95 (5% discount) = R$570
-- Enterprise: R$200/month * 6 * 0.95 (5% discount) = R$1140
UPDATE "subscription_plans" SET "semiannualPrice" = CASE
  WHEN "monthlyPrice" = 40 THEN 228
  WHEN "monthlyPrice" = 100 THEN 570
  WHEN "monthlyPrice" = 200 THEN 1140
  ELSE "monthlyPrice" * 6 * 0.95
END
WHERE "semiannualPrice" IS NULL;
