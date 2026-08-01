import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { Moon } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Daily Ihsan" },
      { name: "robots", content: "noindex" },
      { name: "description", content: "Sign in to sync your Islamic journey across devices." },
      { property: "og:title", content: "Sign in — Daily Ihsan" },
      { property: "og:description", content: "Sign in to sync your daily practice." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { t } = useI18n();
  const nav = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) nav({ to: "/" });
    });
  }, [nav]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      nav({ to: "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth.genericError"));
    } finally {
      setBusy(false);
    }
  };

  // Standard Supabase OAuth. The old Lovable proxy called /~oauth/initiate on
  // the current origin — an endpoint that only exists on Lovable hosting, so it
  // 404'd on Vercel. This path works on any host once the Google provider has
  // real client credentials (see docs/OPERATIONS.md).
  const google = async () => {
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) setError(error.message ?? t("auth.googleError"));
    // On success the browser navigates away to Google.
  };

  return (
    <div className="min-h-screen bg-background geometric-pattern flex flex-col items-center justify-center px-6 py-10">
      <Link to="/" className="mb-8 flex items-center gap-2">
        <Moon className="size-5 text-gold" />
        <span className="font-serif text-xl text-ink">Daily Ihsan</span>
      </Link>

      <div className="w-full max-w-sm card-surface p-6 space-y-5">
        <div>
          <h1 className="text-xl font-serif font-medium text-ink">
            {mode === "signin" ? t("auth.welcomeBack") : t("auth.begin")}
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            {mode === "signin" ? t("auth.signinDesc") : t("auth.signupDesc")}
          </p>
        </div>

        <button
          onClick={google}
          className="w-full h-10 rounded-lg border border-surface bg-surface text-sm font-medium text-ink flex items-center justify-center gap-2 hover:bg-parchment"
        >
          <svg className="size-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09A6.98 6.98 0 015.44 12c0-.72.13-1.43.36-2.09V7.07H2.18A11 11 0 001 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/>
          </svg>
          {t("auth.google")}
        </button>

        <div className="flex items-center gap-3">
          <div className="h-px bg-zinc-200 flex-1" />
          <span className="text-[10px] uppercase tracking-widest text-zinc-400">{t("auth.or")}</span>
          <div className="h-px bg-zinc-200 flex-1" />
        </div>

        <form onSubmit={submit} className="space-y-3">
          <label className="block space-y-1.5">
            <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
              {t("auth.email")}
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 rounded-lg border border-surface bg-surface px-3 text-sm"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
              {t("auth.password")}
            </span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 rounded-lg border border-surface bg-surface px-3 text-sm"
            />
          </label>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full h-10 rounded-lg bg-ink text-sand text-sm font-medium disabled:opacity-50"
          >
            {busy ? "…" : mode === "signin" ? t("auth.signIn") : t("auth.createAccount")}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="w-full text-xs text-zinc-500 hover:text-ink"
        >
          {mode === "signin" ? t("auth.switchToSignup") : t("auth.switchToSignin")}
        </button>
      </div>

      <Link to="/" className="mt-6 text-xs text-zinc-500 hover:text-ink">
        {t("auth.continueWithout")}
      </Link>
    </div>
  );
}
