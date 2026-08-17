import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard, ShoppingCart, Truck, PackageSearch, ClipboardList, Factory,
  ShieldCheck, Send, Users, Wallet, BarChart3, Settings, LogOut, Menu, X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/sales", label: "Sales", icon: ShoppingCart },
  { to: "/purchase", label: "Purchase", icon: Truck },
  { to: "/inventory", label: "Inventory", icon: PackageSearch },
  { to: "/bom", label: "BOM & MRP", icon: ClipboardList },
  { to: "/production", label: "Production", icon: Factory },
  { to: "/quality", label: "Quality", icon: ShieldCheck },
  { to: "/dispatch", label: "Dispatch", icon: Send },
  { to: "/hr", label: "HR", icon: Users },
  { to: "/finance", label: "Finance", icon: Wallet },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/masters", label: "Masters", icon: Settings },
] as const;

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { user, roles } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-5">
          <div className="grid size-9 place-items-center rounded-md bg-sidebar-primary font-display text-sm font-bold text-sidebar-primary-foreground">
            KI
          </div>
          <div className="leading-tight">
            <p className="font-display text-sm font-semibold text-sidebar-accent-foreground">Kolors Industries</p>
            <p className="text-[11px] uppercase tracking-widest opacity-60">Manufacturing ERP</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="size-4" />
          </button>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                    : "opacity-75 hover:bg-sidebar-accent/60 hover:opacity-100",
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-sidebar-border px-4 py-4 text-xs">
          <p className="truncate font-medium text-sidebar-accent-foreground">{user?.email}</p>
          <p className="mt-0.5 truncate opacity-60">{roles.join(", ") || "no role assigned"}</p>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-foreground/40 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-border bg-card/85 px-5 py-4 backdrop-blur">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-display text-xl font-semibold">{title}</h1>
            {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          <div className="ml-auto flex items-center gap-2">
            {actions}
            <button
              onClick={signOut}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted"
            >
              <LogOut className="size-4" /> Sign out
            </button>
          </div>
        </header>
        <main className="flex-1 p-5">{children}</main>
        <footer className="border-t border-border px-5 py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Kolors Industries · Powered by Ohreems
        </footer>
      </div>
    </div>
  );
}
