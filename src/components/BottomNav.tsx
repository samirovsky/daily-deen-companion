import { Link, useRouterState } from "@tanstack/react-router";
import { Home, BarChart3, Circle, Settings } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const items = [
  { to: "/", icon: Home, key: "nav.today" },
  { to: "/tasbeeh", icon: Circle, key: "nav.tasbeeh" },
  { to: "/analytics", icon: BarChart3, key: "nav.stats" },
  { to: "/settings", icon: Settings, key: "nav.settings" },
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { t } = useI18n();
  return (
    <nav className="fixed bottom-0 inset-x-0 h-[calc(4rem+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)] bg-background/90 backdrop-blur-xl border-t border-black/5 z-50">
      <div className="max-w-md mx-auto h-full flex items-center justify-around px-8">
        {items.map(({ to, icon: Icon, key }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-center gap-1 text-[10px] font-medium uppercase tracking-wider"
            >
              <div
                className={`size-9 rounded-full flex items-center justify-center transition-colors ${
                  active
                    ? "bg-ink text-sand"
                    : "text-zinc-600 hover:text-ink"
                }`}
              >
                <Icon className="size-4" strokeWidth={2} />
              </div>
              <span className={active ? "text-ink" : "text-zinc-600"}>{t(key)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
