import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { absUrl, siteUrl } from "../lib/site";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { I18nProvider } from "../lib/i18n";
import { REMOTE_SYNC_EVENT, initSync } from "../lib/sync";
import { initReporting, report } from "../lib/reporting";
import { applyAppearance } from "../lib/themes";
import { loadProfile } from "../lib/storage";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
    report("boundary", error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Daily Ihsan — Daily Islamic Companion" },
      {
        name: "description",
        content:
          "A serene year-round Islamic companion for prayers, Quran, adhkar, and habit tracking. Hijri and Gregorian, with a Ramadan mode.",
      },
      { name: "theme-color", content: "#fdfaf6" },
      { property: "og:title", content: "Daily Ihsan — Daily Islamic Companion" },
      {
        property: "og:description",
        content:
          "Track prayers, Quran, adhkar, and daily disciplines with a calm, dignified interface designed for consistency.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Daily Ihsan" },
      { property: "og:url", content: siteUrl() },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Inter:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

// Truthful facts only: name, purpose, languages, and that it is free.
// No ratings, reviews, or usage figures — we don't fabricate those.
const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Daily Ihsan",
  url: siteUrl(),
  description:
    "A daily Islamic companion for prayers, Quran reading, adhkar, and habit tracking.",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "Web",
  inLanguage: ["en", "fr", "ar"],
  isAccessibleForFree: true,
});

function RootShell({ children }: { children: ReactNode }) {
  // Canonical + JSON-LD are rendered here, in the document shell, because
  // route-level head() links/scripts only materialize after hydration —
  // crawlers must see these in the raw server HTML. Private pages get no
  // canonical (they are noindex and robots-disallowed).
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isPrivate = pathname.startsWith("/admin") || pathname.startsWith("/auth");
  return (
    <html lang="en">
      <head>
        <HeadContent />
        {!isPrivate && <link rel="canonical" href={absUrl(pathname)} />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    initReporting();
    initSync();
    // After mount only: writing CSS variables during render would diverge
    // from the server-rendered markup.
    const applyFromProfile = () => {
      const p = loadProfile();
      applyAppearance(p.appearance, p.appTheme);
    };
    applyFromProfile();
    // Auto mode follows the device: re-apply when the system scheme flips
    // (sunset, or the user toggling dark mode), and after a cloud restore.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener?.("change", applyFromProfile);
    window.addEventListener(REMOTE_SYNC_EVENT, applyFromProfile);
    // Marks the app as interactive: React has hydrated and event handlers are
    // attached. Acceptance tests wait for this before interacting, and it is a
    // useful signal when debugging "my tap did nothing" reports.
    document.documentElement.dataset.hydrated = "true";
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
      </I18nProvider>
    </QueryClientProvider>
  );
}
