import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { ResourcePage, StatusBadge, type Row } from "@/components/erp/ResourcePage";
import { num, shortDate, statusTone } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/production")({
  head: () => ({
    meta: [
      { title: "Production — Kolors ERP" },
      { name: "description", content: "Plan and monitor work orders, planned versus produced quantities and priorities." },
      { property: "og:title", content: "Production — Kolors ERP" },
      { property: "og:description", content: "Work orders, plan versus produced quantities and priorities." },
    ],
  }),
  component: ProductionPage,
});

function ProductionPage() {
  return (
    <AppShell title="Production" subtitle="Work orders and shop-floor progress">
      <ResourcePage
        table="work_orders"
        entityLabel="Work Order"
        select="*, items(code, name), boms(code)"
        searchKeys={["wo_number", "status", "priority"]}
        columns={[
          { key: "wo_number", label: "WO No." },
          { key: "item", label: "Product", render: (r: Row) => r.items?.name ?? "—" },
          { key: "planned_quantity", label: "Planned", align: "right", render: (r: Row) => num(Number(r.planned_quantity)) },
          { key: "produced_quantity", label: "Produced", align: "right", render: (r: Row) => num(Number(r.produced_quantity)) },
          {
            key: "progress",
            label: "Progress",
            align: "right",
            render: (r: Row) => {
              const p = Number(r.planned_quantity) ? (Number(r.produced_quantity) / Number(r.planned_quantity)) * 100 : 0;
              return `${p.toFixed(0)}%`;
            },
          },
          { key: "start_date", label: "Start", render: (r: Row) => shortDate(r.start_date) },
          { key: "status", label: "Status", render: (r: Row) => <StatusBadge value={r.status} tone={statusTone(r.status)} /> },
        ]}
        fields={[
          { name: "wo_number", label: "WO Number", required: true },
          { name: "item_id", label: "Product", lookup: { table: "items", labelKey: "name", secondaryKey: "code" }, required: true },
          { name: "bom_id", label: "BOM", lookup: { table: "boms", labelKey: "code" } },
          { name: "planned_quantity", label: "Planned Qty", type: "number", required: true },
          { name: "produced_quantity", label: "Produced Qty", type: "number", defaultValue: 0 },
          { name: "start_date", label: "Start Date", type: "date" },
          { name: "end_date", label: "End Date", type: "date" },
          {
            name: "priority",
            label: "Priority",
            type: "select",
            defaultValue: "normal",
            options: ["low", "normal", "high", "urgent"].map((v) => ({ value: v, label: v })),
          },
          {
            name: "status",
            label: "Status",
            type: "select",
            defaultValue: "planned",
            options: ["planned", "in_progress", "hold", "completed", "cancelled"].map((v) => ({ value: v, label: v })),
          },
        ]}
      />
    </AppShell>
  );
}
