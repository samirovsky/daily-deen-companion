-- Multi-unit Quran tracking, surah reading goals, and practice presets.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS quran_unit TEXT,
  ADD COLUMN IF NOT EXISTS surah_goals JSONB,
  ADD COLUMN IF NOT EXISTS practice_preset TEXT,
  ADD COLUMN IF NOT EXISTS enabled_tasks JSONB;
