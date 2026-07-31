"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { defaultBusinessHoursInsert } from "@/lib/business-hours";

export type SignupState = { error: string } | null;

export async function signup(
  _prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  const businessName = String(formData.get("businessName") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (!businessName || !email || !password) {
    return { error: "Compila tutti i campi." };
  }
  if (password.length < 6) {
    return { error: "La password deve avere almeno 6 caratteri." };
  }

  const baseSlug = slugify(businessName);
  if (!baseSlug) {
    return { error: "Nome attività non valido." };
  }

  const supabase = await createClient();

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp(
    { email, password }
  );

  if (signUpError) {
    return { error: signUpError.message };
  }
  if (!signUpData.user) {
    return {
      error:
        "Controlla la tua email per confermare l'account, poi accedi.",
    };
  }
  if (!signUpData.session) {
    return {
      error:
        "Account creato. Controlla la tua email per confermare l'account, poi accedi.",
    };
  }

  // Ensure the slug is unique by appending a short suffix on collision.
  let slug = baseSlug;
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data: existing } = await supabase
      .from("businesses")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (!existing) break;
    slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
  }

  const { error: insertError } = await supabase.from("businesses").insert({
    id: signUpData.user.id,
    slug,
    name: businessName,
  });

  if (insertError) {
    return { error: `Errore creazione attività: ${insertError.message}` };
  }

  await supabase
    .from("business_hours")
    .insert(defaultBusinessHoursInsert(signUpData.user.id));

  redirect("/dashboard");
}
