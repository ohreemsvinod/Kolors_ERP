import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShoppingCart, Truck, PackageSearch, ClipboardList, Factory, ShieldCheck, Send, Users, Wallet, BarChart3,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kolors Industries ERP — Manufacturing Operations Platform" },
      {
        name: "description",
        content:
          "Manufacturing ERP for sales, purchase, inventory, BOM & MRP, production, quality, dispatch, HR and finance — built for 100 users with role-based access.",
      },
      { property: "og:title", content: "Kolors Industries ERP — Manufacturing Operations Platform" },
      {
        property: "og:description",
        content: "Run sales, procurement, production, quality, dispatch, HR and finance from one workspace.",
      },
    ],
  }),
  component: Landing,
});

const MODULES = [
  { icon: ShoppingCart, name: "Sales", copy: "Orders, customers and order-book status." },
  { icon: Truck, name: "Purchase", copy: "Supplier POs and inbound schedules." },
  { icon: PackageSearch, name: "Inventory", copy: "Stock ledger, reorder levels, valuation." },
  { icon: ClipboardList, name: "BOM & MRP", copy: "Bills of material and component planning." },
  { icon: Factory, name: "Production", copy: "Work orders, plan vs produced, priorities." },
  { icon: ShieldCheck, name: "Quality", copy: "IQC, IPQC and FQC inspection records." },
  { icon: Send, name: "Dispatch", copy: "Vehicles, LR numbers and delivery status." },
  { icon: Users, name: "HR", copy: "Employee master and leave requests." },
  { icon: Wallet, name: "Finance", copy: "Invoices, payments, receivables and expenses." },
  { icon: BarChart3, name: "Reports", copy: "Cross-module operating analytics." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center gap-3 px-6 py-6">
        <div className="grid size-9 place-items-center rounded-md bg-primary font-display text-sm font-bold text-primary-foreground">
          KI
        </div>
        <div className="leading-tight">
          <p className="font-display text-sm font-semibold">Kolors Industries</p>
          <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Manufacturing ERP</p>
        </div>
        <Link
          to="/auth"
          className="ml-auto rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Sign in
        </Link>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-12 pt-10">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Built for 100 users</p>
        <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[1.05]">
          The plant floor, the order book and the ledger — in one system.
        </h1>
        <p className="mt-5 max-w-2xl text-muted-foreground">
          A role-based manufacturing ERP covering sales through dispatch, with HR and finance alongside. Every record
          is stored securely and visible only to the teams that should see it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/auth"
            className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Enter the workspace
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
          {MODULES.map(({ icon: Icon, name, copy }) => (
            <div key={name} className="bg-card p-5">
              <Icon className="size-5 text-primary" />
              <h2 className="mt-3 font-display text-sm font-semibold">{name}</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border px-6 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Kolors Industries · Powered by Ohreems
      </footer>
    </div>
  );
}
