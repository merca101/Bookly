import { CalendarCheck2 } from "lucide-react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="btn-primary flex h-7 w-7 items-center justify-center rounded-lg">
        <CalendarCheck2 className="h-4 w-4 text-white" strokeWidth={2.4} />
      </span>
      <span className="font-semibold tracking-tight text-white">Bookly</span>
    </span>
  );
}
