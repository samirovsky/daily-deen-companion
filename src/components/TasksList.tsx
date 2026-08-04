import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { DailyLog, LogUpdate, Profile } from "@/lib/storage";
import { tasksForDate } from "@/lib/tasks";
import { useI18n } from "@/lib/i18n";
import { GuidancePanel } from "@/components/GuidancePanel";
import { TadabburPanel } from "@/components/TadabburPanel";
import { Check, ChevronDown, Maximize2, Minus, PenLine, Plus } from "lucide-react";

interface Props {
  log: DailyLog;
  date: Date;
  profile: Profile;
  onChange: (next: LogUpdate) => void;
}

export function TasksList({ log, date, profile, onChange }: Props) {
  const { t, lang } = useI18n();
  const tasks = tasksForDate(date, lang, profile);
  const [openGuide, setOpenGuide] = useState<string | null>(null);
  const [notesOpen, setNotesOpen] = useState<string | null>(null);
  const [fullPanelOpen, setFullPanelOpen] = useState(false);
  // Two independent notepads: tadabbur (Quran journal → log.reflection)
  // and "Reflect on today" (→ log.dayNote). They must never share a field.
  const [tadabburNote, setTadabburNote] = useState(log.reflection ?? "");
  const [dayNote, setDayNote] = useState(log.dayNote ?? "");

  useEffect(() => {
    setTadabburNote(log.reflection ?? "");
    setDayNote(log.dayNote ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [log.date]);

  const toggle = (id: string) => {
    onChange((prev) => ({ ...prev, tasks: { ...prev.tasks, [id]: !prev.tasks[id] } }));
  };

  // Nafilah rak'at: always an even count, stepping by 2. The task
  // auto-completes once at least one pair (2 rak'at) is recorded.
  const stepNafilah = (delta: number) => {
    onChange((prev) => {
      const next = Math.max(0, (prev.nafilahRakat ?? 0) + delta);
      return { ...prev, nafilahRakat: next, tasks: { ...prev.tasks, nafilah: next >= 2 } };
    });
  };

  const saveTadabburNote = (value: string) => {
    onChange((prev) => ({
      ...prev,
      reflection: value,
      tasks: { ...prev.tasks, tadabbur: value.trim().length > 0 },
    }));
  };

  const saveDayNote = (value: string) => {
    onChange((prev) => ({
      ...prev,
      dayNote: value,
      tasks: { ...prev.tasks, reflection: value.trim().length > 0 },
    }));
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
                  role="checkbox"
                  aria-checked={done}
                  aria-label={task.label}
                  className={`size-6 rounded-md flex items-center justify-center transition-colors shrink-0 relative before:absolute before:-inset-2.5 before:content-[''] ${
                    done
                      ? "bg-ink border-ink text-sand"
                      : "border border-surface hover:border-ink"
                  }`}
                >
                  {done && <Check className="size-3.5" strokeWidth={3} />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{task.label}</p>
                  {showArabic && (
                    <p className="text-xs text-zinc-500 font-arabic rtl truncate" lang="ar" dir="rtl">{task.arabic}</p>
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
                {task.id === "nafilah" && (
                  <span className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => stepNafilah(-2)}
                      aria-label="−2"
                      className="size-6 rounded-full border border-surface text-zinc-500 hover:text-ink flex items-center justify-center relative before:absolute before:-inset-2.5 before:content-['']"
                    >
                      <Minus className="size-3" />
                    </button>
                    <span className="text-[11px] font-medium text-ink tabular-nums min-w-14 text-center">
                      {t("nafilah.rakat", { n: log.nafilahRakat ?? 0 })}
                    </span>
                    <button
                      onClick={() => stepNafilah(2)}
                      aria-label="+2"
                      className="size-6 rounded-full bg-ink text-sand flex items-center justify-center relative before:absolute before:-inset-2.5 before:content-['']"
                    >
                      <Plus className="size-3" />
                    </button>
                  </span>
                )}
                {task.id === "tadabbur" && (
                  <button
                    onClick={() => setFullPanelOpen(true)}
                    aria-label={t("tadabbur.expand")}
                    title={t("tadabbur.expand")}
                    className="shrink-0 size-8 rounded-md text-zinc-400 hover:text-gold flex items-center justify-center"
                  >
                    <Maximize2 className="size-3.5" />
                  </button>
                )}
                {(task.id === "tadabbur" || task.id === "reflection") && (
                  <button
                    onClick={() => setNotesOpen(notesOpen === task.id ? null : task.id)}
                    aria-expanded={notesOpen === task.id}
                    className={`shrink-0 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-1.5 rounded-md transition-colors ${
                      notesOpen === task.id ? "bg-gold/15 text-gold" : "text-zinc-400 hover:text-gold"
                    }`}
                  >
                    <PenLine className="size-3" />
                    {t("tadabbur.notes")}
                  </button>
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
              {task.id === "tadabbur" && notesOpen === "tadabbur" && (
                <div className="border-t border-black/5 px-4 py-3">
                  <textarea
                    value={tadabburNote}
                    onChange={(e) => setTadabburNote(e.target.value)}
                    onBlur={() => saveTadabburNote(tadabburNote)}
                    placeholder={t("tadabbur.placeholder")}
                    rows={4}
                    className="w-full text-sm rounded-lg border border-surface bg-surface p-3 outline-none focus:border-gold resize-y"
                  />
                </div>
              )}
              {task.id === "reflection" && notesOpen === "reflection" && (
                <div className="border-t border-black/5 px-4 py-3">
                  <textarea
                    value={dayNote}
                    onChange={(e) => setDayNote(e.target.value)}
                    onBlur={() => saveDayNote(dayNote)}
                    placeholder={t("reflect.placeholder")}
                    rows={4}
                    className="w-full text-sm rounded-lg border border-surface bg-surface p-3 outline-none focus:border-gold resize-y"
                  />
                </div>
              )}
              {guideOpen && task.guidanceKey && <GuidancePanel guidanceKey={task.guidanceKey} />}
            </div>
          );
        })}
      </div>

      <TadabburPanel
        open={fullPanelOpen}
        initialValue={tadabburNote}
        onSave={(value) => {
          setTadabburNote(value);
          saveTadabburNote(value);
        }}
        onClose={() => setFullPanelOpen(false)}
      />
    </section>
  );
}
