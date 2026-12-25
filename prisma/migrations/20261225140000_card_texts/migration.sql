-- Short text shown on the home page cards, stored with the brand or profession it describes.
ALTER TABLE "Brand" ADD COLUMN "cardTextFr" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Brand" ADD COLUMN "cardTextEn" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Profession" ADD COLUMN "cardTextFr" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Profession" ADD COLUMN "cardTextEn" TEXT NOT NULL DEFAULT '';
