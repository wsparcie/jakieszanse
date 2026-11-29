-- Case-insensitive uniqueness for account emails. The application lowercases and trims on
-- register/login/forgot/resend, and the previous migration lowercased existing rows; this index
-- makes the database enforce it so a case-variant duplicate can never be inserted.
-- Fails if case-variant duplicates remain: resolve them first with
--   SELECT lower(email), count(*) FROM "User" GROUP BY 1 HAVING count(*) > 1;
CREATE UNIQUE INDEX "User_email_lower_key" ON "User" (lower("email"));
