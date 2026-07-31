export const WEEKDAY_LABELS = [
  "Domenica",
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato",
];

export function defaultBusinessHoursInsert(businessId: string) {
  return Array.from({ length: 7 }, (_, weekday) => ({
    business_id: businessId,
    weekday,
    is_closed: weekday === 0,
    open_hour: 9,
    close_hour: 18,
  }));
}
