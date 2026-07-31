"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const MONTH_FORMATTER = new Intl.DateTimeFormat("it-IT", {
  month: "long",
  year: "numeric",
});
const WEEKDAY_SHORT = ["D", "L", "M", "M", "G", "V", "S"];

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

export function CalendarPicker({
  selectedDay,
  onSelect,
  isDayAvailable,
  minDate,
  maxDate,
}: {
  selectedDay: Date | null;
  onSelect: (day: Date) => void;
  isDayAvailable: (day: Date) => boolean;
  minDate: Date;
  maxDate: Date;
}) {
  const [viewMonth, setViewMonth] = useState(() =>
    startOfMonth(selectedDay ?? minDate)
  );

  const minMonth = startOfMonth(minDate);
  const maxMonth = startOfMonth(maxDate);
  const canGoPrev = viewMonth > minMonth;
  const canGoNext = viewMonth < maxMonth;

  const firstOfMonth = viewMonth;
  const daysInMonth = new Date(
    firstOfMonth.getFullYear(),
    firstOfMonth.getMonth() + 1,
    0
  ).getDate();
  const leadingBlanks = firstOfMonth.getDay();

  const cells: (Date | null)[] = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) =>
        new Date(firstOfMonth.getFullYear(), firstOfMonth.getMonth(), i + 1)
    ),
  ];

  return (
    <div className="card rounded-xl p-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() =>
            setViewMonth(
              new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1)
            )
          }
          className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-white/10 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent"
          aria-label="Mese precedente"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="text-sm font-medium capitalize text-white">
          {MONTH_FORMATTER.format(viewMonth)}
        </p>
        <button
          type="button"
          disabled={!canGoNext}
          onClick={() =>
            setViewMonth(
              new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1)
            )
          }
          className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-white/10 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent"
          aria-label="Mese successivo"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] text-neutral-500">
        {WEEKDAY_SHORT.map((label, i) => (
          <div key={i}>{label}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (!day) return <div key={i} />;

          const disabled =
            startOfDay(day) < minDate ||
            startOfDay(day) > maxDate ||
            !isDayAvailable(day);
          const isSelected = selectedDay && isSameDay(day, selectedDay);
          const isToday = isSameDay(day, new Date());

          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(day)}
              className={`flex h-9 w-full items-center justify-center rounded-lg text-xs transition ${
                isSelected
                  ? "btn-primary text-white"
                  : disabled
                    ? "text-neutral-700"
                    : isToday
                      ? "border border-accent-400/50 text-white hover:bg-white/10"
                      : "text-neutral-300 hover:bg-white/10"
              }`}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
