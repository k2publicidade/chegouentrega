-- CreateEnum
CREATE TYPE "DeliveryStatus" AS ENUM ('PENDING', 'DELIVERED', 'PICKED_UP');

-- CreateEnum
CREATE TYPE "SizeType" AS ENUM ('SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE');

-- CreateEnum
CREATE TYPE "UserType" AS ENUM ('ADMIN', 'RESIDENT', 'SYSTEM');

-- CreateTable
CREATE TABLE "condominiums" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "phone" TEXT,
    "adminEmail" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "condominiums_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "administrators" (
    "id" TEXT NOT NULL,
    "condominiumId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "authUserId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "administrators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "apartments" (
    "id" TEXT NOT NULL,
    "condominiumId" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "block" TEXT,
    "residentName" TEXT,
    "residentEmail" TEXT,
    "residentPhone" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "apartments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "residents" (
    "id" TEXT NOT NULL,
    "apartmentId" TEXT NOT NULL,
    "authUserId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "residents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "deliveries" (
    "id" TEXT NOT NULL,
    "condominiumId" TEXT NOT NULL,
    "apartmentId" TEXT NOT NULL,
    "trackingNumber" TEXT NOT NULL,
    "qrCodeUnique" TEXT NOT NULL,
    "sizeType" "SizeType" NOT NULL,
    "arrivalDate" TIMESTAMP(3) NOT NULL,
    "arrivalTime" TEXT NOT NULL,
    "deliveryDate" TIMESTAMP(3),
    "deliveryTime" TEXT,
    "digitalSignature" TEXT,
    "status" "DeliveryStatus" NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "deliveries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delivery_history" (
    "id" TEXT NOT NULL,
    "deliveryId" TEXT NOT NULL,
    "previousStatus" "DeliveryStatus" NOT NULL,
    "newStatus" "DeliveryStatus" NOT NULL,
    "userType" "UserType" NOT NULL,
    "userId" TEXT,
    "changeDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,

    CONSTRAINT "delivery_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "condominiums_active_idx" ON "condominiums"("active");

-- CreateIndex
CREATE UNIQUE INDEX "administrators_email_key" ON "administrators"("email");

-- CreateIndex
CREATE UNIQUE INDEX "administrators_authUserId_key" ON "administrators"("authUserId");

-- CreateIndex
CREATE INDEX "administrators_condominiumId_active_idx" ON "administrators"("condominiumId", "active");

-- CreateIndex
CREATE INDEX "administrators_authUserId_idx" ON "administrators"("authUserId");

-- CreateIndex
CREATE INDEX "apartments_condominiumId_active_idx" ON "apartments"("condominiumId", "active");

-- CreateIndex
CREATE UNIQUE INDEX "apartments_condominiumId_number_block_key" ON "apartments"("condominiumId", "number", "block");

-- CreateIndex
CREATE UNIQUE INDEX "residents_authUserId_key" ON "residents"("authUserId");

-- CreateIndex
CREATE INDEX "residents_apartmentId_active_idx" ON "residents"("apartmentId", "active");

-- CreateIndex
CREATE INDEX "residents_authUserId_idx" ON "residents"("authUserId");

-- CreateIndex
CREATE UNIQUE INDEX "deliveries_qrCodeUnique_key" ON "deliveries"("qrCodeUnique");

-- CreateIndex
CREATE INDEX "deliveries_condominiumId_status_idx" ON "deliveries"("condominiumId", "status");

-- CreateIndex
CREATE INDEX "deliveries_apartmentId_idx" ON "deliveries"("apartmentId");

-- CreateIndex
CREATE INDEX "deliveries_trackingNumber_idx" ON "deliveries"("trackingNumber");

-- CreateIndex
CREATE INDEX "deliveries_qrCodeUnique_idx" ON "deliveries"("qrCodeUnique");

-- CreateIndex
CREATE INDEX "deliveries_status_idx" ON "deliveries"("status");

-- CreateIndex
CREATE INDEX "deliveries_arrivalDate_idx" ON "deliveries"("arrivalDate");

-- CreateIndex
CREATE INDEX "delivery_history_deliveryId_idx" ON "delivery_history"("deliveryId");

-- CreateIndex
CREATE INDEX "delivery_history_changeDate_idx" ON "delivery_history"("changeDate");

-- AddForeignKey
ALTER TABLE "administrators" ADD CONSTRAINT "administrators_condominiumId_fkey" FOREIGN KEY ("condominiumId") REFERENCES "condominiums"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "apartments" ADD CONSTRAINT "apartments_condominiumId_fkey" FOREIGN KEY ("condominiumId") REFERENCES "condominiums"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "residents" ADD CONSTRAINT "residents_apartmentId_fkey" FOREIGN KEY ("apartmentId") REFERENCES "apartments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_condominiumId_fkey" FOREIGN KEY ("condominiumId") REFERENCES "condominiums"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_apartmentId_fkey" FOREIGN KEY ("apartmentId") REFERENCES "apartments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delivery_history" ADD CONSTRAINT "delivery_history_deliveryId_fkey" FOREIGN KEY ("deliveryId") REFERENCES "deliveries"("id") ON DELETE CASCADE ON UPDATE CASCADE;
