import type { Business, BusinessHours } from "@/lib/supabase/types";

export type ExistingBooking = { starts_at: string; ends_at: string };

function rangesForWeekday(
  hours: BusinessHours[],
  weekday: number
): BusinessHours[] {
  return hours.filter((h) => h.weekday === weekday);
}

/** Whether a given weekday (0-6) has at least one open time range. */
export function isWeekdayOpen(hours: BusinessHours[], weekday: number): boolean {
  return rangesForWeekday(hours, weekday).length > 0;
}

/** Returns available start times (as Date) for a given day and service duration, across all of that day's time ranges. */
export function getSlotsForDay(
  business: Business,
  hours: BusinessHours[],
  day: Date,
  durationMinutes: number,
  existingBookings: ExistingBooking[]
): Date[] {
  const ranges = rangesForWeekday(hours, day.getDay());
  if (ranges.length === 0) return [];

  const now = new Date();
  const relevantBookings = existingBookings.map((b) => ({
    start: new Date(b.starts_at),
    end: new Date(b.ends_at),
  }));

  const slots: Date[] = [];

  for (const range of ranges) {
    const rangeStart = new Date(day);
    rangeStart.setHours(range.open_hour, 0, 0, 0);
    const rangeEnd = new Date(day);
    rangeEnd.setHours(range.close_hour, 0, 0, 0);

    for (
      let slotStart = new Date(rangeStart);
      slotStart.getTime() + durationMinutes * 60_000 <= rangeEnd.getTime();
      slotStart = new Date(
        slotStart.getTime() + business.slot_minutes * 60_000
      )
    ) {
      const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60_000);

      if (slotStart < now) continue;

      const overlaps = relevantBookings.some(
        (b) => slotStart < b.end && slotEnd > b.start
      );
      if (overlaps) continue;

      slots.push(new Date(slotStart));
    }
  }

  slots.sort((a, b) => a.getTime() - b.getTime());
  return slots;
}
