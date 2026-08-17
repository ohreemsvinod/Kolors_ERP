import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { ResourcePage, StatusBadge, type Row } from "@/components/erp/ResourcePage";
import { inr, shortDate, statusTone } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/sales")({
  head: () => ({
    meta: [
      { title: "Sales Orders — Kolors ERP" },
      { name: "description", content: "Create and track customer sales orders, values and delivery commitments." },
      { property: "og:title", content: "Sales Orders — Kolors ERP" },
      { property: "og:description", content: "Create and track customer sales orders and delivery commitments." },
    ],
  }),
  component: SalesPage,
});

function SalesPage() {
  return (
    <AppShell title="Sales" subtitle="Customer order book and delivery commitments">
      <ResourcePage
        table="sales_orders"
        entityLabel="Sales Order"
        select="*, customers(name, code)"
        searchKeys={["so_number", "status"]}
        columns={[
          { key: "so_number", label: "SO No." },
          { key: "customer", label: "Customer", render: (r: Row) => r.customers?.name ?? "—" },
          { key: "order_date", label: "Order Date", render: (r: Row) => shortDate(r.order_date) },
          { key: "delivery_date", label: "Delivery", render: (r: Row) => shortDate(r.delivery_date) },
          { key: "total_amount", label: "Value", align: "right", render: (r: Row) => inr(r.total_amount) },
          {
            key: "status",
            label: "Status",
            render: (r: Row) => <StatusBadge value={r.status} tone={statusTone(r.status)} />,
          },
        ]}
        fields={[
          { name: "so_number", label: "SO Number", required: true },
          { name: "customer_id", label: "Customer", lookup: { table: "customers", labelKey: "name", secondaryKey: "code" }, required: true },
          { name: "order_date", label: "Order Date", type: "date", required: true },
          { name: "delivery_date", label: "Delivery Date", type: "date" },
          { name: "total_amount", label: "Order Value (₹)", type: "number" },
          {
            name: "status",
            label: "Status",
            type: "select",
            defaultValue: "pending",
            options: ["pending", "confirmed", "production", "ready", "completed", "cancelled"].map((v) => ({ value: v, label: v })),
          },
          { name: "notes", label: "Notes", type: "textarea" },
        ]}
      />
    </AppShell>
  );
}
