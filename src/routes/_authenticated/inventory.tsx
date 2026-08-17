import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/erp/AppShell";
import { ResourcePage, type Row } from "@/components/erp/ResourcePage";
import { supabase } from "@/integrations/supabase/client";
import { compactInr, num, shortDate } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory — Kolors ERP" },
      { name: "description", content: "Stock ledger, reorder alerts and inventory valuation across all item categories." },
      { property: "og:title", content: "Inventory — Kolors ERP" },
      { property: "og:description", content: "Stock ledger, reorder alerts and inventory valuation." },
    ],
  }),
  component: InventoryPage,
});

function InventoryPage() {
  const items = useQuery({
    queryKey: ["items"],
    queryFn: async () => {
      const { data, error } = await supabase.from("items").select("*").order("code");
      if (error) throw error;
      return data;
    },
  });

  const stockValue = (items.data ?? []).reduce((s, i) => s + Number(i.current_stock) * Number(i.rate), 0);
  const belowReorder = (items.data ?? []).filter((i) => Number(i.current_stock) < Number(i.reorder_level));

  return (
    <AppShell title="Inventory" subtitle="Stock position, reorder alerts and movements">
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Inventory value" value={compactInr(stockValue)} />
        <Stat label="Item codes" value={num(items.data?.length ?? 0)} />
        <Stat label="Below reorder level" value={num(belowReorder.length)} tone="text-destructive" />
      </div>

      {belowReorder.length > 0 && (
        <div className="mb-6 rounded-lg border border-destructive/25 bg-destructive/5 p-4">
          <p className="text-sm font-medium text-destructive">Reorder required</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {belowReorder.map((i) => (
              <li key={i.id}>
                {i.code} · {i.name} — {num(Number(i.current_stock))} {i.uom} in stock (level {num(Number(i.reorder_level))})
              </li>
            ))}
          </ul>
        </div>
      )}

      <h2 className="mb-3 font-display text-base font-semibold">Stock movements</h2>
      <ResourcePage
        table="stock_movements"
        entityLabel="Movement"
        select="*, items(code, name, uom)"
        orderBy="moved_at"
        searchKeys={["reference", "movement_type"]}
        columns={[
          { key: "moved_at", label: "Date", render: (r: Row) => shortDate(r.moved_at) },
          { key: "item", label: "Item", render: (r: Row) => (r.items ? `${r.items.code} · ${r.items.name}` : "—") },
          { key: "movement_type", label: "Type" },
          { key: "quantity", label: "Qty", align: "right", render: (r: Row) => num(Number(r.quantity), 3) },
          { key: "reference", label: "Reference" },
        ]}
        fields={[
          { name: "item_id", label: "Item", lookup: { table: "items", labelKey: "name", secondaryKey: "code" }, required: true },
          {
            name: "movement_type",
            label: "Movement Type",
            type: "select",
            defaultValue: "in",
            options: ["in", "out", "adjustment"].map((v) => ({ value: v, label: v })),
          },
          { name: "quantity", label: "Quantity", type: "number", required: true },
          { name: "reference", label: "Reference (GRN / WO / DC)" },
          { name: "notes", label: "Notes", type: "textarea" },
        ]}
      />
    </AppShell>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`mt-1 font-display text-2xl font-semibold ${tone ?? ""}`}>{value}</p>
    </div>
  );
}
