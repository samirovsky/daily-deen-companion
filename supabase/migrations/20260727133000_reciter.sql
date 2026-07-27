-- Quran reciter preference for recitation audio playback.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS reciter TEXT;
