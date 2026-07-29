-- Feedback + automatic error reporting, with admin-only read access.

-- 1. Admin flag. profiles has an "own profile" FOR ALL policy, so a user can
-- UPDATE their own row — the trigger below prevents self-promotion by
-- reverting any is_admin change that does not come from service_role.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.protect_is_admin() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_admin IS DISTINCT FROM OLD.is_admin
     AND current_setting('request.jwt.claims', true)::jsonb->>'role' IS DISTINCT FROM 'service_role' THEN
    NEW.is_admin = OLD.is_admin;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS protect_profiles_is_admin ON public.profiles;
CREATE TRIGGER protect_profiles_is_admin
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_is_admin();

-- Admin allowlist by email: works before the account exists and survives
-- account recreation. No direct grants — only the SECURITY DEFINER function
-- below reads it.
CREATE TABLE IF NOT EXISTS public.admin_emails (email TEXT PRIMARY KEY);
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_emails FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.admin_emails TO service_role;
INSERT INTO public.admin_emails (email) VALUES ('tbib.samir@gmail.com')
  ON CONFLICT (email) DO NOTHING;

-- SECURITY DEFINER so admin policies can read profiles without recursing
-- through the profiles RLS policy.
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS BOOLEAN AS $$
  SELECT COALESCE((SELECT p.is_admin FROM public.profiles p WHERE p.id = auth.uid()), false)
      OR EXISTS (
           SELECT 1 FROM public.admin_emails a
           WHERE a.email = lower(COALESCE(auth.jwt()->>'email', ''))
         );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- Newly created allowlisted accounts get the flag on their profile too.
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, is_admin)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    EXISTS (SELECT 1 FROM public.admin_emails a WHERE a.email = lower(NEW.email))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

REVOKE EXECUTE ON FUNCTION public.protect_is_admin() FROM PUBLIC, anon, authenticated;

-- 2. Automatic crash / anomaly reports.
-- The app is fully usable signed out (local-first), so most reporters have no
-- session: anon may INSERT. Nobody but the admin may ever read them.
CREATE TABLE IF NOT EXISTS public.error_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  kind TEXT NOT NULL CHECK (kind IN ('crash', 'rejection', 'boundary', 'anomaly')),
  message TEXT NOT NULL CHECK (char_length(message) <= 2000),
  stack TEXT CHECK (char_length(stack) <= 8000),
  route TEXT CHECK (char_length(route) <= 300),
  lang TEXT CHECK (char_length(lang) <= 8),
  app_version TEXT CHECK (char_length(app_version) <= 60),
  user_agent TEXT CHECK (char_length(user_agent) <= 400),
  snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  resolved BOOLEAN NOT NULL DEFAULT false
);
ALTER TABLE public.error_reports ENABLE ROW LEVEL SECURITY;
GRANT INSERT ON public.error_reports TO anon, authenticated;
GRANT SELECT, UPDATE ON public.error_reports TO authenticated;
GRANT ALL ON public.error_reports TO service_role;

CREATE POLICY "anyone reports errors" ON public.error_reports
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "admin reads errors" ON public.error_reports
  FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "admin updates errors" ON public.error_reports
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE INDEX IF NOT EXISTS idx_error_reports_created ON public.error_reports (created_at DESC);

-- 3. User feedback — same access model as error reports.
CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('bug', 'idea', 'other')),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 1 AND 4000),
  contact TEXT CHECK (char_length(contact) <= 200),
  route TEXT CHECK (char_length(route) <= 300),
  lang TEXT CHECK (char_length(lang) <= 8),
  app_version TEXT CHECK (char_length(app_version) <= 60),
  resolved BOOLEAN NOT NULL DEFAULT false
);
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
GRANT INSERT ON public.feedback TO anon, authenticated;
GRANT SELECT, UPDATE ON public.feedback TO authenticated;
GRANT ALL ON public.feedback TO service_role;

CREATE POLICY "anyone submits feedback" ON public.feedback
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "admin reads feedback" ON public.feedback
  FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "admin updates feedback" ON public.feedback
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE INDEX IF NOT EXISTS idx_feedback_created ON public.feedback (created_at DESC);
