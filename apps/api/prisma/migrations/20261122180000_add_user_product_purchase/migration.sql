-- AlterTable
ALTER TABLE "UserProduct" ADD COLUMN "purchasePrice" DOUBLE PRECISION,
ADD COLUMN "purchaseCurrency" TEXT,
ADD COLUMN "purchasedAt" TIMESTAMP(3),
ADD COLUMN "purchasedFrom" TEXT;
