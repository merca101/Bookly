import { MessageCircle, Phone } from "lucide-react";
import { telLink, whatsAppLink } from "@/lib/utils";

export function ContactButtons({
  phone,
  className = "",
}: {
  phone: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <a
        href={telLink(phone)}
        className="card flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-neutral-300 transition hover:border-white/25 hover:text-white"
      >
        <Phone className="h-3.5 w-3.5 text-accent-400" />
        Chiama
      </a>
      <a
        href={whatsAppLink(phone)}
        target="_blank"
        rel="noopener noreferrer"
        className="card flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-neutral-300 transition hover:border-white/25 hover:text-white"
      >
        <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
        WhatsApp
      </a>
    </div>
  );
}
