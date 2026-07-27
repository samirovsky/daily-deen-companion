import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { loadProfile, saveProfile, type Profile } from "@/lib/storage";
import { CALC_METHODS } from "@/lib/prayer-times";
import { supabase } from "@/integrations/supabase/client";
import { requestNotificationPermission, scheduleAll, canNotify } from "@/lib/notifications";
import { MapPin, Bell, LogOut, LogIn, Check } from "lucide-react";
import type { Session } from "@supabase/supabase-js";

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
  const [profile, setProfile] = useState<Profile>(() => loadProfile());
  const [session, setSession] = useState<Session | null>(null);
  const [notifStatus, setNotifStatus] = useState<string>("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const update = (partial: Partial<Profile>) => {
    const next = { ...profile, ...partial };
    setProfile(next);
    saveProfile(next);
    scheduleAll(next);
  };

  const useMyLocation = () => {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      },
      () => alert("Could not access location. Please enter manually."),
    );
  };

  const enableNotifs = async () => {
    const ok = await requestNotificationPermission();
    if (ok) {
      update({ notificationsEnabled: true });
      setNotifStatus("Notifications enabled — prayer reminders and daily adhkar are scheduled.");
    } else {
      setNotifStatus("Notifications denied. Enable them in your browser settings.");
    }
  };

  return (
    <div className="min-h-screen bg-background geometric-pattern pb-24">
      <header className="pt-10 pb-6 px-6 max-w-md mx-auto">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">Settings</p>
        <h1 className="text-2xl font-serif font-medium text-ink mt-1">Tune your practice</h1>
      </header>

      <main className="max-w-md mx-auto px-6 space-y-6">
        <Section title="Location" icon={<MapPin className="size-4" />}>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <NumInput
                label="Latitude"
                value={profile.latitude}
                onChange={(v) => update({ latitude: v })}
              />
              <NumInput
                label="Longitude"
                value={profile.longitude}
                onChange={(v) => update({ longitude: v })}
              />
            </div>
            <button
              onClick={useMyLocation}
              className="w-full h-10 rounded-lg bg-ink text-sand text-sm font-medium"
            >
              Use my location
            </button>
          </div>
        </Section>

        <Section title="Calculation">
          <div className="space-y-3">
            <Field label="Method">
              <select
                value={profile.calcMethod}
                onChange={(e) => update({ calcMethod: e.target.value })}
                className="w-full h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm"
              >
                {CALC_METHODS.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Madhab (Asr time)">
              <div className="grid grid-cols-2 gap-2">
                {(["shafi", "hanafi"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => update({ madhab: m })}
                    className={`h-10 rounded-lg text-sm font-medium capitalize ${
                      profile.madhab === m
                        ? "bg-ink text-sand"
                        : "bg-white border border-zinc-200 text-zinc-600"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        </Section>

        <Section title="Quran Goal">
          <Field label="Complete Quran in">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={profile.quranGoalDays}
                onChange={(e) => update({ quranGoalDays: Math.max(1, Number(e.target.value) || 60) })}
                className="w-24 h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm"
              />
              <span className="text-sm text-zinc-500">days</span>
            </div>
          </Field>
        </Section>

        <Section title="Notifications" icon={<Bell className="size-4" />}>
          <div className="space-y-3">
            <p className="text-xs text-zinc-500">
              Get in-browser reminders for the five daily prayers and your morning, evening, and
              sleep adhkar. Keep this tab open for reminders to fire.
            </p>
            {canNotify() && profile.notificationsEnabled ? (
              <div className="flex items-center gap-2 text-sm text-gold">
                <Check className="size-4" /> Enabled
              </div>
            ) : (
              <button
                onClick={enableNotifs}
                className="w-full h-10 rounded-lg bg-ink text-sand text-sm font-medium"
              >
                Enable notifications
              </button>
            )}
            {notifStatus && <p className="text-xs text-zinc-500">{notifStatus}</p>}
          </div>
        </Section>

        <Section title="Account">
          {session ? (
            <div className="space-y-3">
              <p className="text-sm text-ink">
                Signed in as <span className="font-medium">{session.user.email}</span>
              </p>
              <p className="text-xs text-zinc-500">
                Your daily logs sync across devices automatically.
              </p>
              <button
                onClick={() => supabase.auth.signOut()}
                className="w-full h-10 rounded-lg border border-zinc-200 text-sm font-medium text-ink flex items-center justify-center gap-2"
              >
                <LogOut className="size-4" /> Sign out
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-zinc-500">
                Sign in to sync your journey across devices.
              </p>
              <Link
                to="/auth"
                className="w-full h-10 rounded-lg bg-ink text-sand text-sm font-medium flex items-center justify-center gap-2"
              >
                <LogIn className="size-4" /> Sign in / Register
              </Link>
            </div>
          )}
        </Section>
      </main>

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
        className="w-full h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm tabular-nums"
      />
    </Field>
  );
}
