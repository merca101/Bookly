import type { Business, BusinessHours } from "@/lib/supabase/types";

export type ExistingBooking = { starts_at: string; ends_at: string };

function hoursForWeekday(
  hours: BusinessHours[],
  weekday: number
): BusinessHours | undefined {
  return hours.find((h) => h.weekday === weekday);
}

/** Returns the next `count` calendar days (including today) that aren't marked closed. */
export function getOpenDays(hours: BusinessHours[], count: number): Date[] {
  const days: Date[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  // Scan a generous window so closed weekdays don't starve the result.
  for (let i = 0; days.length < count && i < count * 3; i++) {
    const day = new Date(cursor);
    day.setDate(cursor.getDate() + i);
    const dayHours = hoursForWeekday(hours, day.getDay());
    if (dayHours && !dayHours.is_closed) {
      days.push(day);
    }
  }
  return days;
}

/** Returns available start times (as Date) for a given day and service duration. */
export function getSlotsForDay(
  business: Business,
  hours: BusinessHours[],
  day: Date,
  durationMinutes: number,
  existingBookings: ExistingBooking[]
): Date[] {
  const dayHours = hoursForWeekday(hours, day.getDay());
  if (!dayHours || dayHours.is_closed) return [];

  const slots: Date[] = [];
  const now = new Date();

  const dayStart = new Date(day);
  dayStart.setHours(dayHours.open_hour, 0, 0, 0);
  const dayEnd = new Date(day);
  dayEnd.setHours(dayHours.close_hour, 0, 0, 0);

  const relevantBookings = existingBookings
    .map((b) => ({ start: new Date(b.starts_at), end: new Date(b.ends_at) }))
    .filter((b) => b.start < dayEnd && b.end > dayStart);

  for (
    let slotStart = new Date(dayStart);
    slotStart.getTime() + durationMinutes * 60_000 <= dayEnd.getTime();
    slotStart = new Date(slotStart.getTime() + business.slot_minutes * 60_000)
  ) {
    const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60_000);

    if (slotStart < now) continue;

    const overlaps = relevantBookings.some(
      (b) => slotStart < b.end && slotEnd > b.start
    );
    if (overlaps) continue;

    slots.push(new Date(slotStart));
  }

  return slots;
}
