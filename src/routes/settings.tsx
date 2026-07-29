import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import {
  defaultProfile,
  loadProfile,
  saveProfile,
  type PracticePreset,
  type Profile,
  type SurahGoal,
} from "@/lib/storage";
import { CALC_METHODS } from "@/lib/prayer-times";
import { supabase } from "@/integrations/supabase/client";
import { requestNotificationPermission, scheduleAll, canNotify } from "@/lib/notifications";
import { LANGS, useI18n, type Lang } from "@/lib/i18n";
import { PRESETS, applyPreset } from "@/lib/presets";
import { ALL_TASK_IDS, CORE_TASK_IDS } from "@/lib/tasks";
import { RECITERS } from "@/lib/recitation";
import { FeedbackDialog } from "@/components/FeedbackDialog";
import { DONATION_URL, supportEnabled } from "@/lib/support";
import { DEFAULT_READER, READER_THEMES } from "@/components/QuranReader";
import { DEFAULT_APP_THEME, LIGHT_THEMES, applyAppearance } from "@/lib/themes";
import { TEMPLATE_KEYS } from "@/lib/tadabbur-templates";
import { SURAHS, surahByNumber, type QuranUnit } from "@/lib/quran-data";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MapPin, Bell, Globe, Heart, LogOut, LogIn, Check, BookOpen, ListChecks, Mic, MessageSquarePlus, NotebookPen, Palette, ShieldCheck, Sparkles, X } from "lucide-react";
import type { Session } from "@supabase/supabase-js";

const QURAN_UNITS: QuranUnit[] = ["juz", "ayat", "surah"];

// A fixed week starting on a known Sunday, for localized weekday names.
function weekdayName(day: number, locale: string): string {
  return new Date(2026, 0, 4 + day).toLocaleDateString(locale, { weekday: "long" });
}

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Sakina" },
      { name: "description", content: "Location, calculation method, notifications, and account." },
      { property: "og:title", content: "Settings — Sakina" },
      { property: "og:description", content: "Configure prayer method, location, and notifications." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { t, lang, locale, setLang } = useI18n();
  // SSR-identical initial state; stored settings are adopted after mount.
  const [profile, setProfile] = useState<Profile>(() => defaultProfile());

  useEffect(() => {
    setProfile(loadProfile());
  }, []);
  const [session, setSession] = useState<Session | null>(null);
  const [notifStatus, setNotifStatus] = useState<string>("");
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pendingPreset, setPendingPreset] = useState<PracticePreset | null>(null);
  const [goalSurah, setGoalSurah] = useState<number>(67);
  const [goalCadence, setGoalCadence] = useState<"daily" | "weekly">("daily");
  const [goalWeekday, setGoalWeekday] = useState<number>(5);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Admin status comes from the database (RLS-backed), not a client guess.
  useEffect(() => {
    if (!session) {
      setIsAdmin(false);
      return;
    }
    supabase.rpc("is_admin").then(({ data }) => setIsAdmin(data === true));
  }, [session]);

  const update = (partial: Partial<Profile>) => {
    const next = { ...profile, ...partial };
    setProfile(next);
    saveProfile(next);
    scheduleAll(next);
  };

  const reader = { ...DEFAULT_READER, ...(profile.readerSettings ?? {}) };
  const updateReader = (patch: Partial<typeof reader>) => {
    update({ readerSettings: { ...reader, ...patch } });
  };

  const changeLanguage = (l: Lang) => {
    update({ language: l });
    setLang(l);
  };

  const useMyLocation = () => {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      },
      () => alert(t("settings.locationError")),
    );
  };

  const enableNotifs = async () => {
    const ok = await requestNotificationPermission();
    if (ok) {
      update({ notificationsEnabled: true });
      setNotifStatus(t("settings.notifOk"));
    } else {
      setNotifStatus(t("settings.notifDenied"));
    }
  };

  const addSurahGoal = () => {
    const goals = profile.surahGoals ?? [];
    if (goals.some((g) => g.surah === goalSurah && g.cadence === goalCadence)) return;
    const goal: SurahGoal = {
      surah: goalSurah,
      cadence: goalCadence,
      ...(goalCadence === "weekly" ? { weekday: goalWeekday } : {}),
    };
    update({ surahGoals: [...goals, goal] });
  };

  const removeSurahGoal = (i: number) => {
    const goals = [...(profile.surahGoals ?? [])];
    goals.splice(i, 1);
    update({ surahGoals: goals });
  };

  const confirmPreset = () => {
    if (!pendingPreset) return;
    const next = applyPreset(profile, pendingPreset);
    setProfile(next);
    saveProfile(next);
    setPendingPreset(null);
  };

  const taskEnabled = (id: string): boolean =>
    profile.enabledTasks == null
      ? (CORE_TASK_IDS as readonly string[]).includes(id)
      : profile.enabledTasks.includes(id);

  const toggleTask = (id: string) => {
    // Materialize the default (null) into an explicit list, then toggle.
    const current = profile.enabledTasks ?? [...CORE_TASK_IDS];
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    update({ enabledTasks: next });
  };

  return (
    <div className="min-h-screen bg-background geometric-pattern pb-24">
      <header className="pt-10 pb-6 px-6 max-w-md mx-auto">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
          {t("settings.header")}
        </p>
        <h1 className="text-2xl font-serif font-medium text-ink mt-1">{t("settings.title")}</h1>
      </header>

      <main className="max-w-md mx-auto px-6 space-y-6">
        <Section title={t("settings.language")} icon={<Globe className="size-4" />}>
          <div className="grid grid-cols-3 gap-2">
            {LANGS.map((l) => (
              <button
                key={l.key}
                onClick={() => changeLanguage(l.key)}
                className={`h-10 rounded-lg text-sm font-medium ${
                  lang === l.key
                    ? "bg-ink text-sand"
                    : "bg-surface border border-surface text-zinc-600"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </Section>

        <Section title={t("settings.preset")} icon={<Sparkles className="size-4" />}>
          <div className="space-y-2">
            <p className="text-xs text-zinc-500">{t("preset.desc")}</p>
            {PRESETS.map((p) => {
              const current = profile.practicePreset === p.key;
              return (
                <div
                  key={p.key}
                  data-testid={`preset-${p.key}`}
                  className={`flex items-center gap-3 p-3 rounded-lg border ${
                    current ? "border-gold/40 bg-gold/5" : "border-surface bg-surface"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink">
                      {t(`preset.${p.key}`)}
                      {current && (
                        <span className="ml-2 text-[9px] uppercase tracking-wider text-gold font-bold align-middle">
                          {t("preset.current")}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-zinc-500">{t(`preset.${p.key}Desc`)}</p>
                  </div>
                  {!current && (
                    <button
                      onClick={() => setPendingPreset(p.key)}
                      className="shrink-0 h-8 px-3 rounded-lg bg-ink text-sand text-xs font-medium"
                    >
                      {t("preset.apply")}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </Section>

        <Section title={t("settings.tasks")} icon={<ListChecks className="size-4" />}>
          <div className="space-y-2">
            <p className="text-xs text-zinc-500">{t("settings.tasksDesc")}</p>
            {ALL_TASK_IDS.map((id) => (
              <label
                key={id}
                className="flex items-center gap-3 p-2.5 rounded-lg bg-surface border border-surface cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={taskEnabled(id)}
                  onChange={() => toggleTask(id)}
                  className="size-4 accent-[var(--sanctuary-ink)]"
                />
                <span className="text-sm text-ink">{t(`task.${id}`)}</span>
              </label>
            ))}
          </div>
        </Section>

        <Section title={t("settings.reciter")} icon={<Mic className="size-4" />}>
          <div className="space-y-2">
            {RECITERS.map((r) => {
              const active = (profile.reciter ?? "sudais") === r.key;
              return (
                <button
                  key={r.key}
                  onClick={() => update({ reciter: r.key })}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border text-start ${
                    active ? "border-gold/40 bg-gold/5" : "border-surface bg-surface"
                  }`}
                >
                  <span className="font-arabic text-ink flex-1">{r.arabic}</span>
                  {lang !== "ar" && <span className="text-xs text-zinc-500">{r.translit}</span>}
                  {active && <Check className="size-4 text-gold shrink-0" />}
                </button>
              );
            })}
          </div>
        </Section>

        <Section title={t("theme.section")} icon={<Palette className="size-4" />}>
          <div className="space-y-3">
            <p className="text-xs text-zinc-500">{t("theme.desc")}</p>
            <div className="grid grid-cols-3 gap-2">
              {(["day", "night", "auto"] as const).map((m) => {
                const active = (profile.appearance ?? "auto") === m;
                return (
                  <button
                    key={m}
                    onClick={() => {
                      update({ appearance: m });
                      applyAppearance(m, profile.appTheme); // live, no reload
                    }}
                    className={`h-10 rounded-lg text-sm font-medium ${
                      active ? "bg-ink text-sand" : "bg-surface border border-surface text-zinc-600"
                    }`}
                  >
                    {t(`mode.${m}`)}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {LIGHT_THEMES.map((th) => {
                const active = (profile.appTheme ?? DEFAULT_APP_THEME) === th.key;
                return (
                  <button
                    key={th.key}
                    onClick={() => {
                      update({ appTheme: th.key });
                      applyAppearance(profile.appearance, th.key); // live, no reload
                    }}
                    className={`p-3 rounded-lg border text-start ${
                      active ? "border-gold ring-1 ring-gold/40" : "border-surface"
                    }`}
                    style={{ background: th.sand, color: th.foreground }}
                  >
                    <span className="flex items-center gap-2">
                      <span className="size-3 rounded-full" style={{ background: th.gold }} />
                      <span className="size-3 rounded-full" style={{ background: th.ink }} />
                      <span className="text-sm font-medium flex-1">{t(`theme.${th.key}`)}</span>
                      {active && <Check className="size-3.5" style={{ color: th.gold }} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Section>

        <Section title={t("tadabbur.templates")} icon={<NotebookPen className="size-4" />}>
          <div className="space-y-2">
            <p className="text-xs text-zinc-500">{t("tadabbur.templatesDesc")}</p>
            {TEMPLATE_KEYS.map((k) => {
              const active = (profile.tadabburTemplate ?? "blank") === k;
              return (
                <button
                  key={k}
                  onClick={() => update({ tadabburTemplate: k })}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border text-start ${
                    active ? "border-gold/40 bg-gold/5" : "border-surface bg-surface"
                  }`}
                >
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-medium text-ink">{t(`template.${k}`)}</span>
                    <span className="block text-[11px] text-zinc-500">{t(`template.${k}Desc`)}</span>
                  </span>
                  {active && <Check className="size-4 text-gold shrink-0" />}
                </button>
              );
            })}
          </div>
        </Section>

        <Section title={t("reader.settings")} icon={<BookOpen className="size-4" />}>
          <div className="space-y-4">
            <Field label={t("reader.theme")}>
              <div className="grid grid-cols-2 gap-2">
                {(["auto", ...Object.keys(READER_THEMES)] as ("auto" | keyof typeof READER_THEMES)[]).map((k) => (
                  <button
                    key={k}
                    onClick={() => updateReader({ theme: k })}
                    className={`h-12 rounded-lg text-xs font-medium border ${
                      reader.theme === k ? "border-gold ring-1 ring-gold/40" : "border-surface"
                    }`}
                    style={
                      k === "auto"
                        ? undefined
                        : { background: READER_THEMES[k].bg, color: READER_THEMES[k].text }
                    }
                  >
                    {k === "auto" ? t("mode.followApp") : t(`theme.${k}`)}
                  </button>
                ))}
              </div>
            </Field>
            <Field label={t("reader.fontSize")}>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={20}
                  max={40}
                  value={reader.fontSize}
                  onChange={(e) => updateReader({ fontSize: Number(e.target.value) })}
                  className="flex-1 accent-[--sanctuary-gold]"
                />
                <span className="font-arabic text-ink w-10 text-center" style={{ fontSize: Math.min(28, reader.fontSize) }}>
                  ن
                </span>
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label={t("reader.stripLines")}>
                <select
                  value={reader.stripLines}
                  onChange={(e) => updateReader({ stripLines: Number(e.target.value) })}
                  className="w-full h-10 rounded-lg border border-surface bg-surface px-3 text-sm"
                >
                  {[2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </Field>
              <Field label={t("reader.scrollStep")}>
                <select
                  value={reader.scrollStep}
                  onChange={(e) => updateReader({ scrollStep: Number(e.target.value) })}
                  className="w-full h-10 rounded-lg border border-surface bg-surface px-3 text-sm"
                >
                  {[1, 2, 3].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </Field>
            </div>
          </div>
        </Section>

        <Section title={t("settings.location")} icon={<MapPin className="size-4" />}>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <NumInput
                label={t("settings.latitude")}
                value={profile.latitude}
                onChange={(v) => update({ latitude: v })}
              />
              <NumInput
                label={t("settings.longitude")}
                value={profile.longitude}
                onChange={(v) => update({ longitude: v })}
              />
            </div>
            <button
              onClick={useMyLocation}
              className="w-full h-10 rounded-lg bg-ink text-sand text-sm font-medium"
            >
              {t("settings.useMyLocation")}
            </button>
          </div>
        </Section>

        <Section title={t("settings.calculation")}>
          <div className="space-y-3">
            <Field label={t("settings.method")}>
              <select
                value={profile.calcMethod}
                onChange={(e) => update({ calcMethod: e.target.value })}
                className="w-full h-10 rounded-lg border border-surface bg-surface px-3 text-sm"
              >
                {CALC_METHODS.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t("settings.madhab")}>
              <div className="grid grid-cols-2 gap-2">
                {(["shafi", "hanafi"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => update({ madhab: m })}
                    className={`h-10 rounded-lg text-sm font-medium ${
                      profile.madhab === m
                        ? "bg-ink text-sand"
                        : "bg-surface border border-surface text-zinc-600"
                    }`}
                  >
                    {t(`madhab.${m}`)}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        </Section>

        <Section title={t("settings.quranGoal")} icon={<BookOpen className="size-4" />}>
          <div className="space-y-4">
            <Field label={t("settings.quranUnit")}>
              <div className="grid grid-cols-3 gap-2">
                {QURAN_UNITS.map((u) => (
                  <button
                    key={u}
                    onClick={() => update({ quranUnit: u })}
                    className={`h-10 rounded-lg text-sm font-medium ${
                      (profile.quranUnit ?? "juz") === u
                        ? "bg-ink text-sand"
                        : "bg-surface border border-surface text-zinc-600"
                    }`}
                  >
                    {t(`unit.${u}`)}
                  </button>
                ))}
              </div>
            </Field>
            <Field label={t("settings.completeIn")}>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={profile.quranGoalDays}
                  onChange={(e) => update({ quranGoalDays: Math.max(1, Number(e.target.value) || 60) })}
                  className="w-24 h-10 rounded-lg border border-surface bg-surface px-3 text-sm"
                />
                <span className="text-sm text-zinc-500">{t("settings.days")}</span>
              </div>
            </Field>

            <Field label={t("settings.surahGoals")}>
              <div className="space-y-2">
                {(profile.surahGoals ?? []).map((g, i) => {
                  const info = surahByNumber(g.surah);
                  if (!info) return null;
                  return (
                    <div
                      key={`${g.surah}-${g.cadence}-${i}`}
                      className="flex items-center gap-2 p-2.5 rounded-lg bg-surface border border-surface"
                    >
                      <span className="font-arabic text-ink">{info.arabic}</span>
                      {lang !== "ar" && (
                        <span className="text-xs text-zinc-500">{info.translit}</span>
                      )}
                      <span className="flex-1 text-right rtl:text-left text-[11px] text-zinc-500">
                        {g.cadence === "daily"
                          ? t("settings.everyDay")
                          : t("settings.everyWeekOn", { day: weekdayName(g.weekday ?? 5, locale) })}
                      </span>
                      <button
                        onClick={() => removeSurahGoal(i)}
                        aria-label={t("settings.removeGoal")}
                        className="size-6 rounded-full text-zinc-400 hover:text-destructive flex items-center justify-center"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  );
                })}

                <div className="p-3 rounded-lg bg-parchment space-y-2">
                  <select
                    value={goalSurah}
                    onChange={(e) => setGoalSurah(Number(e.target.value))}
                    className="w-full h-10 rounded-lg border border-surface bg-surface px-3 text-sm"
                  >
                    {SURAHS.map((s) => (
                      <option key={s.n} value={s.n}>
                        {s.n}. {lang === "ar" ? s.arabic : `${s.translit} — ${s.arabic}`}
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={goalCadence}
                      onChange={(e) => setGoalCadence(e.target.value as "daily" | "weekly")}
                      className="h-10 rounded-lg border border-surface bg-surface px-3 text-sm"
                    >
                      <option value="daily">{t("settings.everyDay")}</option>
                      <option value="weekly">{t("settings.weekly")}</option>
                    </select>
                    {goalCadence === "weekly" ? (
                      <select
                        value={goalWeekday}
                        onChange={(e) => setGoalWeekday(Number(e.target.value))}
                        className="h-10 rounded-lg border border-surface bg-surface px-3 text-sm"
                      >
                        {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                          <option key={d} value={d}>
                            {weekdayName(d, locale)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span />
                    )}
                  </div>
                  <button
                    onClick={addSurahGoal}
                    className="w-full h-9 rounded-lg bg-ink text-sand text-sm font-medium"
                  >
                    {t("settings.addGoal")}
                  </button>
                </div>
              </div>
            </Field>
          </div>
        </Section>

        <Section title={t("settings.notifications")} icon={<Bell className="size-4" />}>
          <div className="space-y-3">
            <p className="text-xs text-zinc-500">{t("settings.notifDesc")}</p>
            {canNotify() && profile.notificationsEnabled ? (
              <div className="flex items-center gap-2 text-sm text-gold">
                <Check className="size-4" /> {t("settings.enabled")}
              </div>
            ) : (
              <button
                onClick={enableNotifs}
                className="w-full h-10 rounded-lg bg-ink text-sand text-sm font-medium"
              >
                {t("settings.enableNotifs")}
              </button>
            )}
            {notifStatus && <p className="text-xs text-zinc-500">{notifStatus}</p>}
          </div>
        </Section>

        <Section title={t("feedback.section")} icon={<MessageSquarePlus className="size-4" />}>
          <div className="space-y-3">
            <p className="text-xs text-zinc-500">{t("feedback.sectionDesc")}</p>
            <button
              onClick={() => setFeedbackOpen(true)}
              className="w-full h-10 rounded-lg bg-ink text-sand text-sm font-medium"
            >
              {t("feedback.cta")}
            </button>
            {isAdmin && (
              <Link
                to="/admin"
                className="w-full h-10 rounded-lg border border-gold/30 bg-gold/10 text-gold text-sm font-medium flex items-center justify-center gap-2"
              >
                <ShieldCheck className="size-4" />
                {t("admin.open")}
              </Link>
            )}
          </div>
        </Section>

        {supportEnabled() && (
          <Section title={t("support.section")} icon={<Heart className="size-4" />}>
            <div className="space-y-3">
              <p className="text-xs text-zinc-500">{t("support.desc")}</p>
              <a
                href={DONATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 rounded-lg bg-gold/15 border border-gold/30 text-gold text-sm font-medium flex items-center justify-center gap-2"
              >
                <Heart className="size-4" />
                {t("support.cta")}
              </a>
            </div>
          </Section>
        )}

        <Section title={t("settings.account")}>
          {session ? (
            <div className="space-y-3">
              <p className="text-sm text-ink">
                {t("settings.signedInAs")}{" "}
                <span className="font-medium">{session.user.email}</span>
              </p>
              <p className="text-xs text-zinc-500">{t("settings.syncDesc")}</p>
              <button
                onClick={() => supabase.auth.signOut()}
                className="w-full h-10 rounded-lg border border-surface text-sm font-medium text-ink flex items-center justify-center gap-2"
              >
                <LogOut className="size-4" /> {t("settings.signOut")}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-zinc-500">{t("settings.signInDesc")}</p>
              <Link
                to="/auth"
                className="w-full h-10 rounded-lg bg-ink text-sand text-sm font-medium flex items-center justify-center gap-2"
              >
                <LogIn className="size-4" /> {t("settings.signInRegister")}
              </Link>
            </div>
          )}
        </Section>
      </main>

      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />

      <AlertDialog open={pendingPreset != null} onOpenChange={(o) => !o && setPendingPreset(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingPreset ? t("preset.confirmTitle", { name: t(`preset.${pendingPreset}`) }) : ""}
            </AlertDialogTitle>
            <AlertDialogDescription>{t("preset.confirmBody")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("preset.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmPreset}>{t("preset.apply")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BottomNav />
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="card-surface p-5 space-y-4">
      <div className="flex items-center gap-2">
        {icon && <span className="text-gold">{icon}</span>}
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
        {label}
      </span>
      {children}
    </label>
  );
}

function NumInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | undefined;
  onChange: (v: number | undefined) => void;
}) {
  return (
    <Field label={label}>
      <input
        type="number"
        step="0.0001"
        value={value ?? ""}
        onChange={(e) => {
          const v = e.target.value;
          onChange(v === "" ? undefined : Number(v));
        }}
        className="w-full h-10 rounded-lg border border-surface bg-surface px-3 text-sm tabular-nums"
      />
    </Field>
  );
}
