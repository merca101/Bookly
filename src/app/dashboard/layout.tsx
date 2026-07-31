import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarClock,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Tag,
  Settings,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/logo";
import { ShareButton } from "@/components/share-button";
import { logout } from "./actions";
import { NavLink } from "./nav-link";

const iconClass = "h-4 w-4";

const navItems = [
  {
    href: "/dashboard",
    label: "Panoramica",
    icon: <LayoutDashboard className={iconClass} strokeWidth={2} />,
  },
  {
    href: "/dashboard/services",
    label: "Servizi",
    icon: <Tag className={iconClass} strokeWidth={2} />,
  },
  {
    href: "/dashboard/bookings",
    label: "Prenotazioni",
    icon: <CalendarClock className={iconClass} strokeWidth={2} />,
  },
  {
    href: "/dashboard/staff",
    label: "Operatori",
    icon: <Users className={iconClass} strokeWidth={2} />,
  },
  {
    href: "/dashboard/settings",
    label: "Impostazioni",
    icon: <Settings className={iconClass} strokeWidth={2} />,
  },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("slug, name")
    .eq("id", user.id)
    .maybeSingle();

  if (!business) {
    return (
      <main className="bg-glow flex min-h-screen items-center justify-center bg-neutral-950 px-4 text-neutral-100">
        <div className="card max-w-md rounded-2xl p-8 text-center">
          <h1 className="text-lg font-semibold">Attività non trovata</h1>
          <p className="mt-2 text-sm text-neutral-400">
            Il tuo account non è ancora collegato a un&apos;attività. Prova a
            uscire e registrarti di nuovo.
          </p>
          <form action={logout} className="mt-4">
            <button className="btn-primary rounded-lg px-4 py-2 text-sm font-medium text-white">
              Esci
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 lg:flex">
      <aside className="border-b border-white/10 lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-full flex-col p-5">
          <div className="px-1">
            <Logo />
            <p className="mt-4 truncate text-xs text-neutral-500">
              Attività
            </p>
            <p className="truncate text-sm font-medium text-white">
              {business.name}
            </p>
          </div>

          <nav className="mt-6 flex gap-1 overflow-x-auto pb-1 lg:mt-8 lg:flex-col lg:overflow-visible lg:pb-0">
            {navItems.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
          </nav>

          <div className="mt-6 flex flex-col gap-2 lg:mt-auto lg:pt-8">
            <div className="flex gap-2">
              <Link
                href={`/b/${business.slug}`}
                target="_blank"
                className="card flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-center text-sm text-neutral-300 transition hover:border-white/20 hover:text-white"
              >
                Pagina pubblica
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <ShareButton
                path={`/b/${business.slug}`}
                title={business.name}
                text={`Prenota online da ${business.name}`}
                className="flex-1"
              />
            </div>
            <form action={logout}>
              <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-neutral-500 transition hover:text-white">
                <LogOut className="h-4 w-4" />
                Esci
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-5 lg:p-10">{children}</main>
    </div>
  );
}
