"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { WEEKDAY_LABELS, groupHoursByWeekday } from "@/lib/business-hours";
import type { BusinessHours } from "@/lib/supabase/types";

type Range = { open_hour: number; close_hour: number };

export function HoursEditor({
  initialHours,
}: {
  initialHours: BusinessHours[];
}) {
  const [hoursByDay, setHoursByDay] = useState<Range[][]>(() =>
    groupHoursByWeekday(initialHours).map((ranges) =>
      ranges.map((r) => ({ open_hour: r.open_hour, close_hour: r.close_hour }))
    )
  );

  function addRange(weekday: number) {
    setHoursByDay((prev) =>
      prev.map((ranges, i) =>
        i === weekday ? [...ranges, { open_hour: 9, close_hour: 18 }] : ranges
      )
    );
  }

  function removeRange(weekday: number, index: number) {
    setHoursByDay((prev) =>
      prev.map((ranges, i) =>
        i === weekday ? ranges.filter((_, j) => j !== index) : ranges
      )
    );
  }

  function updateRange(
    weekday: number,
    index: number,
    field: "open_hour" | "close_hour",
    value: number
  ) {
    setHoursByDay((prev) =>
      prev.map((ranges, i) =>
        i === weekday
          ? ranges.map((r, j) => (j === index ? { ...r, [field]: value } : r))
          : ranges
      )
    );
  }

  const payload = hoursByDay.flatMap((ranges, weekday) =>
    ranges.map((r) => ({ weekday, ...r }))
  );

  return (
    <div>
      <input type="hidden" name="hoursJson" value={JSON.stringify(payload)} />
      <div className="space-y-2">
        {WEEKDAY_LABELS.map((label, weekday) => {
          const ranges = hoursByDay[weekday];
          return (
            <div
              key={weekday}
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-2.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-24 shrink-0 text-sm text-neutral-300">
                  {label}
                </span>

                {ranges.length === 0 ? (
                  <span className="text-xs text-neutral-500">Chiuso</span>
                ) : (
                  <div className="flex flex-1 flex-wrap gap-2">
                    {ranges.map((range, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-1.5 rounded-md bg-white/5 px-1.5 py-1"
                      >
                        <input
                          type="number"
                          min={0}
                          max={23}
                          value={range.open_hour}
                          onChange={(e) =>
                            updateRange(
                              weekday,
                              index,
                              "open_hour",
                              Number(e.target.value)
                            )
                          }
                          className="w-14 rounded-md border border-white/10 bg-neutral-950 px-2 py-1 text-sm outline-none focus:border-accent-400"
                        />
                        <span className="text-xs text-neutral-500">–</span>
                        <input
                          type="number"
                          min={1}
                          max={24}
                          value={range.close_hour}
                          onChange={(e) =>
                            updateRange(
                              weekday,
                              index,
                              "close_hour",
                              Number(e.target.value)
                            )
                          }
                          className="w-14 rounded-md border border-white/10 bg-neutral-950 px-2 py-1 text-sm outline-none focus:border-accent-400"
                        />
                        <button
                          type="button"
                          onClick={() => removeRange(weekday, index)}
                          className="rounded p-1 text-neutral-500 transition hover:bg-white/10 hover:text-white"
                          aria-label="Rimuovi fascia"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => addRange(weekday)}
                  className="ml-auto flex items-center gap-1 rounded-md px-2 py-1 text-xs text-accent-300 transition hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Fascia
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-neutral-500">
        Aggiungi più fasce nello stesso giorno per gestire una pausa (es. 9–13
        e 15–20).
      </p>
    </div>
  );
}
