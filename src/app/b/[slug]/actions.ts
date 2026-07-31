"use server";

import { createClient } from "@/lib/supabase/server";
import { sendBookingConfirmationEmail } from "@/lib/email";

export type BookingState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success" };

const MAX_BOOKINGS_PER_WINDOW = 3;
const THROTTLE_WINDOW_MINUTES = 10;

export async function createBooking(
  _prev: BookingState,
  formData: FormData
): Promise<BookingState> {
  // Honeypot: bots that fill every field on the form will populate this
  // hidden input. Real visitors never see or fill it. Fail silently as
  // "success" so bots don't learn to skip the field.
  if (String(formData.get("website") || "").trim()) {
    return { status: "success" };
  }

  const slug = String(formData.get("slug") || "");
  const serviceId = String(formData.get("serviceId") || "");
  const staffId = String(formData.get("staffId") || "").trim() || null;
  const startsAt = String(formData.get("startsAt") || "");
  const customerName = String(formData.get("customerName") || "").trim();
  const customerEmail = String(formData.get("customerEmail") || "").trim();
  const customerPhone = String(formData.get("customerPhone") || "").trim();

  if (
    !slug ||
    !serviceId ||
    !startsAt ||
    !customerName ||
    !customerEmail ||
    !customerPhone
  ) {
    return { status: "error", message: "Compila tutti i campi obbligatori." };
  }

  const start = new Date(startsAt);
  if (Number.isNaN(start.getTime()) || start.getTime() < Date.now()) {
    return { status: "error", message: "Orario non valido." };
  }

  const supabase = await createClient();

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name")
    .eq("slug", slug)
    .maybeSingle();
  if (!business) {
    return { status: "error", message: "Attività non trovata." };
  }

  const throttleSince = new Date(
    Date.now() - THROTTLE_WINDOW_MINUTES * 60_000
  );
  const { data: recentCount } = await supabase.rpc(
    "count_recent_bookings_by_email",
    {
      p_business_id: business.id,
      p_email: customerEmail,
      p_since: throttleSince.toISOString(),
    }
  );
  if ((recentCount ?? 0) >= MAX_BOOKINGS_PER_WINDOW) {
    return {
      status: "error",
      message:
        "Hai effettuato troppe prenotazioni in poco tempo. Riprova tra qualche minuto.",
    };
  }

  const { data: service } = await supabase
    .from("services")
    .select("id, name, duration_minutes, price_cents, business_id")
    .eq("id", serviceId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!service) {
    return { status: "error", message: "Servizio non valido." };
  }

  if (staffId) {
    const { data: staff } = await supabase
      .from("staff")
      .select("id")
      .eq("id", staffId)
      .eq("business_id", business.id)
      .maybeSingle();
    if (!staff) {
      return { status: "error", message: "Operatore non valido." };
    }
  }

  const { data: dayRanges } = await supabase
    .from("business_hours")
    .select("open_hour, close_hour")
    .eq("business_id", business.id)
    .eq("weekday", start.getDay());

  if (!dayRanges || dayRanges.length === 0) {
    return { status: "error", message: "L'attività è chiusa in quel giorno." };
  }

  const end = new Date(start.getTime() + service.duration_minutes * 60_000);

  const fitsInARange = dayRanges.some((range) => {
    const rangeStart = new Date(start);
    rangeStart.setHours(range.open_hour, 0, 0, 0);
    const rangeEnd = new Date(start);
    rangeEnd.setHours(range.close_hour, 0, 0, 0);
    return start >= rangeStart && end <= rangeEnd;
  });

  if (!fitsInARange) {
    return { status: "error", message: "Orario fuori dagli orari di apertura." };
  }

  // Re-check for overlapping bookings server-side to prevent double-booking races.
  const { data: overlapping } = await supabase.rpc("get_booking_slots", {
    p_business_id: business.id,
    p_window_start: start.toISOString(),
    p_window_end: end.toISOString(),
    p_staff_id: staffId,
  });

  if (overlapping && overlapping.length > 0) {
    return {
      status: "error",
      message: "Questo orario è appena stato prenotato. Scegline un altro.",
    };
  }

  const { error } = await supabase.from("bookings").insert({
    business_id: business.id,
    service_id: service.id,
    staff_id: staffId,
    customer_name: customerName,
    customer_email: customerEmail,
    customer_phone: customerPhone,
    starts_at: start.toISOString(),
    ends_at: end.toISOString(),
  });

  if (error) {
    return { status: "error", message: "Errore durante la prenotazione. Riprova." };
  }

  await sendBookingConfirmationEmail({
    to: customerEmail,
    customerName,
    businessName: business.name,
    serviceName: service.name,
    startsAt: start,
    priceCents: service.price_cents,
  });

  return { status: "success" };
}
