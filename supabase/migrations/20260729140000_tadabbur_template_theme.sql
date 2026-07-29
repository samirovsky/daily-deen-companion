ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS tadabbur_template TEXT,
  ADD COLUMN IF NOT EXISTS app_theme TEXT;
