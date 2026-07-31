import { redirect } from "next/navigation";
import { Plus, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createStaff, deleteStaff, updateStaff } from "./actions";
import { StaffRow } from "./staff-row";

export default async function StaffPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: staff } = await supabase
    .from("staff")
    .select("*")
    .eq("business_id", user.id)
    .order("created_at", { ascending: true });

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-semibold">Operatori</h1>
      <p className="mt-1 text-sm text-neutral-400">
        Facoltativo: se aggiungi almeno un operatore, i clienti dovranno
        scegliere con chi prenotare e ogni operatore avrà il proprio
        calendario. Senza operatori, l&apos;attività funziona come un unico
        calendario condiviso.
      </p>

      <form
        action={createStaff}
        className="card mt-6 space-y-3 rounded-2xl p-5"
      >
        <input
          name="name"
          placeholder="Nome operatore"
          required
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
        />
        <textarea
          name="bio"
          placeholder="Breve descrizione (opzionale)"
          rows={2}
          className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
        />
        <div>
          <label className="block text-xs text-neutral-500">
            Foto profilo (opzionale, max 5MB)
          </label>
          <input
            name="avatar"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="mt-1 w-full text-xs text-neutral-400 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-xs file:text-white"
          />
        </div>
        <button
          type="submit"
          className="btn-primary flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white"
        >
          <Plus className="h-4 w-4" />
          Aggiungi
        </button>
      </form>

      <div className="mt-6 space-y-3">
        {(staff ?? []).length === 0 && (
          <div className="card flex flex-col items-center gap-3 rounded-2xl p-10 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-500/10">
              <Users className="h-5 w-5 text-accent-300" />
            </div>
            <p className="text-sm text-neutral-500">
              Nessun operatore. L&apos;attività funziona con un calendario
              unico.
            </p>
          </div>
        )}
        {(staff ?? []).map((person) => (
          <StaffRow
            key={person.id}
            person={person}
            updateAction={updateStaff}
            deleteAction={deleteStaff}
          />
        ))}
      </div>
    </div>
  );
}
