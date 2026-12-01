-- =============================================================================
-- Migration: V11__profile_avatar_longtext.sql
-- Description: Expand users.avatar_url to MEDIUMTEXT for persistent compressed
--              camera/gallery photos and add optional bio column.
-- =============================================================================

ALTER TABLE users MODIFY COLUMN avatar_url MEDIUMTEXT NULL;

ALTER TABLE users ADD COLUMN bio TEXT NULL;
