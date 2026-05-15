import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Trophy,
  GitCompareArrows,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";

type NavItem = {
  to: string;
  label: string;
  ordinal: string;
  icon: typeof LayoutDashboard;
};

const NAV: NavItem[] = [
  { to: "/", label: "Painel", ordinal: "01", icon: LayoutDashboard },
  { to: "/participantes", label: "Participantes", ordinal: "02", icon: Users },
  { to: "/participantes/novo", label: "Cadastrar", ordinal: "03", icon: UserPlus },
  { to: "/ranking", label: "Ranking", ordinal: "04", icon: Trophy },
];

function BrandMark() {
  return (
    <Link to="/" className="group block">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
          FC
        </span>
        <span className="size-1.5 rounded-full bg-accent group-hover:scale-150 transition-transform duration-[var(--duration-base)] ease-[var(--ease-out-quart)]" />
        <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
          26
        </span>
      </div>
      <div className="mt-3 font-display text-heading-lg leading-[0.95] tracking-tight">
        Fitness
        <br />
        <span className="text-accent">Challenge.</span>
      </div>
    </Link>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          activeOptions={{ exact: item.to === "/" }}
          className="group relative block"
        >
          {({ isActive }) => (
            <div
              className={cn(
                "relative flex items-center gap-4 px-4 py-3 -mx-4 border-l-2 transition-all duration-[var(--duration-base)] ease-[var(--ease-out-quart)]",
                isActive
                  ? "border-accent bg-surface-elevated"
                  : "border-transparent hover:border-border-strong hover:bg-surface/60",
              )}
            >
              <span
                className={cn(
                  "font-mono text-label tabular-nums",
                  isActive ? "text-accent" : "text-subtle-foreground",
                )}
              >
                {item.ordinal}
              </span>
              <span
                className={cn(
                  "text-body font-medium tracking-tight",
                  isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
                )}
              >
                {item.label}
              </span>
              <item.icon
                className={cn(
                  "ml-auto size-4 transition-transform duration-[var(--duration-base)]",
                  isActive
                    ? "text-accent translate-x-0"
                    : "text-subtle-foreground -translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0",
                )}
                strokeWidth={1.5}
              />
            </div>
          )}
        </Link>
      ))}

      <div
        aria-disabled
        className="mt-2 px-4 py-3 -mx-4 flex items-center gap-4 opacity-30 cursor-not-allowed select-none"
        title="Disponível ao abrir um participante"
      >
        <span className="font-mono text-label text-subtle-foreground">05</span>
        <span className="text-body text-muted-foreground">Comparação</span>
        <GitCompareArrows className="ml-auto size-4 text-subtle-foreground" strokeWidth={1.5} />
      </div>
    </nav>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col px-8 py-10">
      <BrandMark />

      <div className="mt-12 mb-4">
        <span className="font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground">
          ── Navegação
        </span>
      </div>

      <NavList onNavigate={onNavigate} />

      <div className="mt-auto pt-10 border-t border-border">
        <div className="font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground">
          Temporada
        </div>
        <div className="mt-2 font-display text-heading-md tabular-nums">
          2026 · 01
        </div>
        <div className="mt-1 text-body-sm text-muted-foreground">
          Edição de outono
        </div>
      </div>
    </div>
  );
}

function Topbar({
  pathname,
  onMenuClick,
}: {
  pathname: string;
  onMenuClick: () => void;
}) {
  const segments = pathname.split("/").filter(Boolean);
  const crumb =
    segments.length === 0
      ? "Painel"
      : segments
          .map((s) => decodeURIComponent(s))
          .join(" / ");

  return (
    <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-border bg-background/85 backdrop-blur-md px-6 lg:px-12 py-4">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onMenuClick}
      >
        <Menu className="size-5" strokeWidth={1.5} />
      </Button>

      <div className="flex items-baseline gap-3">
        <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
          rota
        </span>
        <span className="font-mono text-body-sm text-muted-foreground">
          /{crumb}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <span className="hidden md:inline font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground">
          local · armazenamento
        </span>
        <span className="size-2 rounded-full bg-success animate-pulse" />
      </div>
    </header>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 800px 600px at 85% -10%, var(--color-accent-muted), transparent 60%), radial-gradient(ellipse 600px 400px at 0% 100%, oklch(0.22 0.008 60 / 0.5), transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[280px] border-r border-border bg-surface/30">
        <SidebarContent />
      </aside>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="left"
          className="w-[300px] p-0 bg-background border-border"
        >
          <SidebarContent onNavigate={() => setSheetOpen(false)} />
        </SheetContent>
        <SheetTrigger className="hidden" />
      </Sheet>

      <div className="lg:pl-[280px]">
        <Topbar pathname={pathname} onMenuClick={() => setSheetOpen(true)} />

        <main
          key={pathname}
          className="px-6 lg:px-12 py-10 lg:py-16 max-w-[1400px] animate-in fade-in slide-in-from-bottom-4 duration-[var(--duration-entry)]"
        >
          {children}
        </main>
      </div>

      <Toaster position="top-right" />
    </div>
  );
}
