-- CreateTable
CREATE TABLE "resident_stats" (
    "id" TEXT NOT NULL,
    "apartmentId" TEXT NOT NULL,
    "totalPickups" INTEGER NOT NULL DEFAULT 0,
    "fastestPickup" INTEGER,
    "avgPickupTime" INTEGER,
    "currentStreak" INTEGER NOT NULL DEFAULT 0,
    "longestStreak" INTEGER NOT NULL DEFAULT 0,
    "lastPickupDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "resident_stats_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "resident_stats_apartmentId_key" ON "resident_stats"("apartmentId");

-- AddForeignKey
ALTER TABLE "resident_stats" ADD CONSTRAINT "resident_stats_apartmentId_fkey" FOREIGN KEY ("apartmentId") REFERENCES "apartments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
