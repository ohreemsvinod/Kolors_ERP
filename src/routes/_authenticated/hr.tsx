import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { ResourcePage, StatusBadge, type Row } from "@/components/erp/ResourcePage";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSession } from "@/hooks/useSession";
import { inr, shortDate, statusTone } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/hr")({
  head: () => ({
    meta: [
      { title: "HR — Kolors ERP" },
      { name: "description", content: "Employee master, departments, salaries and leave requests for the plant team." },
      { property: "og:title", content: "HR — Kolors ERP" },
      { property: "og:description", content: "Employee master and leave management." },
    ],
  }),
  component: HrPage,
});

function HrPage() {
  const { hasAny, loading } = useSession();
  const allowed = hasAny(["admin", "hr"]);

  return (
    <AppShell title="Human Resources" subtitle="Employee master and leave management">
      {!loading && !allowed ? (
        <RestrictedNotice roles="admin or HR" />
      ) : (
        <Tabs defaultValue="employees">
          <TabsList>
            <TabsTrigger value="employees">Employees</TabsTrigger>
            <TabsTrigger value="leave">Leave Requests</TabsTrigger>
          </TabsList>
          <TabsContent value="employees" className="mt-4">
            <ResourcePage
              table="employees"
              entityLabel="Employee"
              orderBy="emp_code"
              ascending
              searchKeys={["emp_code", "full_name", "department", "designation"]}
              columns={[
                { key: "emp_code", label: "Code" },
                { key: "full_name", label: "Name" },
                { key: "department", label: "Department" },
                { key: "designation", label: "Designation" },
                { key: "date_of_joining", label: "Joined", render: (r: Row) => shortDate(r.date_of_joining) },
                { key: "monthly_salary", label: "Monthly Salary", align: "right", render: (r: Row) => inr(r.monthly_salary) },
                { key: "status", label: "Status", render: (r: Row) => <StatusBadge value={r.status} tone={statusTone(r.status)} /> },
              ]}
              fields={[
                { name: "emp_code", label: "Employee Code", required: true },
                { name: "full_name", label: "Full Name", required: true },
                { name: "department", label: "Department" },
                { name: "designation", label: "Designation" },
                { name: "date_of_joining", label: "Date of Joining", type: "date" },
                { name: "monthly_salary", label: "Monthly Salary (₹)", type: "number" },
                { name: "phone", label: "Phone" },
                { name: "email", label: "Email" },
                {
                  name: "status",
                  label: "Status",
                  type: "select",
                  defaultValue: "active",
                  options: ["active", "probation", "notice", "exited"].map((v) => ({ value: v, label: v })),
                },
              ]}
            />
          </TabsContent>
          <TabsContent value="leave" className="mt-4">
            <ResourcePage
              table="leave_requests"
              entityLabel="Leave Request"
              select="*, employees(emp_code, full_name)"
              searchKeys={["leave_type", "status"]}
              columns={[
                { key: "employee", label: "Employee", render: (r: Row) => r.employees?.full_name ?? "—" },
                { key: "leave_type", label: "Type" },
                { key: "from_date", label: "From", render: (r: Row) => shortDate(r.from_date) },
                { key: "to_date", label: "To", render: (r: Row) => shortDate(r.to_date) },
                { key: "days", label: "Days", align: "right" },
                { key: "status", label: "Status", render: (r: Row) => <StatusBadge value={r.status} tone={statusTone(r.status)} /> },
              ]}
              fields={[
                { name: "employee_id", label: "Employee", lookup: { table: "employees", labelKey: "full_name", secondaryKey: "emp_code" }, required: true },
                {
                  name: "leave_type",
                  label: "Leave Type",
                  type: "select",
                  defaultValue: "casual",
                  options: ["casual", "sick", "earned", "unpaid"].map((v) => ({ value: v, label: v })),
                },
                { name: "from_date", label: "From", type: "date", required: true },
                { name: "to_date", label: "To", type: "date", required: true },
                { name: "days", label: "Days", type: "number", defaultValue: 1 },
                { name: "reason", label: "Reason", type: "textarea" },
                {
                  name: "status",
                  label: "Status",
                  type: "select",
                  defaultValue: "pending",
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

export function RestrictedNotice({ roles }: { roles: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-8 text-center">
      <h2 className="font-display text-lg font-semibold">Restricted module</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        This area is limited to the {roles} roles. Ask an administrator to grant you access from Masters → Users &amp; Roles.
      </p>
    </div>
  );
}
