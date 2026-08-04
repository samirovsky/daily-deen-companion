import { createFileRoute, Link } from "@tanstack/react-router";
import { Moon } from "lucide-react";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Daily Ihsan" },
      {
        name: "description",
        content: "Daily Ihsan stores your worship data on your device. No ads, no tracking, no sale of data.",
      },
    ],
  }),
  component: PrivacyPage,
});

// The App Store and Play Store require a public privacy policy URL. This page
// states only what the app actually does — keep it in sync with reality.
function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background geometric-pattern">
      <main id="main" className="max-w-2xl mx-auto px-6 py-14 space-y-8">
        <header className="space-y-2">
          <Link to="/" className="flex items-center gap-2">
            <Moon className="size-5 text-gold" />
            <span className="font-serif text-xl text-ink">Daily Ihsan</span>
          </Link>
          <h1 className="text-2xl font-serif font-medium text-ink">Privacy Policy</h1>
          <p className="text-xs text-zinc-500">Last updated: August 1, 2026</p>
        </header>

        <Section title="The short version">
          Daily Ihsan is a private worship companion. Your prayers, Quran
          progress, adhkar, notes, and settings are stored on your device. The
          app shows no ads, uses no analytics trackers, and never sells data.
        </Section>

        <Section title="What stays on your device">
          Everything you track — prayer logs, Quran progress, dhikr counters,
          tadabbur notes, streaks, goals, appearance and language settings, and
          the optional prayer-time location you set. If you grant location
          access, the coordinates are used only to compute prayer times and are
          saved on your device.
        </Section>

        <Section title="What leaves your device, and when">
          Three things, each limited to its purpose and stored with our backend
          provider (Supabase):
          <ul className="list-disc ps-5 mt-2 space-y-1.5">
            <li>
              <strong>Feedback you choose to send</strong> — the message you
              write, an optional contact address if you include one, and basic
              context (app version, language, current screen).
            </li>
            <li>
              <strong>Automatic crash and error reports</strong> — the error
              message, the screen it happened on, app version, language, and
              browser/device type. These contain no names, emails, or
              identifiers, and are used only to fix bugs.
            </li>
            <li>
              <strong>Optional account sync</strong> — only if you sign in, your
              tracking data is backed up to your account so it can be restored
              on another device. Signing in is never required to use the app.
            </li>
          </ul>
        </Section>

        <Section title="What we never do">
          No advertising, no third-party analytics or tracking SDKs, no selling
          or sharing of personal data, no profiling. Quran recitation audio
          streams from public recitation servers when you press play; those
          requests carry no personal information beyond a standard web request.
        </Section>

        <Section title="Your choices">
          You can use the entire app without an account. You can delete the
          app's data at any time by clearing the app's storage or deleting the
          app. If you signed in and want your synced data deleted, email us and
          we will remove it.
        </Section>

        <Section title="Children">
          The app provides worship tracking suitable for all ages and collects
          no personal information from anyone, including children.
        </Section>

        <Section title="Contact">
          Questions or deletion requests: <strong>tbib.samir@gmail.com</strong>
        </Section>

        <Link to="/" className="inline-block text-xs text-gold">
          ← Back to the app
        </Link>
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-bold uppercase tracking-wider text-gold">{title}</h2>
      <div className="text-sm leading-relaxed text-ink">{children}</div>
    </section>
  );
}
