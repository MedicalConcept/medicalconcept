-- AlterEnum
ALTER TYPE "FormCategory" ADD VALUE 'BROCHURE';

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "brochureChannel" TEXT,
ADD COLUMN     "brochureLocale" TEXT;
