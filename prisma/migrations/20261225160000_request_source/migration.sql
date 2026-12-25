-- Requests can also be added by the team: where they came from, and who added them.
CREATE TYPE "RequestSource" AS ENUM ('website', 'phone', 'whatsapp', 'email', 'visit', 'event', 'other');
ALTER TABLE "Message" ADD COLUMN "source" "RequestSource" NOT NULL DEFAULT 'website';
ALTER TABLE "Message" ADD COLUMN "createdBy" TEXT;
