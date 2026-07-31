"use client";

import { useActionState, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Pencil,
  Tag,
  User,
  Users,
} from "lucide-react";
import {
  getOpenDays,
  getSlotsForDay,
  type ExistingBooking,
} from "@/lib/availability";
import { formatPrice } from "@/lib/utils";
import { ContactButtons } from "@/components/contact-buttons";
import { createBooking, type BookingState } from "./actions";
import type {
  Business,
  BusinessHours,
  BookingSlot,
  Service,
  Staff,
} from "@/lib/supabase/types";

const initialState: BookingState = { status: "idle" };

const dayFormatter = new Intl.DateTimeFormat("it-IT", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});
const timeFormatter = new Intl.DateTimeFormat("it-IT", {
  hour: "2-digit",
  minute: "2-digit",
});

function StepSummary({
  icon: Icon,
  label,
  value,
  detail,
  onEdit,
}: {
  icon: typeof Tag;
  label: string;
  value: string;
  detail?: string;
  onEdit: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onEdit}
      className="card flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm transition hover:border-white/25"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-500/10">
          <Icon className="h-4 w-4 text-accent-300" strokeWidth={2} />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-neutral-500">{label}</p>
          <p className="truncate font-medium text-white">
            {value}
            {detail && (
              <span className="ml-1 font-normal text-neutral-400">
                · {detail}
              </span>
            )}
          </p>
        </div>
      </div>
      <span className="flex shrink-0 items-center gap-1 text-xs text-neutral-400">
        <Pencil className="h-3.5 w-3.5" />
        Modifica
      </span>
    </button>
  );
}

export function BookingForm({
  business,
  hours,
  services,
  staffList,
  existingBookings,
}: {
  business: Business;
  hours: BusinessHours[];
  services: Service[];
  staffList: Staff[];
  existingBookings: BookingSlot[];
}) {
  const [state, formAction, pending] = useActionState(
    createBooking,
    initialState
  );

  const needsStaffSelection = staffList.length > 0;

  // Only auto-select when there's a single service — otherwise the picker
  // would immediately collapse into a summary before the customer ever saw
  // the other options.
  const [selectedService, setSelectedService] = useState<Service | null>(
    services.length === 1 ? services[0] : null
  );
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Date | null>(null);
  const [manualStep, setManualStep] = useState<number | null>(null);

  const steps = needsStaffSelection
    ? ["Servizio", "Operatore", "Giorno", "Orario", "I tuoi dati"]
    : ["Servizio", "Giorno", "Orario", "I tuoi dati"];

  const SERVICE_STEP = 1;
  const STAFF_STEP = needsStaffSelection ? 2 : null;
  const DAY_STEP = needsStaffSelection ? 3 : 2;
  const TIME_STEP = needsStaffSelection ? 4 : 3;

  const openDays = useMemo(() => getOpenDays(hours, 14), [hours]);

  const relevantBookings: ExistingBooking[] = useMemo(() => {
    if (!needsStaffSelection) return existingBookings;
    if (!selectedStaff) return [];
    return existingBookings.filter((b) => b.staff_id === selectedStaff.id);
  }, [existingBookings, needsStaffSelection, selectedStaff]);

  const slots = useMemo(() => {
    if (!selectedService || !selectedDay) return [];
    if (needsStaffSelection && !selectedStaff) return [];
    return getSlotsForDay(
      business,
      hours,
      selectedDay,
      selectedService.duration_minutes,
      relevantBookings
    );
  }, [
    business,
    hours,
    selectedService,
    selectedDay,
    needsStaffSelection,
    selectedStaff,
    relevantBookings,
  ]);

  const readyForDay = needsStaffSelection
    ? Boolean(selectedService && selectedStaff)
    : Boolean(selectedService);

  const completedCount =
    (selectedService ? 1 : 0) +
    (needsStaffSelection && selectedStaff ? 1 : 0) +
    (selectedDay ? 1 : 0) +
    (selectedSlot ? 1 : 0);
  const autoStep = Math.min(completedCount + 1, steps.length);
  const currentStep = manualStep ?? autoStep;

  if (state.status === "success") {
    return (
      <div className="card flex flex-col items-center rounded-2xl p-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
          <CheckCircle2 className="h-7 w-7 text-emerald-400" strokeWidth={2} />
        </div>
        <p className="mt-4 text-lg font-medium text-white">
          Prenotazione confermata
        </p>
        <p className="mt-2 text-sm text-neutral-400">A presto!</p>
        {business.phone && (
          <>
            <p className="mt-6 text-xs text-neutral-500">
              Devi modificare o annullare? Contatta l&apos;attività:
            </p>
            <ContactButtons phone={business.phone} className="mt-2 justify-center" />
          </>
        )}
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="card rounded-2xl p-8 text-center">
        <p className="text-sm text-neutral-400">
          Questa attività non ha ancora configurato nessun servizio.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ol className="flex items-center gap-2">
        {steps.map((label, i) => {
          const step = i + 1;
          const isDone = step < currentStep;
          const isCurrent = step === currentStep;
          return (
            <li key={label} className="flex flex-1 items-center gap-2">
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-medium transition ${
                  isDone
                    ? "btn-primary text-white"
                    : isCurrent
                      ? "border border-accent-400 text-accent-300"
                      : "border border-white/15 text-neutral-600"
                }`}
              >
                {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : step}
              </div>
              <span
                className={`hidden text-xs sm:inline ${
                  isCurrent ? "text-white" : "text-neutral-500"
                }`}
              >
                {label}
              </span>
              {step < steps.length && (
                <div className="h-px flex-1 bg-white/10" />
              )}
            </li>
          );
        })}
      </ol>

      {/* Servizio */}
      {currentStep === SERVICE_STEP ? (
        <section className="pt-2">
          <h2 className="flex items-center gap-2 text-sm font-medium text-neutral-300">
            <Tag className="h-4 w-4 text-accent-400" />
            Servizio
          </h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {services.map((service) => {
              const isSelected = selectedService?.id === service.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => {
                    setSelectedService(service);
                    setSelectedDay(null);
                    setSelectedSlot(null);
                    setManualStep(null);
                  }}
                  className={`rounded-xl border px-4 py-3 text-left text-sm transition ${
                    isSelected
                      ? "border-accent-400 bg-accent-500/10"
                      : "card hover:border-white/25"
                  }`}
                >
                  <p className="font-medium text-white">{service.name}</p>
                  <p className="text-neutral-400">
                    {service.duration_minutes} min ·{" "}
                    {formatPrice(service.price_cents)}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        selectedService && (
          <StepSummary
            icon={Tag}
            label="Servizio"
            value={selectedService.name}
            detail={`${selectedService.duration_minutes} min · ${formatPrice(selectedService.price_cents)}`}
            onEdit={() => setManualStep(SERVICE_STEP)}
          />
        )
      )}

      {/* Operatore */}
      {needsStaffSelection && selectedService && (
        currentStep === STAFF_STEP ? (
          <section className="pt-2">
            <h2 className="flex items-center gap-2 text-sm font-medium text-neutral-300">
              <Users className="h-4 w-4 text-accent-400" />
              Operatore
            </h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {staffList.map((person) => {
                const isSelected = selectedStaff?.id === person.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => {
                      setSelectedStaff(person);
                      setSelectedDay(null);
                      setSelectedSlot(null);
                      setManualStep(null);
                    }}
                    className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                      isSelected
                        ? "border-accent-400 bg-accent-500/10"
                        : "card hover:border-white/25"
                    }`}
                  >
                    {person.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={person.avatar_url}
                        alt={person.name}
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-500/10 text-xs font-medium text-accent-300">
                        {person.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span>
                      <span className="block font-medium text-white">
                        {person.name}
                      </span>
                      {person.bio && (
                        <span className="mt-0.5 block text-xs text-neutral-400">
                          {person.bio}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          selectedStaff && (
            <StepSummary
              icon={Users}
              label="Operatore"
              value={selectedStaff.name}
              onEdit={() => setManualStep(STAFF_STEP)}
            />
          )
        )
      )}

      {/* Giorno */}
      {readyForDay && (
        currentStep === DAY_STEP ? (
          <section className="pt-2">
            <h2 className="flex items-center gap-2 text-sm font-medium text-neutral-300">
              <CalendarDays className="h-4 w-4 text-accent-400" />
              Giorno
            </h2>
            <div className="relative mt-3">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {openDays.map((day) => {
                  const isSelected =
                    selectedDay?.toDateString() === day.toDateString();
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      onClick={() => {
                        setSelectedDay(day);
                        setSelectedSlot(null);
                        setManualStep(null);
                      }}
                      className={`shrink-0 rounded-xl border px-3 py-2 text-xs transition ${
                        isSelected
                          ? "border-accent-400 bg-accent-500/10 text-white"
                          : "card text-neutral-300 hover:border-white/25"
                      }`}
                    >
                      {dayFormatter.format(day)}
                    </button>
                  );
                })}
              </div>
              <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-neutral-950 to-transparent sm:hidden" />
            </div>
          </section>
        ) : (
          selectedDay && (
            <StepSummary
              icon={CalendarDays}
              label="Giorno"
              value={dayFormatter.format(selectedDay)}
              onEdit={() => setManualStep(DAY_STEP)}
            />
          )
        )
      )}

      {/* Orario */}
      {readyForDay && selectedDay && (
        currentStep === TIME_STEP ? (
          <section className="pt-2">
            <h2 className="flex items-center gap-2 text-sm font-medium text-neutral-300">
              <Clock3 className="h-4 w-4 text-accent-400" />
              Orario
            </h2>
            {slots.length === 0 ? (
              <p className="mt-3 text-sm text-neutral-500">
                Nessun orario disponibile per questo giorno.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {slots.map((slot) => {
                  const isSelected =
                    selectedSlot?.getTime() === slot.getTime();
                  return (
                    <button
                      key={slot.toISOString()}
                      type="button"
                      onClick={() => {
                        setSelectedSlot(slot);
                        setManualStep(null);
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-sm transition ${
                        isSelected
                          ? "btn-primary border-transparent text-white"
                          : "card text-neutral-300 hover:border-white/25"
                      }`}
                    >
                      {timeFormatter.format(slot)}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          selectedSlot && (
            <StepSummary
              icon={Clock3}
              label="Orario"
              value={timeFormatter.format(selectedSlot)}
              onEdit={() => setManualStep(TIME_STEP)}
            />
          )
        )
      )}

      {readyForDay && selectedDay && selectedSlot && selectedService && (
        <section className="pt-2">
          <h2 className="flex items-center gap-2 text-sm font-medium text-neutral-300">
            <User className="h-4 w-4 text-accent-400" />
            I tuoi dati
          </h2>
          <form action={formAction} className="mt-3 space-y-3">
            <input type="hidden" name="slug" value={business.slug} />
            <input type="hidden" name="serviceId" value={selectedService.id} />
            {selectedStaff && (
              <input type="hidden" name="staffId" value={selectedStaff.id} />
            )}
            <input
              type="hidden"
              name="startsAt"
              value={selectedSlot.toISOString()}
            />
            {/* Honeypot: real visitors never fill this hidden field. */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              className="absolute left-[-9999px] h-0 w-0 opacity-0"
              aria-hidden="true"
            />

            <input
              name="customerName"
              placeholder="Nome e cognome"
              required
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
            />
            <input
              name="customerEmail"
              type="email"
              placeholder="Email"
              required
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
            />
            <input
              name="customerPhone"
              type="tel"
              placeholder="Telefono"
              required
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-accent-400"
            />

            {state.status === "error" && (
              <p className="text-sm text-red-400" aria-live="polite">
                {state.message}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="btn-primary w-full rounded-lg px-3 py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              {pending
                ? "Prenotazione in corso..."
                : `Conferma per ${dayFormatter.format(
                    selectedDay
                  )} alle ${timeFormatter.format(selectedSlot)}`}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
