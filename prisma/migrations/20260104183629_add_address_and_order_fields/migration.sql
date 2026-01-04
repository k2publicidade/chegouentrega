-- AlterTable
ALTER TABLE "apartments" ADD COLUMN     "cep" TEXT,
ADD COLUMN     "complement" TEXT,
ADD COLUMN     "neighborhood" TEXT,
ADD COLUMN     "street" TEXT,
ADD COLUMN     "streetNumber" TEXT;

-- AlterTable
ALTER TABLE "deliveries" ADD COLUMN     "orderNumber" TEXT;

-- CreateIndex
CREATE INDEX "apartments_cep_idx" ON "apartments"("cep");

-- CreateIndex
CREATE INDEX "deliveries_orderNumber_idx" ON "deliveries"("orderNumber");
