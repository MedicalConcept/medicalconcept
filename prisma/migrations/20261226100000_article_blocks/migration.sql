-- The content of an article becomes one ordered list of blocks, in any order,
-- instead of fixed fields: introduction, sections, gallery, callout, buttons.
ALTER TABLE "Article" ADD COLUMN "blocks" JSONB NOT NULL DEFAULT '[]';

CREATE FUNCTION pg_temp.escaped(value text) RETURNS text LANGUAGE sql AS $$
  SELECT replace(replace(replace(coalesce(value, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;')
$$;

-- Plain text with empty lines between paragraphs, and an optional list.
CREATE FUNCTION pg_temp.rich(content text, bullets jsonb) RETURNS text LANGUAGE sql AS $$
  SELECT
    coalesce((SELECT string_agg('<p>' || pg_temp.escaped(btrim(part, E' \n\r\t')) || '</p>', '' ORDER BY n)
      FROM regexp_split_to_table(coalesce(content, ''), E'\n{2,}') WITH ORDINALITY AS p(part, n) WHERE btrim(part, E' \n\r\t') <> ''), '')
    || coalesce((SELECT '<ul>' || string_agg('<li>' || pg_temp.escaped(btrim(item)) || '</li>', '' ORDER BY n) || '</ul>'
      FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(bullets) = 'array' THEN bullets ELSE '[]' END) WITH ORDINALITY AS b(item, n) WHERE btrim(item) <> ''), '')
$$;

CREATE FUNCTION pg_temp.texts(source jsonb, names text[]) RETURNS jsonb LANGUAGE sql AS $$
  SELECT jsonb_object_agg(name, coalesce(source ->> name, '')) FROM unnest(names) AS name
$$;

-- `row` is an article, or the changes waiting to be published.
CREATE FUNCTION pg_temp.blocks(source jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE
  result jsonb := '[]';
  item jsonb;
  photos jsonb;
BEGIN
  IF coalesce(source ->> 'bodyHtmlFr', '') || coalesce(source ->> 'bodyHtmlEn', '') || coalesce(source ->> 'videoUrl', '') || coalesce(source ->> 'pdfUrl', '') <> '' THEN
    RAISE EXCEPTION 'Article % has a free text, a video or a PDF: convert it by hand first', source ->> 'slugFr';
  END IF;

  IF jsonb_typeof(source -> 'gallery') = 'array' AND jsonb_array_length(source -> 'gallery') > 0 THEN
    SELECT jsonb_agg(pg_temp.texts(photo, ARRAY['url', 'altFr', 'altEn', 'captionFr', 'captionEn']) ORDER BY n) INTO photos
      FROM jsonb_array_elements(source -> 'gallery') WITH ORDINALITY AS g(photo, n);
    result := result || jsonb_build_array(jsonb_build_object('type', 'gallery', 'photos', photos));
  END IF;

  IF coalesce(source ->> 'introFr', '') || coalesce(source ->> 'introEn', '') <> '' THEN
    result := result || jsonb_build_array(jsonb_build_object('type', 'text', 'anchor', '', 'titleFr', '', 'titleEn', '',
      'htmlFr', pg_temp.rich(source ->> 'introFr', NULL), 'htmlEn', pg_temp.rich(source ->> 'introEn', NULL)));
  END IF;

  IF jsonb_typeof(source -> 'sections') = 'array' THEN
    FOR item IN SELECT section FROM jsonb_array_elements(source -> 'sections') WITH ORDINALITY AS s(section, n) ORDER BY n LOOP
      result := result || jsonb_build_array(jsonb_build_object('type', 'text', 'anchor', coalesce(item ->> 'id', ''),
        'titleFr', coalesce(item ->> 'titleFr', ''), 'titleEn', coalesce(item ->> 'titleEn', ''),
        'htmlFr', pg_temp.rich(item ->> 'contentFr', item -> 'bulletsFr'), 'htmlEn', pg_temp.rich(item ->> 'contentEn', item -> 'bulletsEn')));
    END LOOP;
  END IF;

  item := source -> 'callout';
  IF jsonb_typeof(item) = 'object' AND coalesce(item ->> 'titleFr', '') || coalesce(item ->> 'titleEn', '') || coalesce(item ->> 'descriptionFr', '') || coalesce(item ->> 'descriptionEn', '') <> '' THEN
    result := result || jsonb_build_array('{"type":"box"}'::jsonb || pg_temp.texts(item, ARRAY['titleFr', 'titleEn', 'descriptionFr', 'descriptionEn', 'linkTextFr', 'linkTextEn', 'linkUrl']));
  END IF;

  item := source -> 'ctaButtons';
  IF jsonb_typeof(item) = 'object' AND coalesce(item ->> 'primaryTextFr', '') || coalesce(item ->> 'primaryTextEn', '') || coalesce(item ->> 'secondaryTextFr', '') || coalesce(item ->> 'secondaryTextEn', '') <> '' THEN
    result := result || jsonb_build_array('{"type":"buttons"}'::jsonb || pg_temp.texts(item, ARRAY['primaryTextFr', 'primaryTextEn', 'primaryUrl', 'secondaryTextFr', 'secondaryTextEn', 'secondaryUrl']));
  END IF;
  RETURN result;
END
$$;

UPDATE "Article" SET "blocks" = pg_temp.blocks(to_jsonb("Article"));
UPDATE "Article" SET "draft" = ("draft" || jsonb_build_object('blocks', pg_temp.blocks("draft"))) - ARRAY['introFr', 'introEn', 'sections', 'gallery', 'callout', 'ctaButtons']
  WHERE jsonb_typeof("draft") = 'object';

ALTER TABLE "Article" DROP COLUMN "introFr", DROP COLUMN "introEn", DROP COLUMN "bodyHtmlFr", DROP COLUMN "bodyHtmlEn", DROP COLUMN "sections",
  DROP COLUMN "gallery", DROP COLUMN "callout", DROP COLUMN "ctaButtons", DROP COLUMN "pdfUrl", DROP COLUMN "videoUrl";
