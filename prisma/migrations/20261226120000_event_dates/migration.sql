-- Real dates instead of texts: the site writes them itself and knows when an event is over.
ALTER TABLE "Event" ADD COLUMN "dateStart" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Event" ADD COLUMN "dateEnd" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Event" ADD COLUMN "startTime" TEXT NOT NULL DEFAULT '';

UPDATE "Event" SET "dateStart" = '2026-05-16', "dateEnd" = '2026-05-17' WHERE "id" = 'event-1' AND lower("dateFr") = '16 & 17 mai 2026';
UPDATE "Event" SET "dateStart" = '2026-06-06' WHERE "id" = 'event-2' AND lower("dateFr") = '06 juin 2026';
UPDATE "Event" SET "dateStart" = '2026-06-24', "startTime" = '19:00' WHERE "id" = 'event-3' AND lower("dateFr") LIKE '24 juin 2026%';
UPDATE "Event" SET "dateStart" = '2026-09-25', "dateEnd" = '2026-09-27' WHERE "id" = 'event-4' AND lower("dateFr") = '25 au 27 septembre 2026';

-- Stop rather than lose a date that was not converted above.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "Event" WHERE ("dateFr" <> '' AND "dateStart" = '') OR coalesce("draft"->>'dateFr', '') <> '') THEN
    RAISE EXCEPTION 'Some events still have a date written as text: convert them first.';
  END IF;
END $$;

ALTER TABLE "Event" DROP COLUMN "dateFr", DROP COLUMN "dateEn";
