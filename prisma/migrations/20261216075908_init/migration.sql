-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('superadmin', 'admin', 'editor');

-- CreateEnum
CREATE TYPE "AuditStatus" AS ENUM ('success', 'failure', 'blocked');

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('published', 'draft', 'archived', 'scheduled', 'trash');

-- CreateEnum
CREATE TYPE "ArticleType" AS ENUM ('article', 'event', 'congres');

-- CreateEnum
CREATE TYPE "EventKind" AS ENUM ('upcoming', 'training-card', 'past', 'academy');

-- CreateEnum
CREATE TYPE "MessageStatus" AS ENUM ('unread', 'read', 'archived');

-- CreateEnum
CREATE TYPE "FormCategory" AS ENUM ('CONTACT', 'DEMO', 'QUOTE', 'SAV');

-- CreateEnum
CREATE TYPE "MediaKind" AS ENUM ('image', 'document', 'video', 'svg');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'editor',
    "passwordHash" TEXT NOT NULL,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "username" TEXT NOT NULL,
    "ip" TEXT NOT NULL DEFAULT '',
    "userAgent" TEXT NOT NULL DEFAULT '',
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "details" TEXT,
    "status" "AuditStatus" NOT NULL DEFAULT 'success',

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Brand" (
    "id" TEXT NOT NULL,
    "slugFr" TEXT NOT NULL,
    "slugEn" TEXT NOT NULL,
    "logoUrl" TEXT NOT NULL DEFAULT '',
    "coverImageUrl" TEXT,
    "heroImageUrl" TEXT NOT NULL DEFAULT '',
    "heroLayout" TEXT NOT NULL DEFAULT 'split-6',
    "heroTitleLarge" BOOLEAN NOT NULL DEFAULT false,
    "heroImageFit" TEXT NOT NULL DEFAULT 'contain',
    "heroImageAspectClass" TEXT NOT NULL DEFAULT '',
    "contactBrandParam" TEXT,
    "devicesLayout" TEXT NOT NULL DEFAULT 'grid-2',
    "externalSiteUrl" TEXT,
    "brochurePdf" TEXT NOT NULL DEFAULT '',
    "clinicalBenefits" JSONB NOT NULL DEFAULT '[]',
    "featureCards" JSONB NOT NULL DEFAULT '[]',
    "audiences" JSONB NOT NULL DEFAULT '[]',
    "gallery" JSONB NOT NULL DEFAULT '[]',
    "techSheetsBanner" JSONB,
    "comparisonSection" JSONB,
    "catalogComparisonTable" JSONB,
    "bottomCta" JSONB,
    "robotsIndex" BOOLEAN NOT NULL DEFAULT true,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Brand_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "subcategories" JSONB NOT NULL DEFAULT '[]',
    "order" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "brandId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "subcategoryId" TEXT,
    "professionIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "image" TEXT NOT NULL DEFAULT '',
    "imageFit" TEXT NOT NULL DEFAULT 'contain',
    "hasPhotoToggle" BOOLEAN NOT NULL DEFAULT false,
    "contactQueryParam" TEXT NOT NULL DEFAULT 'device',
    "gallery" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "specs" JSONB NOT NULL DEFAULT '[]',
    "techTables" JSONB NOT NULL DEFAULT '[]',
    "brochurePdfName" TEXT NOT NULL DEFAULT '',
    "brochurePdfSize" TEXT NOT NULL DEFAULT '',
    "brochureUrl" TEXT,
    "techSheetPdfUrl" TEXT,
    "videoUrl" TEXT,
    "relatedProductIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "showInCustomLayout" BOOLEAN NOT NULL DEFAULT true,
    "showInCatalog" BOOLEAN NOT NULL DEFAULT true,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "deletedAt" TIMESTAMP(3),
    "robotsIndex" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Profession" (
    "id" TEXT NOT NULL,
    "slugFr" TEXT NOT NULL,
    "slugEn" TEXT NOT NULL,
    "icon" TEXT,
    "heroVariant" TEXT NOT NULL DEFAULT 'tint',
    "heroImageUrl" TEXT,
    "coverImageUrl" TEXT,
    "heroCtaUrl" TEXT,
    "expectationsBgClass" TEXT,
    "expectationsTopBorderClass" TEXT,
    "section4Variant" TEXT NOT NULL DEFAULT 'testimonials',
    "expectations" JSONB NOT NULL DEFAULT '[]',
    "benefits" JSONB NOT NULL DEFAULT '[]',
    "solutionsItems" JSONB NOT NULL DEFAULT '[]',
    "testimonials" JSONB NOT NULL DEFAULT '[]',
    "faqs" JSONB NOT NULL DEFAULT '[]',
    "testimonial" JSONB,
    "bottomCta" JSONB,
    "customConfig" JSONB,
    "recommendedBrandIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "recommendedDeviceIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "robotsIndex" BOOLEAN NOT NULL DEFAULT true,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Profession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Article" (
    "id" TEXT NOT NULL,
    "slugFr" TEXT NOT NULL,
    "slugEn" TEXT NOT NULL,
    "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "type" "ArticleType" NOT NULL DEFAULT 'article',
    "publishedAt" TIMESTAMP(3),
    "scheduledAt" TIMESTAMP(3),
    "imageUrl" TEXT NOT NULL DEFAULT '',
    "coverImageUrl" TEXT,
    "gallery" JSONB NOT NULL DEFAULT '[]',
    "pdfUrl" TEXT,
    "videoUrl" TEXT,
    "relatedSlugs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "status" "PublishStatus" NOT NULL DEFAULT 'draft',
    "deletedAt" TIMESTAMP(3),
    "robotsIndex" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Article_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "kind" "EventKind" NOT NULL DEFAULT 'upcoming',
    "brandRelated" TEXT,
    "seatsTotal" INTEGER,
    "seatsLeft" INTEGER,
    "imageUrl" TEXT,
    "ctaUrl" TEXT,
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "order" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reference" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL DEFAULT '',
    "installedBrands" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "logoUrl" TEXT,
    "imageUrl" TEXT,
    "year" TEXT NOT NULL DEFAULT '',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FaqItem" (
    "id" TEXT NOT NULL,
    "scope" TEXT NOT NULL DEFAULT 'general',
    "order" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FaqItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Page" (
    "id" TEXT NOT NULL,
    "systemKey" TEXT,
    "slugFr" TEXT NOT NULL,
    "slugEn" TEXT NOT NULL,
    "heroImageUrl" TEXT,
    "heroSecondaryImageUrl" TEXT,
    "heroBackgroundImageUrl" TEXT,
    "heroPrimaryCtaUrl" TEXT,
    "heroSecondaryCtaUrl" TEXT,
    "blocks" JSONB NOT NULL DEFAULT '[]',
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "deletedAt" TIMESTAMP(3),
    "robotsIndex" BOOLEAN NOT NULL DEFAULT true,
    "canonicalUrl" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Page_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Slider" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "location" TEXT NOT NULL DEFAULT '',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "slides" JSONB NOT NULL DEFAULT '[]',
    "order" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Slider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MediaAsset" (
    "id" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "kind" "MediaKind" NOT NULL DEFAULT 'image',
    "sizeBytes" INTEGER NOT NULL DEFAULT 0,
    "width" INTEGER,
    "height" INTEGER,
    "folder" TEXT NOT NULL DEFAULT 'general',
    "url" TEXT NOT NULL,
    "optimizedUrl" TEXT,
    "thumbnailUrl" TEXT,
    "mediumUrl" TEXT,
    "usedIn" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "referenceId" TEXT NOT NULL,
    "formCategory" "FormCategory" NOT NULL,
    "status" "MessageStatus" NOT NULL DEFAULT 'unread',
    "fullName" TEXT NOT NULL,
    "company" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "profession" TEXT,
    "city" TEXT,
    "device" TEXT,
    "requestType" TEXT,
    "serialNumber" TEXT,
    "urgency" TEXT,
    "message" TEXT NOT NULL DEFAULT '',
    "attachmentMeta" JSONB,
    "smtpDelivered" BOOLEAN NOT NULL DEFAULT false,
    "adminNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RedirectRule" (
    "id" TEXT NOT NULL,
    "fromPath" TEXT NOT NULL,
    "toPath" TEXT NOT NULL,
    "statusCode" INTEGER NOT NULL DEFAULT 301,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "hits" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RedirectRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteConfig" (
    "key" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteConfig_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE INDEX "AuditLog_timestamp_idx" ON "AuditLog"("timestamp");

-- CreateIndex
CREATE INDEX "AuditLog_username_timestamp_idx" ON "AuditLog"("username", "timestamp");

-- CreateIndex
CREATE INDEX "AuditLog_entity_entityId_idx" ON "AuditLog"("entity", "entityId");

-- CreateIndex
CREATE INDEX "AuditLog_status_timestamp_idx" ON "AuditLog"("status", "timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "Brand_slugFr_key" ON "Brand"("slugFr");

-- CreateIndex
CREATE UNIQUE INDEX "Brand_slugEn_key" ON "Brand"("slugEn");

-- CreateIndex
CREATE INDEX "Brand_active_order_idx" ON "Brand"("active", "order");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "Category_active_order_idx" ON "Category"("active", "order");

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE INDEX "Product_brandId_status_order_idx" ON "Product"("brandId", "status", "order");

-- CreateIndex
CREATE INDEX "Product_categoryId_status_order_idx" ON "Product"("categoryId", "status", "order");

-- CreateIndex
CREATE INDEX "Product_status_showInCatalog_order_idx" ON "Product"("status", "showInCatalog", "order");

-- CreateIndex
CREATE INDEX "Product_featured_idx" ON "Product"("featured");

-- CreateIndex
CREATE UNIQUE INDEX "Profession_slugFr_key" ON "Profession"("slugFr");

-- CreateIndex
CREATE UNIQUE INDEX "Profession_slugEn_key" ON "Profession"("slugEn");

-- CreateIndex
CREATE INDEX "Profession_active_order_idx" ON "Profession"("active", "order");

-- CreateIndex
CREATE UNIQUE INDEX "Article_slugFr_key" ON "Article"("slugFr");

-- CreateIndex
CREATE UNIQUE INDEX "Article_slugEn_key" ON "Article"("slugEn");

-- CreateIndex
CREATE INDEX "Article_status_publishedAt_idx" ON "Article"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "Article_type_status_idx" ON "Article"("type", "status");

-- CreateIndex
CREATE INDEX "Article_featured_idx" ON "Article"("featured");

-- CreateIndex
CREATE INDEX "Event_kind_status_order_idx" ON "Event"("kind", "status", "order");

-- CreateIndex
CREATE INDEX "Reference_active_order_idx" ON "Reference"("active", "order");

-- CreateIndex
CREATE INDEX "FaqItem_scope_active_order_idx" ON "FaqItem"("scope", "active", "order");

-- CreateIndex
CREATE UNIQUE INDEX "Page_systemKey_key" ON "Page"("systemKey");

-- CreateIndex
CREATE UNIQUE INDEX "Page_slugFr_key" ON "Page"("slugFr");

-- CreateIndex
CREATE UNIQUE INDEX "Page_slugEn_key" ON "Page"("slugEn");

-- CreateIndex
CREATE INDEX "Page_status_order_idx" ON "Page"("status", "order");

-- CreateIndex
CREATE UNIQUE INDEX "Slider_key_key" ON "Slider"("key");

-- CreateIndex
CREATE UNIQUE INDEX "MediaAsset_filename_key" ON "MediaAsset"("filename");

-- CreateIndex
CREATE INDEX "MediaAsset_folder_createdAt_idx" ON "MediaAsset"("folder", "createdAt");

-- CreateIndex
CREATE INDEX "MediaAsset_kind_idx" ON "MediaAsset"("kind");

-- CreateIndex
CREATE UNIQUE INDEX "Message_referenceId_key" ON "Message"("referenceId");

-- CreateIndex
CREATE INDEX "Message_status_createdAt_idx" ON "Message"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Message_formCategory_createdAt_idx" ON "Message"("formCategory", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RedirectRule_fromPath_key" ON "RedirectRule"("fromPath");

-- CreateIndex
CREATE INDEX "RedirectRule_active_idx" ON "RedirectRule"("active");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
