-- Photos can stay private until someone makes them usable on the site.
ALTER TABLE "MediaAsset" ADD COLUMN "isPrivate" BOOLEAN NOT NULL DEFAULT false;

-- The PDF brochures, until now a list in the code. The files stay outside the public folder.
CREATE TABLE "Brochure" (
  "id" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "locale" TEXT NOT NULL,
  "brandId" TEXT NOT NULL,
  "productId" TEXT,
  "filename" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Brochure_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Brochure_filename_key" ON "Brochure"("filename");
CREATE INDEX "Brochure_brandId_idx" ON "Brochure"("brandId");
CREATE INDEX "Brochure_productId_idx" ON "Brochure"("productId");
ALTER TABLE "Brochure" ADD CONSTRAINT "Brochure_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Brochure" ADD CONSTRAINT "Brochure_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
