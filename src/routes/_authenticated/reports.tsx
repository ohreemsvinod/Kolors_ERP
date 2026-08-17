import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/erp/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { compactInr, inr, num } from "@/lib/erp";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/reports")({
  head: () => ({
    meta: [
      { title: "Reports — Kolors ERP" },
      { name: "description", content: "Cross-module operating reports: customer order value, stock valuation and production output." },
      { property: "og:title", content: "Reports — Kolors ERP" },
      { property: "og:description", content: "Customer order value, stock valuation and production output." },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const q = useQuery({
    queryKey: ["reports"],
    queryFn: async () => {
      const [orders, items, wos] = await Promise.all([
        supabase.from("sales_orders").select("total_amount, status, customers(name)"),
        supabase.from("items").select("code, name, category, current_stock, rate, uom"),
        supabase.from("work_orders").select("planned_quantity, produced_quantity, status, items(name)"),
      ]);
      return { orders: orders.data ?? [], items: items.data ?? [], wos: wos.data ?? [] };
    },
  });

  const byCustomer = Object.entries(
    (q.data?.orders ?? []).reduce<Record<string, number>>((acc, o) => {
      const name = (o.customers as { name?: string } | null)?.name ?? "Unassigned";
      acc[name] = (acc[name] ?? 0) + Number(o.total_amount);
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const byCategory = Object.entries(
    (q.data?.items ?? []).reduce<Record<string, number>>((acc, i) => {
      acc[i.category] = (acc[i.category] ?? 0) + Number(i.current_stock) * Number(i.rate);
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const production = (q.data?.wos ?? []).map((w) => ({
    name: (w.items as { name?: string } | null)?.name ?? "—",
    planned: Number(w.planned_quantity),
    produced: Number(w.produced_quantity),
    status: w.status,
  }));

  return (
    <AppShell title="Reports" subtitle="Operating analytics across modules">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Order value by customer">
          <SimpleTable
            head={["Customer", "Order value"]}
            rows={byCustomer.map(([name, value]) => [name, inr(value)])}
          />
        </Card>
        <Card title="Stock valuation by category">
          <SimpleTable
            head={["Category", "Value"]}
            rows={byCategory.map(([name, value]) => [name.replace("_", " "), compactInr(value)])}
          />
        </Card>
        <Card title="Production output" className="lg:col-span-2">
          <SimpleTable
            head={["Product", "Planned", "Produced", "Achievement", "Status"]}
            rows={production.map((p) => [
              p.name,
              num(p.planned),
              num(p.produced),
              `${p.planned ? ((p.produced / p.planned) * 100).toFixed(0) : 0}%`,
              p.status,
            ])}
          />
        </Card>
      </div>
    </AppShell>
  );
}

function Card({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-border bg-card p-5 ${className ?? ""}`}>
      <h2 className="mb-3 font-display text-sm font-semibold">{title}</h2>
      {children}
    </div>
  );
}

function SimpleTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  if (rows.length === 0) return <p className="py-8 text-center text-sm text-muted-foreground">No data yet.</p>;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {head.map((h, i) => (
            <TableHead key={h} className={i > 0 ? "text-right" : ""}>{h}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r, i) => (
          <TableRow key={i}>
            {r.map((c, j) => (
              <TableCell key={j} className={j > 0 ? "text-right tabular-nums" : ""}>{c}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
