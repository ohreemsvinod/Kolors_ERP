import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { ResourcePage, StatusBadge, type Row } from "@/components/erp/ResourcePage";
import { num, shortDate, statusTone } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/quality")({
  head: () => ({
    meta: [
      { title: "Quality — Kolors ERP" },
      { name: "description", content: "Record incoming, in-process and final quality inspections with accept and reject quantities." },
      { property: "og:title", content: "Quality — Kolors ERP" },
      { property: "og:description", content: "Incoming, in-process and final quality inspection records." },
    ],
  }),
  component: QualityPage,
});

function QualityPage() {
  return (
    <AppShell title="Quality" subtitle="IQC, IPQC and FQC inspection records">
      <ResourcePage
        table="quality_inspections"
        entityLabel="Inspection"
        select="*, items(code, name), work_orders(wo_number)"
        orderBy="inspected_on"
        searchKeys={["inspection_number", "inspection_type", "status"]}
        columns={[
          { key: "inspection_number", label: "Inspection No." },
          { key: "inspection_type", label: "Type" },
          { key: "item", label: "Item", render: (r: Row) => r.items?.name ?? "—" },
          { key: "wo", label: "Work Order", render: (r: Row) => r.work_orders?.wo_number ?? "—" },
          { key: "inspected_qty", label: "Inspected", align: "right", render: (r: Row) => num(Number(r.inspected_qty)) },
          { key: "rejected_qty", label: "Rejected", align: "right", render: (r: Row) => num(Number(r.rejected_qty)) },
          { key: "inspected_on", label: "Date", render: (r: Row) => shortDate(r.inspected_on) },
          { key: "status", label: "Status", render: (r: Row) => <StatusBadge value={r.status} tone={statusTone(r.status)} /> },
        ]}
        fields={[
          { name: "inspection_number", label: "Inspection Number", required: true },
          {
            name: "inspection_type",
            label: "Type",
            type: "select",
            defaultValue: "FQC",
            options: ["IQC", "IPQC", "FQC"].map((v) => ({ value: v, label: v })),
          },
          { name: "item_id", label: "Item", lookup: { table: "items", labelKey: "name", secondaryKey: "code" } },
          { name: "work_order_id", label: "Work Order", lookup: { table: "work_orders", labelKey: "wo_number" } },
          { name: "inspected_qty", label: "Inspected Qty", type: "number" },
          { name: "accepted_qty", label: "Accepted Qty", type: "number" },
          { name: "rejected_qty", label: "Rejected Qty", type: "number" },
          { name: "inspected_on", label: "Inspection Date", type: "date" },
          {
            name: "status",
            label: "Status",
            type: "select",
            defaultValue: "pending",
            options: ["pending", "passed", "rejected", "rework"].map((v) => ({ value: v, label: v })),
          },
          { name: "remarks", label: "Remarks", type: "textarea" },
        ]}
      />
    </AppShell>
  );
}
