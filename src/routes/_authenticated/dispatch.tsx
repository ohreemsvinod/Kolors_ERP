import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { ResourcePage, StatusBadge, type Row } from "@/components/erp/ResourcePage";
import { shortDate, statusTone } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/dispatch")({
  head: () => ({
    meta: [
      { title: "Dispatch — Kolors ERP" },
      { name: "description", content: "Track dispatches, vehicles, transporters and LR numbers against sales orders." },
      { property: "og:title", content: "Dispatch — Kolors ERP" },
      { property: "og:description", content: "Dispatches, vehicles, transporters and LR tracking." },
    ],
  }),
  component: DispatchPage,
});

function DispatchPage() {
  return (
    <AppShell title="Dispatch" subtitle="Outbound consignments and delivery tracking">
      <ResourcePage
        table="dispatches"
        entityLabel="Dispatch"
        select="*, sales_orders(so_number, customers(name))"
        orderBy="dispatch_date"
        searchKeys={["dispatch_number", "vehicle_number", "transporter", "status"]}
        columns={[
          { key: "dispatch_number", label: "Dispatch No." },
          { key: "so", label: "Sales Order", render: (r: Row) => r.sales_orders?.so_number ?? "—" },
          { key: "customer", label: "Customer", render: (r: Row) => r.sales_orders?.customers?.name ?? "—" },
          { key: "dispatch_date", label: "Date", render: (r: Row) => shortDate(r.dispatch_date) },
          { key: "vehicle_number", label: "Vehicle" },
          { key: "transporter", label: "Transporter" },
          { key: "status", label: "Status", render: (r: Row) => <StatusBadge value={r.status} tone={statusTone(r.status)} /> },
        ]}
        fields={[
          { name: "dispatch_number", label: "Dispatch Number", required: true },
          { name: "sales_order_id", label: "Sales Order", lookup: { table: "sales_orders", labelKey: "so_number" } },
          { name: "dispatch_date", label: "Dispatch Date", type: "date", required: true },
          { name: "vehicle_number", label: "Vehicle Number" },
          { name: "transporter", label: "Transporter" },
          { name: "lr_number", label: "LR Number" },
          {
            name: "status",
            label: "Status",
            type: "select",
            defaultValue: "ready",
            options: ["ready", "in_transit", "delivered", "returned"].map((v) => ({ value: v, label: v })),
          },
          { name: "remarks", label: "Remarks", type: "textarea" },
        ]}
      />
    </AppShell>
  );
}
