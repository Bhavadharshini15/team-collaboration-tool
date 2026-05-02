-- Phase 3: Real-time & Messaging additions
-- Adds unique constraint to message_mentions if missing,
-- and creates a project_id-nullable DM channel workaround index.

-- Ensure message_mentions has a unique constraint (safe re-run)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'message_mentions_message_id_user_id_key'
      AND conrelid = 'message_mentions'::regclass
  ) THEN
    ALTER TABLE message_mentions
      ADD CONSTRAINT message_mentions_message_id_user_id_key
      UNIQUE (message_id, user_id);
  END IF;
END $$;

-- Index for fast unread notification lookup
CREATE INDEX IF NOT EXISTS idx_notifications_user_read
  ON notifications(user_id, read);

-- Index for DM channel lookup
CREATE INDEX IF NOT EXISTS idx_channels_is_direct
  ON channels(is_direct)
  WHERE is_direct = TRUE;

-- Index for activity feed ordering
CREATE INDEX IF NOT EXISTS idx_activities_user_id
  ON activities(user_id);
