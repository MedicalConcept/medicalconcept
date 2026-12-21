/*
  Warnings:

  - Added the required column `titleFr` to the `Article` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Brand` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nameEn` to the `Category` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nameFr` to the `Category` table without a default value. This is not possible if the table is not empty.
  - Added the required column `titleFr` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `answerFr` to the `FaqItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `questionFr` to the `FaqItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `titleFr` to the `Page` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nameFr` to the `Product` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nameEn` to the `Profession` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nameFr` to the `Profession` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nameFr` to the `Slider` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Article" ADD COLUMN     "badgeEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "badgeFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "bodyHtmlEn" TEXT,
ADD COLUMN     "bodyHtmlFr" TEXT,
ADD COLUMN     "bottomBanner" JSONB,
ADD COLUMN     "callout" JSONB,
ADD COLUMN     "categoriesEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "categoriesFr" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "categoryEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "categoryFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "ctaButtons" JSONB,
ADD COLUMN     "imageAltEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "imageAltFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "introEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "introFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "metaEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "metaFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "ogImage" TEXT,
ADD COLUMN     "publishedDateLabelEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "publishedDateLabelFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "sections" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "seoDescriptionEn" TEXT,
ADD COLUMN     "seoDescriptionFr" TEXT,
ADD COLUMN     "seoTitleEn" TEXT,
ADD COLUMN     "seoTitleFr" TEXT,
ADD COLUMN     "sidebarTitleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "sidebarTitleFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "subtitleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "subtitleFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "tagsEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "tagsFr" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "titleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "titleFr" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Brand" ADD COLUMN     "breadcrumbName" TEXT,
ADD COLUMN     "countryEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "countryFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "devicesSectionTitleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "devicesSectionTitleFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "externalSiteLabelEn" TEXT,
ADD COLUMN     "externalSiteLabelFr" TEXT,
ADD COLUMN     "fullDescEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "fullDescFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroBadgeEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroBadgeFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroImageAltEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroImageAltFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroSubtitleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroSubtitleFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroTitleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroTitleFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "ogImage" TEXT,
ADD COLUMN     "scientificPrinciplesEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "scientificPrinciplesFr" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "seoDescriptionEn" TEXT,
ADD COLUMN     "seoDescriptionFr" TEXT,
ADD COLUMN     "seoTitleEn" TEXT,
ADD COLUMN     "seoTitleFr" TEXT,
ADD COLUMN     "shortDescEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "shortDescFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "taglineEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "taglineFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "targetAudiencesEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "targetAudiencesFr" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "descriptionEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "descriptionFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "nameEn" TEXT NOT NULL,
ADD COLUMN     "nameFr" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "badgeEn" TEXT,
ADD COLUMN     "badgeFr" TEXT,
ADD COLUMN     "ctaLabelEn" TEXT,
ADD COLUMN     "ctaLabelFr" TEXT,
ADD COLUMN     "dateEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "dateFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "descriptionEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "descriptionFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "durationEn" TEXT,
ADD COLUMN     "durationFr" TEXT,
ADD COLUMN     "imageAltEn" TEXT,
ADD COLUMN     "imageAltFr" TEXT,
ADD COLUMN     "instructor" TEXT,
ADD COLUMN     "instructorRoleEn" TEXT,
ADD COLUMN     "instructorRoleFr" TEXT,
ADD COLUMN     "locationEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "locationFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "objectivesEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "objectivesFr" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "priceEn" TEXT,
ADD COLUMN     "priceFr" TEXT,
ADD COLUMN     "targetAudienceEn" TEXT,
ADD COLUMN     "targetAudienceFr" TEXT,
ADD COLUMN     "titleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "titleFr" TEXT NOT NULL,
ADD COLUMN     "typeEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "typeFr" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "FaqItem" ADD COLUMN     "answerEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "answerFr" TEXT NOT NULL,
ADD COLUMN     "questionEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "questionFr" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "MediaAsset" ADD COLUMN     "altEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "altFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "titleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "titleFr" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Page" ADD COLUMN     "bodyHtmlEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "bodyHtmlFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroBadgeEn" TEXT,
ADD COLUMN     "heroBadgeFr" TEXT,
ADD COLUMN     "heroPrimaryCtaLabelEn" TEXT,
ADD COLUMN     "heroPrimaryCtaLabelFr" TEXT,
ADD COLUMN     "heroSecondaryCtaLabelEn" TEXT,
ADD COLUMN     "heroSecondaryCtaLabelFr" TEXT,
ADD COLUMN     "ogImage" TEXT,
ADD COLUMN     "seoDescriptionEn" TEXT,
ADD COLUMN     "seoDescriptionFr" TEXT,
ADD COLUMN     "seoTitleEn" TEXT,
ADD COLUMN     "seoTitleFr" TEXT,
ADD COLUMN     "subtitleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "subtitleFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "titleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "titleFr" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "altImage" TEXT,
ADD COLUMN     "applicationsEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "applicationsFr" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "badgeEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "badgeFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "benefitsEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "benefitsFr" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "categoryEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "categoryFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "clinicalIndicationsEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "clinicalIndicationsFr" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "descriptionEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "descriptionFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "imageAltEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "imageAltFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "keyFeaturesEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "keyFeaturesFr" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "nameEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "nameFr" TEXT NOT NULL,
ADD COLUMN     "ogImage" TEXT,
ADD COLUMN     "reference" TEXT,
ADD COLUMN     "seoDescriptionEn" TEXT,
ADD COLUMN     "seoDescriptionFr" TEXT,
ADD COLUMN     "seoTitleEn" TEXT,
ADD COLUMN     "seoTitleFr" TEXT,
ADD COLUMN     "subtitleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "subtitleFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "taglineEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "taglineFr" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Profession" ADD COLUMN     "accompanimentTextEn" TEXT,
ADD COLUMN     "accompanimentTextFr" TEXT,
ADD COLUMN     "heroBadgeEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroBadgeFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroCtaLabelEn" TEXT,
ADD COLUMN     "heroCtaLabelFr" TEXT,
ADD COLUMN     "heroHeadlineEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroHeadlineFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroImageAltEn" TEXT,
ADD COLUMN     "heroImageAltFr" TEXT,
ADD COLUMN     "heroSubheadlineEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroSubheadlineFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "nameEn" TEXT NOT NULL,
ADD COLUMN     "nameFr" TEXT NOT NULL,
ADD COLUMN     "navTitleEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "navTitleFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "ogImage" TEXT,
ADD COLUMN     "overviewEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "overviewFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "seoDescriptionEn" TEXT,
ADD COLUMN     "seoDescriptionFr" TEXT,
ADD COLUMN     "seoTitleEn" TEXT,
ADD COLUMN     "seoTitleFr" TEXT,
ADD COLUMN     "solutionsSectionSubtitleEn" TEXT,
ADD COLUMN     "solutionsSectionSubtitleFr" TEXT,
ADD COLUMN     "solutionsSectionTitleEn" TEXT,
ADD COLUMN     "solutionsSectionTitleFr" TEXT,
ADD COLUMN     "whatsappIntroEn" TEXT,
ADD COLUMN     "whatsappIntroFr" TEXT,
ADD COLUMN     "whyChooseUsEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "whyChooseUsFr" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Reference" ADD COLUMN     "categoryEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "categoryFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "quoteEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "quoteFr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "representativeEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "representativeFr" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Slider" ADD COLUMN     "nameEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "nameFr" TEXT NOT NULL;
