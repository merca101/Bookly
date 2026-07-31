"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

async function requireBusinessId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, businessId: user.id };
}

async function uploadAvatarIfProvided(
  supabase: Awaited<ReturnType<typeof createClient>>,
  businessId: string,
  formData: FormData
): Promise<{ url?: string; error?: string }> {
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) return {};

  if (file.size > MAX_AVATAR_BYTES) {
    return { error: "L'immagine deve essere inferiore a 5MB." };
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { error: "Formato immagine non supportato." };
  }

  const ext = file.type.split("/")[1] ?? "jpg";
  const path = `${businessId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(path, file, { contentType: file.type });

  if (uploadError) {
    return { error: "Errore nel caricamento dell'immagine." };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("avatars").getPublicUrl(path);

  return { url: publicUrl };
}

export async function createStaff(formData: FormData) {
  const { supabase, businessId } = await requireBusinessId();

  const name = String(formData.get("name") || "").trim();
  const bio = String(formData.get("bio") || "").trim();
  if (!name) return;

  const { url: avatarUrl } = await uploadAvatarIfProvided(
    supabase,
    businessId,
    formData
  );

  await supabase.from("staff").insert({
    business_id: businessId,
    name,
    bio: bio || null,
    avatar_url: avatarUrl ?? null,
  });

  revalidatePath("/dashboard/staff");
}

export async function updateStaff(formData: FormData) {
  const { supabase, businessId } = await requireBusinessId();

  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const bio = String(formData.get("bio") || "").trim();
  if (!id || !name) return;

  const { url: avatarUrl } = await uploadAvatarIfProvided(
    supabase,
    businessId,
    formData
  );

  await supabase
    .from("staff")
    .update({
      name,
      bio: bio || null,
      ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
    })
    .eq("id", id)
    .eq("business_id", businessId);

  revalidatePath("/dashboard/staff");
}

export async function deleteStaff(formData: FormData) {
  const { supabase, businessId } = await requireBusinessId();

  const id = String(formData.get("id") || "");
  if (!id) return;

  await supabase.from("staff").delete().eq("id", id).eq("business_id", businessId);

  revalidatePath("/dashboard/staff");
}
