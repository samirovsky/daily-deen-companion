import { useState } from "react";
import { Link } from "@tanstack/react-router";
import type { DailyLog, Profile } from "@/lib/storage";
import { tasksForDate } from "@/lib/tasks";
import { useI18n } from "@/lib/i18n";
import { GuidancePanel } from "@/components/GuidancePanel";
import { Check, ChevronDown } from "lucide-react";

interface Props {
  log: DailyLog;
  date: Date;
  profile: Profile;
  onChange: (log: DailyLog) => void;
}

export function TasksList({ log, date, profile, onChange }: Props) {
  const { t, lang } = useI18n();
  const tasks = tasksForDate(date, lang, profile);
  const [openGuide, setOpenGuide] = useState<string | null>(null);

  const toggle = (id: string) => {
    onChange({ ...log, tasks: { ...log.tasks, [id]: !log.tasks[id] } });
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink tracking-tight">{t("tasks.title")}</h2>
        <span className="text-xs text-zinc-500">
          {Object.values(log.tasks).filter(Boolean).length}/{tasks.length}
        </span>
      </div>
      <div className="space-y-2">
        {tasks.map((task) => {
          const done = !!log.tasks[task.id];
          const counter = log.counters[task.id] ?? 0;
          const isCounter = task.category === "counter";
          // In Arabic mode the label is already Arabic — skip a duplicate line.
          const showArabic = task.arabic && task.arabic !== task.label;
          const guideOpen = openGuide === task.id;
          return (
            <div key={task.id} className={`card-surface transition-opacity ${done && !guideOpen ? "opacity-60" : ""}`}>
              <div className="flex items-center gap-3 p-3 pr-4">
                <button
                  onClick={() => toggle(task.id)}
                  className={`size-6 rounded-md flex items-center justify-center transition-colors shrink-0 ${
                    done
                      ? "bg-ink border-ink text-sand"
                      : "border border-zinc-300 hover:border-ink"
                  }`}
                >
                  {done && <Check className="size-3.5" strokeWidth={3} />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{task.label}</p>
                  {showArabic && (
                    <p className="text-xs text-zinc-500 font-arabic rtl truncate">{task.arabic}</p>
                  )}
                </div>
                {isCounter && (
                  <Link
                    to="/tasbeeh"
                    search={{ preset: task.id }}
                    className="text-[10px] font-mono px-2 py-1 rounded-md bg-gold/10 text-gold border border-gold/20 hover:bg-gold/20 shrink-0"
                  >
                    {counter}/{task.target}
                  </Link>
                )}
                {task.guidanceKey && (
                  <button
                    onClick={() => setOpenGuide(guideOpen ? null : task.id)}
                    aria-expanded={guideOpen}
                    className={`shrink-0 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-1.5 rounded-md transition-colors ${
                      guideOpen ? "bg-gold/15 text-gold" : "text-zinc-400 hover:text-gold"
                    }`}
                  >
                    {t("guide.show")}
                    <ChevronDown
                      className={`size-3 transition-transform ${guideOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                )}
              </div>
              {guideOpen && task.guidanceKey && <GuidancePanel guidanceKey={task.guidanceKey} />}
            </div>
          );
        })}
      </div>
    </section>
  );
}
