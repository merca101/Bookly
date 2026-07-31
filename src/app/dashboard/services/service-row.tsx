"use client";

import { useState } from "react";
import { Clock3, Pencil, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { Service } from "@/lib/supabase/types";

export function ServiceRow({
  service,
  updateAction,
  deleteAction,
}: {
  service: Service;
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
        className="card grid grid-cols-1 gap-3 rounded-2xl p-5 sm:grid-cols-[2fr_1fr_1fr_auto_auto]"
      >
        <input type="hidden" name="id" value={service.id} />
        <input
          name="name"
          defaultValue={service.name}
          required
          className="min-w-0 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
        />
        <input
          name="durationMinutes"
          type="number"
          min={5}
          step={5}
          defaultValue={service.duration_minutes}
          required
          className="min-w-0 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
        />
        <input
          name="price"
          type="number"
          min={0}
          step={0.5}
          defaultValue={service.price_cents / 100}
          required
          className="min-w-0 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
        />
        <button
          type="submit"
          className="btn-primary shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-white"
        >
          Salva
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="shrink-0 rounded-lg px-3 py-2 text-sm text-neutral-400 hover:text-white"
        >
          Annulla
        </button>
      </form>
    );
  }

  return (
    <div className="card flex items-center justify-between gap-4 rounded-2xl p-5 transition hover:border-white/20">
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-500/10">
          <Clock3 className="h-4 w-4 text-accent-300" />
        </div>
        <div>
          <p className="text-sm font-medium text-white">{service.name}</p>
          <p className="text-xs text-neutral-500">
            {service.duration_minutes} min · {formatPrice(service.price_cents)}
          </p>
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
          <input type="hidden" name="id" value={service.id} />
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-lg border border-red-900/50 px-3 py-1.5 text-xs text-red-400 transition hover:border-red-800 hover:bg-red-950/50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Elimina
          </button>
        </form>
      </div>
    </div>
  );
}
