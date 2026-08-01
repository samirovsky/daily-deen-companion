import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { OtpSignIn } from "@/components/OtpSignIn";
import { useI18n } from "@/lib/i18n";
import { AlertTriangle, ArrowLeft, Check, LogOut, MessageSquare, RefreshCw } from "lucide-react";
import type { Session } from "@supabase/supabase-js";

// Private operations panel. Access is enforced by RLS (public.is_admin()):
// a non-admin session simply receives no rows. The client check below only
// decides what to render — it is not the security boundary. This route is
// deliberately absent from the bottom navigation.
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Daily Ihsan" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

interface ErrorRow {
  id: string;
  created_at: string;
  kind: string;
  message: string;
  stack: string | null;
  route: string | null;
  lang: string | null;
  app_version: string | null;
  user_agent: string | null;
  snapshot: Record<string, unknown>;
  resolved: boolean;
}

interface FeedbackRow {
  id: string;
  created_at: string;
  category: string;
  message: string;
  contact: string | null;
  route: string | null;
  lang: string | null;
  app_version: string | null;
  resolved: boolean;
}

type Tab = "errors" | "feedback";
type Filter = "open" | "all";

function AdminPage() {
  const { t, locale } = useI18n();
  // undefined = still resolving; null = definitely signed out.
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("errors");
  const [filter, setFilter] = useState<Filter>("open");
  const [days, setDays] = useState(30);
  const [errors, setErrors] = useState<ErrorRow[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session === undefined) return; // still resolving — keep "checking"
    if (session === null) {
      setIsAdmin(false);
      return;
    }
    setIsAdmin(null); // re-checking for the new session — avoids a stale "denied" flash
    supabase.rpc("is_admin").then(({ data }) => setIsAdmin(data === true));
  }, [session]);

  const load = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    const since = new Date(Date.now() - days * 86_400_000).toISOString();

    let eq = supabase
      .from("error_reports")
      .select("*")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(200);
    if (filter === "open") eq = eq.eq("resolved", false);

    let fq = supabase
      .from("feedback")
      .select("*")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(200);
    if (filter === "open") fq = fq.eq("resolved", false);

    const [e, f] = await Promise.all([eq, fq]);
    setErrors((e.data ?? []) as unknown as ErrorRow[]);
    setFeedback((f.data ?? []) as unknown as FeedbackRow[]);
    setLoading(false);
  }, [isAdmin, filter, days]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleResolved = async (table: "error_reports" | "feedback", id: string, next: boolean) => {
    await supabase.from(table).update({ resolved: next } as never).eq("id", id);
    void load();
  };

  const when = (iso: string) =>
    new Date(iso).toLocaleString(locale, { dateStyle: "short", timeStyle: "short" });

  // Three explicit non-admin states — never a blank screen:
  // resolving (brief), signed out (OTP sign-in lives ONLY here, on /admin),
  // signed in but not the admin (denied + sign out).
  if (isAdmin === null) {
    return (
      <Shell>
        <p className="text-center text-xs text-zinc-400 py-16">{t("admin.checking")}</p>
      </Shell>
    );
  }

  if (!session) {
    return (
      <Shell>
        <div className="py-8">
          <OtpSignIn />
        </div>
      </Shell>
    );
  }

  if (!isAdmin) {
    return (
      <Shell>
        <div className="text-center py-16 space-y-4">
          <p className="text-sm text-zinc-500">{t("admin.denied")}</p>
          <p className="text-xs text-zinc-400">{session.user.email}</p>
          <button
            onClick={() => void supabase.auth.signOut()}
            className="mx-auto h-9 px-4 rounded-lg border border-surface bg-surface text-xs font-medium text-ink flex items-center justify-center gap-2"
          >
            <LogOut className="size-3.5" /> {t("settings.signOut")}
          </button>
          <div>
            <Link to="/" className="text-xs text-gold">
              ← {t("nav.today")}
            </Link>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 flex gap-2">
          <TabButton active={tab === "errors"} onClick={() => setTab("errors")}>
            <AlertTriangle className="size-3.5" /> {t("admin.errors")} ({errors.length})
          </TabButton>
          <TabButton active={tab === "feedback"} onClick={() => setTab("feedback")}>
            <MessageSquare className="size-3.5" /> {t("admin.feedback")} ({feedback.length})
          </TabButton>
        </div>
        <button
          onClick={() => void load()}
          aria-label={t("admin.refresh")}
          className="size-9 rounded-lg border border-surface bg-surface flex items-center justify-center text-zinc-500"
        >
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as Filter)}
          className="h-9 rounded-lg border border-surface bg-surface px-2 text-xs"
        >
          <option value="open">{t("admin.openOnly")}</option>
          <option value="all">{t("admin.all")}</option>
        </select>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="h-9 rounded-lg border border-surface bg-surface px-2 text-xs"
        >
          {[1, 7, 30, 365].map((d) => (
            <option key={d} value={d}>
              {t("admin.lastDays", { n: d })}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        {tab === "errors" &&
          (errors.length === 0 ? (
            <Empty label={t("admin.noErrors")} />
          ) : (
            errors.map((row) => (
              <div key={row.id} className="card-surface p-3 space-y-2">
                <div className="flex items-start gap-2">
                  <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-destructive/10 text-destructive shrink-0">
                    {row.kind}
                  </span>
                  <button
                    onClick={() => setExpanded(expanded === row.id ? null : row.id)}
                    className="flex-1 text-start min-w-0"
                  >
                    <p className="text-xs font-medium text-ink break-words">{row.message}</p>
                    <p className="text-[10px] text-zinc-400 mt-0.5">
                      {when(row.created_at)} · {row.route ?? "?"} · {row.lang ?? "?"} ·{" "}
                      {row.app_version ?? "?"}
                    </p>
                  </button>
                  <ResolveButton
                    resolved={row.resolved}
                    onClick={() => toggleResolved("error_reports", row.id, !row.resolved)}
                  />
                </div>
                {expanded === row.id && (
                  <div className="space-y-2 pt-2 border-t border-black/5">
                    {row.stack && (
                      <pre className="text-[10px] leading-relaxed text-zinc-600 overflow-x-auto whitespace-pre-wrap break-words bg-parchment p-2 rounded">
                        {row.stack}
                      </pre>
                    )}
                    <pre className="text-[10px] leading-relaxed text-zinc-600 overflow-x-auto bg-parchment p-2 rounded">
                      {JSON.stringify(row.snapshot, null, 2)}
                    </pre>
                    <p className="text-[10px] text-zinc-400 break-words">{row.user_agent}</p>
                  </div>
                )}
              </div>
            ))
          ))}

        {tab === "feedback" &&
          (feedback.length === 0 ? (
            <Empty label={t("admin.noFeedback")} />
          ) : (
            feedback.map((row) => (
              <div key={row.id} className="card-surface p-3">
                <div className="flex items-start gap-2">
                  <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-gold/15 text-gold shrink-0">
                    {row.category}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-ink whitespace-pre-wrap break-words">{row.message}</p>
                    <p className="text-[10px] text-zinc-400 mt-1">
                      {when(row.created_at)} · {row.lang ?? "?"} · {row.app_version ?? "?"}
                      {row.contact ? ` · ${row.contact}` : ""}
                    </p>
                  </div>
                  <ResolveButton
                    resolved={row.resolved}
                    onClick={() => toggleResolved("feedback", row.id, !row.resolved)}
                  />
                </div>
              </div>
            ))
          ))}
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background geometric-pattern pb-16">
      <header className="pt-10 pb-5 px-5 max-w-2xl mx-auto flex items-center gap-3">
        <Link to="/" aria-label={t("nav.today")} className="text-zinc-400 hover:text-ink">
          <ArrowLeft className="size-4 rtl:rotate-180" />
        </Link>
        <h1 className="text-lg font-serif font-medium text-ink">{t("admin.title")}</h1>
      </header>
      <main className="max-w-2xl mx-auto px-5">{children}</main>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`h-9 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
        active ? "bg-ink text-sand" : "bg-surface border border-surface text-zinc-600"
      }`}
    >
      {children}
    </button>
  );
}

function ResolveButton({ resolved, onClick }: { resolved: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`size-7 rounded-full flex items-center justify-center shrink-0 ${
        resolved ? "bg-gold/20 text-gold" : "border border-surface text-zinc-300 hover:text-gold"
      }`}
    >
      <Check className="size-3.5" />
    </button>
  );
}

function Empty({ label }: { label: string }) {
  return <p className="text-center text-xs text-zinc-400 py-12">{label}</p>;
}
