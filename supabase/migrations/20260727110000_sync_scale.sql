-- Scale/sync support:
-- 1. Incremental cloud->local pulls filter on (user_id, updated_at); RLS
--    constrains user_id, so this index keeps each pull O(log n) regardless
--    of table size.
CREATE INDEX IF NOT EXISTS idx_daily_logs_user_updated
  ON public.daily_logs (user_id, updated_at);

-- 2. The profile now syncs the UI language preference across devices.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS language TEXT;
