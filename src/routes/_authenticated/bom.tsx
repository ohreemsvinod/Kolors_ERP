import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { ResourcePage, StatusBadge, type Row } from "@/components/erp/ResourcePage";
import { num, statusTone } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/bom")({
  head: () => ({
    meta: [
      { title: "BOM & MRP — Kolors ERP" },
      { name: "description", content: "Maintain bills of material and component requirements for every finished good." },
      { property: "og:title", content: "BOM & MRP — Kolors ERP" },
      { property: "og:description", content: "Bills of material and component requirement planning." },
    ],
  }),
  component: BomPage,
});

function BomPage() {
  return (
    <AppShell title="BOM & MRP" subtitle="Bills of material and component requirements">
      <ResourcePage
        table="boms"
        entityLabel="BOM"
        select="*, items(code, name)"
        searchKeys={["code", "status"]}
        columns={[
          { key: "code", label: "BOM Code" },
          { key: "item", label: "Finished Good", render: (r: Row) => r.items?.name ?? "—" },
          { key: "output_quantity", label: "Output Qty", align: "right", render: (r: Row) => num(Number(r.output_quantity), 2) },
          { key: "status", label: "Status", render: (r: Row) => <StatusBadge value={r.status} tone={statusTone(r.status)} /> },
        ]}
        fields={[
          { name: "code", label: "BOM Code", required: true },
          { name: "item_id", label: "Finished Good", lookup: { table: "items", labelKey: "name", secondaryKey: "code" }, required: true },
          { name: "output_quantity", label: "Output Quantity", type: "number", defaultValue: 1 },
          {
            name: "status",
            label: "Status",
            type: "select",
            defaultValue: "active",
            options: ["active", "draft", "obsolete"].map((v) => ({ value: v, label: v })),
          },
          { name: "notes", label: "Notes", type: "textarea" },
        ]}
      />

      <h2 className="mb-3 mt-8 font-display text-base font-semibold">Components</h2>
      <ResourcePage
        table="bom_components"
        entityLabel="Component"
        select="*, boms(code), items(code, name, uom)"
        orderBy="id"
        columns={[
          { key: "bom", label: "BOM", render: (r: Row) => r.boms?.code ?? "—" },
          { key: "item", label: "Component", render: (r: Row) => (r.items ? `${r.items.code} · ${r.items.name}` : "—") },
          { key: "quantity", label: "Qty per unit", align: "right", render: (r: Row) => num(Number(r.quantity), 3) },
          { key: "wastage_pct", label: "Wastage %", align: "right", render: (r: Row) => `${num(Number(r.wastage_pct), 2)}%` },
        ]}
        fields={[
          { name: "bom_id", label: "BOM", lookup: { table: "boms", labelKey: "code" }, required: true },
          { name: "item_id", label: "Component Item", lookup: { table: "items", labelKey: "name", secondaryKey: "code" }, required: true },
          { name: "quantity", label: "Quantity per unit", type: "number", required: true },
          { name: "wastage_pct", label: "Wastage %", type: "number", defaultValue: 0 },
        ]}
      />
    </AppShell>
  );
}
