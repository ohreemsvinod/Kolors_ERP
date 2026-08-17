import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { ResourcePage, StatusBadge, type Row } from "@/components/erp/ResourcePage";
import { RestrictedNotice } from "./hr";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSession } from "@/hooks/useSession";
import { inr, shortDate, statusTone } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/finance")({
  head: () => ({
    meta: [
      { title: "Finance — Kolors ERP" },
      { name: "description", content: "Customer invoices, receipts and payments, and operating expenses in one ledger view." },
      { property: "og:title", content: "Finance — Kolors ERP" },
      { property: "og:description", content: "Invoices, payments and expenses." },
    ],
  }),
  component: FinancePage,
});

function FinancePage() {
  const { hasAny, loading } = useSession();
  const allowed = hasAny(["admin", "finance", "manager"]);

  return (
    <AppShell title="Finance" subtitle="Invoices, receipts and expenses">
      {!loading && !allowed ? (
        <RestrictedNotice roles="admin, finance or manager" />
      ) : (
        <Tabs defaultValue="invoices">
          <TabsList>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
          </TabsList>

          <TabsContent value="invoices" className="mt-4">
            <ResourcePage
              table="invoices"
              entityLabel="Invoice"
              select="*, customers(name)"
              orderBy="invoice_date"
              searchKeys={["invoice_number", "status"]}
              columns={[
                { key: "invoice_number", label: "Invoice No." },
                { key: "customer", label: "Customer", render: (r: Row) => r.customers?.name ?? "—" },
                { key: "invoice_date", label: "Date", render: (r: Row) => shortDate(r.invoice_date) },
                { key: "due_date", label: "Due", render: (r: Row) => shortDate(r.due_date) },
                { key: "total_amount", label: "Total", align: "right", render: (r: Row) => inr(r.total_amount) },
                { key: "paid_amount", label: "Paid", align: "right", render: (r: Row) => inr(r.paid_amount) },
                { key: "status", label: "Status", render: (r: Row) => <StatusBadge value={r.status} tone={statusTone(r.status)} /> },
              ]}
              fields={[
                { name: "invoice_number", label: "Invoice Number", required: true },
                { name: "customer_id", label: "Customer", lookup: { table: "customers", labelKey: "name", secondaryKey: "code" }, required: true },
                { name: "sales_order_id", label: "Sales Order", lookup: { table: "sales_orders", labelKey: "so_number" } },
                { name: "invoice_date", label: "Invoice Date", type: "date", required: true },
                { name: "due_date", label: "Due Date", type: "date" },
                { name: "amount", label: "Taxable Amount (₹)", type: "number" },
                { name: "tax_amount", label: "GST (₹)", type: "number" },
                { name: "total_amount", label: "Invoice Total (₹)", type: "number" },
                { name: "paid_amount", label: "Paid Amount (₹)", type: "number", defaultValue: 0 },
                {
                  name: "status",
                  label: "Status",
                  type: "select",
                  defaultValue: "unpaid",
                  options: ["unpaid", "partial", "paid", "overdue", "cancelled"].map((v) => ({ value: v, label: v })),
                },
              ]}
            />
          </TabsContent>

          <TabsContent value="payments" className="mt-4">
            <ResourcePage
              table="payments"
              entityLabel="Payment"
              select="*, invoices(invoice_number)"
              orderBy="payment_date"
              searchKeys={["payment_number", "party_name", "direction"]}
              columns={[
                { key: "payment_number", label: "Voucher No." },
                { key: "direction", label: "Type" },
                { key: "party_name", label: "Party" },
                { key: "invoice", label: "Invoice", render: (r: Row) => r.invoices?.invoice_number ?? "—" },
                { key: "payment_date", label: "Date", render: (r: Row) => shortDate(r.payment_date) },
                { key: "mode", label: "Mode" },
                { key: "amount", label: "Amount", align: "right", render: (r: Row) => inr(r.amount) },
              ]}
              fields={[
                { name: "payment_number", label: "Voucher Number", required: true },
                {
                  name: "direction",
                  label: "Type",
                  type: "select",
                  defaultValue: "receipt",
                  options: [{ value: "receipt", label: "Receipt (money in)" }, { value: "payment", label: "Payment (money out)" }],
                },
                { name: "party_name", label: "Party Name", required: true },
                { name: "invoice_id", label: "Against Invoice", lookup: { table: "invoices", labelKey: "invoice_number" } },
                { name: "amount", label: "Amount (₹)", type: "number", required: true },
                {
                  name: "mode",
                  label: "Mode",
                  type: "select",
                  defaultValue: "bank",
                  options: ["bank", "cash", "upi", "cheque", "neft"].map((v) => ({ value: v, label: v })),
                },
                { name: "payment_date", label: "Payment Date", type: "date", required: true },
                { name: "notes", label: "Notes", type: "textarea" },
              ]}
            />
          </TabsContent>

          <TabsContent value="expenses" className="mt-4">
            <ResourcePage
              table="expenses"
              entityLabel="Expense"
              orderBy="expense_date"
              searchKeys={["category", "description", "paid_to"]}
              columns={[
                { key: "expense_date", label: "Date", render: (r: Row) => shortDate(r.expense_date) },
                { key: "category", label: "Category" },
                { key: "description", label: "Description" },
                { key: "paid_to", label: "Paid To" },
                { key: "amount", label: "Amount", align: "right", render: (r: Row) => inr(r.amount) },
                { key: "status", label: "Status", render: (r: Row) => <StatusBadge value={r.status} tone={statusTone(r.status)} /> },
              ]}
              fields={[
                { name: "expense_date", label: "Date", type: "date", required: true },
                {
                  name: "category",
                  label: "Category",
                  type: "select",
                  defaultValue: "general",
                  options: ["general", "utilities", "freight", "maintenance", "salary", "marketing"].map((v) => ({ value: v, label: v })),
                },
                { name: "description", label: "Description", span: 2 },
                { name: "paid_to", label: "Paid To" },
                { name: "amount", label: "Amount (₹)", type: "number", required: true },
                {
                  name: "status",
                  label: "Status",
                  type: "select",
                  defaultValue: "approved",
                  options: ["pending", "approved", "rejected"].map((v) => ({ value: v, label: v })),
                },
              ]}
            />
          </TabsContent>
        </Tabs>
      )}
    </AppShell>
  );
}
