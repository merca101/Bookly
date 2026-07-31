"use client";

import { useState } from "react";
import Image from "next/image";
import { Pencil, Trash2 } from "lucide-react";
import type { Staff } from "@/lib/supabase/types";

export function StaffRow({
  person,
  updateAction,
  deleteAction,
}: {
  person: Staff;
  updateAction: (formData: FormData) => void;
  deleteAction: (formData: FormData) => void;
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <form
        action={async (formData) => {
          await updateAction(formData);
          setEditing(false);
        }}
        className="card space-y-3 rounded-2xl p-5"
      >
        <input type="hidden" name="id" value={person.id} />
        <input
          name="name"
          defaultValue={person.name}
          required
          placeholder="Nome operatore"
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
        />
        <textarea
          name="bio"
          defaultValue={person.bio ?? ""}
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
        <div className="flex gap-2">
          <button
            type="submit"
            className="btn-primary rounded-lg px-3 py-2 text-sm font-medium text-white"
          >
            Salva
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-lg px-3 py-2 text-sm text-neutral-400 hover:text-white"
          >
            Annulla
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="card flex items-start justify-between gap-4 rounded-2xl p-5">
      <div className="flex items-start gap-3">
        {person.avatar_url ? (
          <Image
            src={person.avatar_url}
            alt={person.name}
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-full object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-500/10 text-sm font-medium text-accent-300">
            {person.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <p className="text-sm font-medium text-white">{person.name}</p>
          {person.bio && (
            <p className="mt-0.5 max-w-sm text-xs text-neutral-500">
              {person.bio}
            </p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-neutral-300 transition hover:border-white/25 hover:text-white"
        >
          <Pencil className="h-3.5 w-3.5" />
          Modifica
        </button>
        <form action={deleteAction}>
          <input type="hidden" name="id" value={person.id} />
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-lg border border-red-900/50 px-3 py-1.5 text-xs text-red-400 transition hover:border-red-800 hover:bg-red-950/50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Rimuovi
          </button>
        </form>
      </div>
    </div>
  );
}
