"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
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

  if (!name || slotMinutes <= 0) {
    return;
  }

  await supabase
    .from("businesses")
    .update({ name, phone: phone || null, slot_minutes: slotMinutes })
    .eq("id", user.id);

  const hoursUpdates = Array.from({ length: 7 }, (_, weekday) => {
    const isClosed = formData.get(`closed_${weekday}`) === "on";
    const openHour = Number(formData.get(`open_${weekday}`));
    const closeHour = Number(formData.get(`close_${weekday}`));
    return { weekday, isClosed, openHour, closeHour };
  }).filter(
    ({ openHour, closeHour }) =>
      Number.isFinite(openHour) &&
      Number.isFinite(closeHour) &&
      openHour < closeHour
  );

  await Promise.all(
    hoursUpdates.map(({ weekday, isClosed, openHour, closeHour }) =>
      supabase
        .from("business_hours")
        .update({
          is_closed: isClosed,
          open_hour: openHour,
          close_hour: closeHour,
        })
        .eq("business_id", user.id)
        .eq("weekday", weekday)
    )
  );

  revalidatePath("/dashboard/settings");
}
