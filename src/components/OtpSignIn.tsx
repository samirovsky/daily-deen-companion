import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { KeyRound, Mail } from "lucide-react";

// Email one-time-code sign-in. No password, no OAuth redirect, no external
// provider config: Supabase emails a 6-digit code and verifyOtp exchanges it
// for a session. Access rights are NOT decided here — signing in grants
// nothing by itself; RLS (public.is_admin()) remains the only boundary.
export function OtpSignIn() {
  const { t } = useI18n();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { shouldCreateUser: true },
    });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    setStep("code");
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: code.trim(),
      type: "email",
    });
    setBusy(false);
    if (error) setError(error.message);
    // On success onAuthStateChange fires and the caller re-renders.
  };

  return (
    <div className="w-full max-w-sm mx-auto card-surface p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-serif font-medium text-ink flex items-center gap-2">
          <KeyRound className="size-4 text-gold" />
          {t("otp.title")}
        </h2>
        <p className="text-xs text-zinc-500">
          {step === "email" ? t("otp.desc") : t("otp.codeSent", { email })}
        </p>
      </div>

      {step === "email" ? (
        <form onSubmit={sendCode} className="space-y-3">
          <label className="block space-y-1.5">
            <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
              {t("otp.email")}
            </span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 rounded-lg border border-surface bg-surface px-3 text-sm"
              data-testid="otp-email"
            />
          </label>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full h-10 rounded-lg bg-ink text-sand text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            data-testid="otp-send"
          >
            <Mail className="size-4" />
            {busy ? "…" : t("otp.sendCode")}
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-3">
          <label className="block space-y-1.5">
            <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
              {t("otp.code")}
            </span>
            <input
              type="text"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              minLength={6}
              maxLength={10}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-10 rounded-lg border border-surface bg-surface px-3 text-sm tracking-[0.3em] text-center"
              data-testid="otp-code"
            />
          </label>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full h-10 rounded-lg bg-ink text-sand text-sm font-medium disabled:opacity-50"
            data-testid="otp-verify"
          >
            {busy ? "…" : t("otp.verify")}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setCode("");
              setError(null);
            }}
            className="w-full text-xs text-zinc-500 hover:text-ink"
          >
            {t("otp.changeEmail")}
          </button>
        </form>
      )}
    </div>
  );
}
