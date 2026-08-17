import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { ResourcePage, StatusBadge, type Row } from "@/components/erp/ResourcePage";
import { inr, shortDate, statusTone } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/purchase")({
  head: () => ({
    meta: [
      { title: "Purchase Orders — Kolors ERP" },
      { name: "description", content: "Raise supplier purchase orders and track inbound material schedules." },
      { property: "og:title", content: "Purchase Orders — Kolors ERP" },
      { property: "og:description", content: "Raise supplier purchase orders and track inbound materials." },
    ],
  }),
  component: PurchasePage,
});

function PurchasePage() {
  return (
    <AppShell title="Purchase" subtitle="Supplier orders and inbound material schedule">
      <ResourcePage
        table="purchase_orders"
        entityLabel="Purchase Order"
        select="*, suppliers(name, code)"
        searchKeys={["po_number", "status"]}
        columns={[
          { key: "po_number", label: "PO No." },
          { key: "supplier", label: "Supplier", render: (r: Row) => r.suppliers?.name ?? "—" },
          { key: "order_date", label: "Ordered", render: (r: Row) => shortDate(r.order_date) },
          { key: "expected_date", label: "Expected", render: (r: Row) => shortDate(r.expected_date) },
          { key: "total_amount", label: "Value", align: "right", render: (r: Row) => inr(r.total_amount) },
          { key: "status", label: "Status", render: (r: Row) => <StatusBadge value={r.status} tone={statusTone(r.status)} /> },
        ]}
        fields={[
          { name: "po_number", label: "PO Number", required: true },
          { name: "supplier_id", label: "Supplier", lookup: { table: "suppliers", labelKey: "name", secondaryKey: "code" }, required: true },
          { name: "order_date", label: "Order Date", type: "date", required: true },
          { name: "expected_date", label: "Expected Date", type: "date" },
          { name: "total_amount", label: "PO Value (₹)", type: "number" },
          {
            name: "status",
            label: "Status",
            type: "select",
            defaultValue: "pending",
            options: ["pending", "approved", "partial", "received", "cancelled"].map((v) => ({ value: v, label: v })),
          },
          { name: "notes", label: "Notes", type: "textarea" },
        ]}
      />
    </AppShell>
  );
}
