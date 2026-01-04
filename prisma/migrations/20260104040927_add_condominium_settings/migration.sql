-- CreateTable
CREATE TABLE "condominium_settings" (
    "id" TEXT NOT NULL,
    "condominiumId" TEXT NOT NULL,
    "notifyResidentOnArrival" BOOLEAN NOT NULL DEFAULT true,
    "allowResidentPickup" BOOLEAN NOT NULL DEFAULT true,
    "reminderFrequency" INTEGER NOT NULL DEFAULT 3,
    "maxStorageDays" INTEGER NOT NULL DEFAULT 30,
    "customMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "condominium_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "condominium_settings_condominiumId_key" ON "condominium_settings"("condominiumId");

-- AddForeignKey
ALTER TABLE "condominium_settings" ADD CONSTRAINT "condominium_settings_condominiumId_fkey" FOREIGN KEY ("condominiumId") REFERENCES "condominiums"("id") ON DELETE CASCADE ON UPDATE CASCADE;
