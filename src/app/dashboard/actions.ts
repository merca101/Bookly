"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

type HoursPayloadEntry = {
  weekday: number;
  open_hour: number;
  close_hour: number;
};

function parseHoursPayload(raw: string): HoursPayloadEntry[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  return parsed.filter(
    (entry): entry is HoursPayloadEntry =>
      typeof entry === "object" &&
      entry !== null &&
      Number.isInteger(entry.weekday) &&
      entry.weekday >= 0 &&
      entry.weekday <= 6 &&
      Number.isInteger(entry.open_hour) &&
      Number.isInteger(entry.close_hour) &&
      entry.open_hour >= 0 &&
      entry.open_hour < 24 &&
      entry.close_hour > 0 &&
      entry.close_hour <= 24 &&
      entry.open_hour < entry.close_hour
  );
}

export async function updateBusinessSettings(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const slotMinutes = Number(formData.get("slotMinutes"));

  if (!name || !phone || slotMinutes <= 0) {
    return;
  }

  await supabase
    .from("businesses")
    .update({ name, phone, slot_minutes: slotMinutes })
    .eq("id", user.id);

  const ranges = parseHoursPayload(String(formData.get("hoursJson") || ""));

  // Business hours have no natural unique key to upsert against once split
  // ranges are allowed, so replace the whole set for this business.
  await supabase.from("business_hours").delete().eq("business_id", user.id);
  if (ranges.length > 0) {
    await supabase.from("business_hours").insert(
      ranges.map((r) => ({
        business_id: user.id,
        weekday: r.weekday,
        open_hour: r.open_hour,
        close_hour: r.close_hour,
      }))
    );
  }

  revalidatePath("/dashboard/settings");
}
