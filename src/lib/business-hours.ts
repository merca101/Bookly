/** How far into the future customers can book. */
export const BOOKING_HORIZON_DAYS = 180;

export const WEEKDAY_LABELS = [
  "Domenica",
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato",
];

/** Default: Monday-Saturday 9-18, Sunday closed (no rows). */
export function defaultBusinessHoursInsert(businessId: string) {
  return Array.from({ length: 6 }, (_, i) => {
    const weekday = i + 1; // 1 (Monday) .. 6 (Saturday)
    return {
      business_id: businessId,
      weekday,
      open_hour: 9,
      close_hour: 18,
    };
  });
}

export type HourRange = { open_hour: number; close_hour: number };

/** Groups flat business_hours rows into one array of ranges per weekday (0-6). */
export function groupHoursByWeekday<T extends { weekday: number }>(
  hours: T[]
): T[][] {
  const grouped: T[][] = Array.from({ length: 7 }, () => []);
  for (const row of hours) {
    grouped[row.weekday]?.push(row);
  }
  return grouped;
}
