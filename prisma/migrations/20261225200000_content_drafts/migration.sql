-- Changes to published content that visitors don't see yet. Emptied when published.
ALTER TABLE "Article" ADD COLUMN "draft" JSONB;
ALTER TABLE "Event" ADD COLUMN "draft" JSONB;
