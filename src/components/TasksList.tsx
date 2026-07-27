import { Link } from "@tanstack/react-router";
import type { DailyLog } from "@/lib/storage";
import { tasksForDate } from "@/lib/tasks";
import { useI18n } from "@/lib/i18n";
import { Check } from "lucide-react";

interface Props {
  log: DailyLog;
  date: Date;
  onChange: (log: DailyLog) => void;
}

export function TasksList({ log, date, onChange }: Props) {
  const { t, lang } = useI18n();
  const tasks = tasksForDate(date, lang);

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
          return (
            <div
              key={task.id}
              className={`card-surface flex items-center gap-3 p-3 pr-4 transition-opacity ${
                done ? "opacity-60" : ""
              }`}
            >
              <button
                onClick={() => toggle(task.id)}
                className={`size-6 rounded-md flex items-center justify-center transition-colors ${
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
                  className="text-[10px] font-mono px-2 py-1 rounded-md bg-gold/10 text-gold border border-gold/20 hover:bg-gold/20"
                >
                  {counter}/{task.target}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
