"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireBusinessId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, businessId: user.id };
}

export async function createService(formData: FormData) {
  const { supabase, businessId } = await requireBusinessId();

  const name = String(formData.get("name") || "").trim();
  const duration = Number(formData.get("durationMinutes"));
  const priceEuros = Number(formData.get("price"));

  if (!name || duration <= 0 || Number.isNaN(priceEuros) || priceEuros < 0) {
    return;
  }

  await supabase.from("services").insert({
    business_id: businessId,
    name,
    duration_minutes: duration,
    price_cents: Math.round(priceEuros * 100),
  });

  revalidatePath("/dashboard/services");
}

export async function updateService(formData: FormData) {
  const { supabase, businessId } = await requireBusinessId();

  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const duration = Number(formData.get("durationMinutes"));
  const priceEuros = Number(formData.get("price"));

  if (!id || !name || duration <= 0 || Number.isNaN(priceEuros) || priceEuros < 0) {
    return;
  }

  await supabase
    .from("services")
    .update({
      name,
      duration_minutes: duration,
      price_cents: Math.round(priceEuros * 100),
    })
    .eq("id", id)
    .eq("business_id", businessId);

  revalidatePath("/dashboard/services");
}

export async function deleteService(formData: FormData) {
  const { supabase, businessId } = await requireBusinessId();
  const id = String(formData.get("id") || "");
  if (!id) return;

  await supabase
    .from("services")
    .delete()
    .eq("id", id)
    .eq("business_id", businessId);

  revalidatePath("/dashboard/services");
}
