import { Link, useRouterState } from "@tanstack/react-router";
import { Home, BarChart3, Circle, Settings } from "lucide-react";

const items = [
  { to: "/", icon: Home, label: "Today" },
  { to: "/tasbeeh", icon: Circle, label: "Tasbeeh" },
  { to: "/analytics", icon: BarChart3, label: "Stats" },
  { to: "/settings", icon: Settings, label: "Settings" },
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="fixed bottom-0 inset-x-0 h-16 bg-background/90 backdrop-blur-xl border-t border-black/5 z-50">
      <div className="max-w-md mx-auto h-full flex items-center justify-around px-8">
        {items.map(({ to, icon: Icon, label }) => {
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
                    : "text-zinc-400 hover:text-ink"
                }`}
              >
                <Icon className="size-4" strokeWidth={2} />
              </div>
              <span className={active ? "text-ink" : "text-zinc-400"}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
