-- Reviewed additions only. Run as a single transaction after separate approval.
BEGIN;
LOCK TABLE plants, citations, alternatives IN SHARE ROW EXCLUSIVE MODE;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM plants WHERE id IN ('common-sunflower', 'daylily', 'lily-of-the-valley', 'calla-lily')
    OR lower(scientific_name) IN ('helianthus annuus', 'hemerocallis spp.', 'convallaria majalis', 'zantedeschia aethiopica'))
  THEN RAISE EXCEPTION 'Phase 2C identity already exists'; END IF;
  IF (SELECT count(*) FROM plants WHERE id IN ('rose', 'common-snapdragon') AND safety_status = 'non_toxic') <> 2
  THEN RAISE EXCEPTION 'Missing or changed alternatives'; END IF;
END $$;

INSERT INTO plants (id, common_name, scientific_name, aka_names, flower_colors, primary_image_url, photo_urls, safety_status) VALUES
  ('common-sunflower', 'Common Sunflower', 'Helianthus annuus', ARRAY['Annual Sunflower', 'Kansas Sunflower']::text[], ARRAY['yellow']::text[], '/plant-photos/common-sunflower/1.webp', ARRAY['/plant-photos/common-sunflower/1.webp', '/plant-photos/common-sunflower/2.webp', '/plant-photos/common-sunflower/3.webp']::text[], 'non_toxic'),
  ('daylily', 'Daylily', 'Hemerocallis spp.', ARRAY['Day Lily']::text[], ARRAY['orange', 'yellow', 'red']::text[], '/plant-photos/daylily/1.webp', ARRAY['/plant-photos/daylily/1.webp', '/plant-photos/daylily/2.webp', '/plant-photos/daylily/3.webp']::text[], 'highly_toxic'),
  ('lily-of-the-valley', 'Lily of the Valley', 'Convallaria majalis', ARRAY[]::text[], ARRAY['white']::text[], '/plant-photos/lily-of-the-valley/1.webp', ARRAY['/plant-photos/lily-of-the-valley/1.webp', '/plant-photos/lily-of-the-valley/2.webp', '/plant-photos/lily-of-the-valley/3.webp']::text[], 'highly_toxic'),
  ('calla-lily', 'Calla Lily', 'Zantedeschia aethiopica', ARRAY['White Arum', 'Florist’s Calla']::text[], ARRAY['white']::text[], '/plant-photos/calla-lily/1.webp', ARRAY['/plant-photos/calla-lily/1.webp', '/plant-photos/calla-lily/2.webp', '/plant-photos/calla-lily/3.webp']::text[], 'unknown');
INSERT INTO citations (plant_id, source_name, source_url) VALUES
  ('common-sunflower', 'Comal Pet Hospital - Non-toxic plants for cats', 'https://comalpethospital.com/blog/non-toxic-plants-for-cats/'),
  ('daylily', 'ASPCA Animal Poison Control - Day Lilies (many varieties)', 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/day-lilies-many-varieties'),
  ('lily-of-the-valley', 'ASPCA Animal Poison Control - Lily of the Valley', 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/lily-valley'),
  ('calla-lily', 'ASPCA Animal Poison Control - Calla Lily', 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/calla-lily');
INSERT INTO alternatives (toxic_plant_id, safe_plant_id) VALUES
  ('daylily', 'rose'),
  ('daylily', 'common-snapdragon'),
  ('daylily', 'common-sunflower'),
  ('lily-of-the-valley', 'rose'),
  ('lily-of-the-valley', 'common-snapdragon'),
  ('lily-of-the-valley', 'common-sunflower'),
  ('calla-lily', 'rose'),
  ('calla-lily', 'common-snapdragon'),
  ('calla-lily', 'common-sunflower');
COMMIT;
