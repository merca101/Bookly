import { notFound } from "next/navigation";
import { CalendarCheck2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ContactButtons } from "@/components/contact-buttons";
import { BOOKING_HORIZON_DAYS } from "@/lib/business-hours";
import { BookingForm } from "./booking-form";

export default async function PublicBookingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!business) notFound();

  const [{ data: services }, { data: hours }, { data: staff }] =
    await Promise.all([
      supabase
        .from("services")
        .select("*")
        .eq("business_id", business.id)
        .order("created_at", { ascending: true }),
      supabase
        .from("business_hours")
        .select("*")
        .eq("business_id", business.id)
        .order("weekday", { ascending: true }),
      supabase
        .from("staff")
        .select("*")
        .eq("business_id", business.id)
        .order("created_at", { ascending: true }),
    ]);

  const windowStart = new Date();
  const windowEnd = new Date();
  windowEnd.setDate(windowEnd.getDate() + BOOKING_HORIZON_DAYS);

  const { data: bookingSlots } = await supabase.rpc("get_booking_slots", {
    p_business_id: business.id,
    p_window_start: windowStart.toISOString(),
    p_window_end: windowEnd.toISOString(),
  });

  return (
    <main className="bg-glow min-h-screen bg-neutral-950 px-4 py-10 text-neutral-100 sm:py-16">
      <div className="mx-auto max-w-xl">
        <div className="flex items-center gap-3">
          <div className="btn-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
            <CalendarCheck2 className="h-5 w-5 text-white" strokeWidth={2.2} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-neutral-500">
              Prenota online
            </p>
            <h1 className="text-xl font-semibold sm:text-2xl">
              {business.name}
            </h1>
          </div>
        </div>

        {business.phone && (
          <ContactButtons phone={business.phone} className="mt-4" />
        )}

        <div className="mt-8">
          <BookingForm
            business={business}
            hours={hours ?? []}
            services={services ?? []}
            staffList={staff ?? []}
            existingBookings={bookingSlots ?? []}
          />
        </div>
      </div>
    </main>
  );
}
