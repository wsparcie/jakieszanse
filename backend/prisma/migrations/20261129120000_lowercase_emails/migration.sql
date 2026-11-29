-- Emails are now normalised to lower case at register/login/lookup.
-- Only rewrite rows that cannot collide with another account; any remaining mixed-case
-- rows (case-variant duplicates) must be resolved manually:
--   SELECT lower(email), count(*) FROM "User" GROUP BY 1 HAVING count(*) > 1;
UPDATE "User" u
SET "email" = lower(u."email")
WHERE u."email" <> lower(u."email")
  AND NOT EXISTS (
    SELECT 1 FROM "User" o WHERE o."id" <> u."id" AND lower(o."email") = lower(u."email")
  );
