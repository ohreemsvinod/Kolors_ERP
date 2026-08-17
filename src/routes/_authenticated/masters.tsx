import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { AppShell } from "@/components/erp/AppShell";
import { ResourcePage, StatusBadge, type Row } from "@/components/erp/ResourcePage";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useSession, type AppRole } from "@/hooks/useSession";
import { createErpUser } from "@/lib/users.functions";
import { inr, num, statusTone } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/masters")({
  head: () => ({
    meta: [
      { title: "Masters — Kolors ERP" },
      { name: "description", content: "Maintain customers, suppliers, item masters and user role assignments." },
      { property: "og:title", content: "Masters — Kolors ERP" },
      { property: "og:description", content: "Customers, suppliers, items and user roles." },
    ],
  }),
  component: MastersPage,
});

const ROLES: AppRole[] = ["admin", "manager", "sales", "purchase", "production", "quality", "store", "hr", "finance", "viewer"];

function MastersPage() {
  return (
    <AppShell title="Masters" subtitle="Reference data and user access">
      <Tabs defaultValue="customers">
        <TabsList>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
          <TabsTrigger value="items">Items</TabsTrigger>
          <TabsTrigger value="users">Users &amp; Roles</TabsTrigger>
        </TabsList>

        <TabsContent value="customers" className="mt-4">
          <ResourcePage
            table="customers"
            entityLabel="Customer"
            orderBy="code"
            ascending
            searchKeys={["code", "name", "city"]}
            columns={[
              { key: "code", label: "Code" },
              { key: "name", label: "Name" },
              { key: "contact_person", label: "Contact" },
              { key: "phone", label: "Phone" },
              { key: "city", label: "City" },
              { key: "credit_limit", label: "Credit Limit", align: "right", render: (r: Row) => inr(r.credit_limit) },
              { key: "outstanding", label: "Outstanding", align: "right", render: (r: Row) => inr(r.outstanding) },
            ]}
            fields={[
              { name: "code", label: "Customer Code", required: true },
              { name: "name", label: "Name", required: true },
              { name: "contact_person", label: "Contact Person" },
              { name: "phone", label: "Phone" },
              { name: "email", label: "Email" },
              { name: "gstin", label: "GSTIN" },
              { name: "city", label: "City" },
              { name: "state", label: "State" },
              { name: "credit_limit", label: "Credit Limit (₹)", type: "number", defaultValue: 0 },
              { name: "outstanding", label: "Outstanding (₹)", type: "number", defaultValue: 0 },
            ]}
          />
        </TabsContent>

        <TabsContent value="suppliers" className="mt-4">
          <ResourcePage
            table="suppliers"
            entityLabel="Supplier"
            orderBy="code"
            ascending
            searchKeys={["code", "name", "city"]}
            columns={[
              { key: "code", label: "Code" },
              { key: "name", label: "Name" },
              { key: "contact_person", label: "Contact" },
              { key: "phone", label: "Phone" },
              { key: "city", label: "City" },
              { key: "payment_terms", label: "Terms" },
            ]}
            fields={[
              { name: "code", label: "Supplier Code", required: true },
              { name: "name", label: "Name", required: true },
              { name: "contact_person", label: "Contact Person" },
              { name: "phone", label: "Phone" },
              { name: "email", label: "Email" },
              { name: "gstin", label: "GSTIN" },
              { name: "city", label: "City" },
              { name: "state", label: "State" },
              { name: "payment_terms", label: "Payment Terms" },
            ]}
          />
        </TabsContent>

        <TabsContent value="items" className="mt-4">
          <ResourcePage
            table="items"
            entityLabel="Item"
            orderBy="code"
            ascending
            searchKeys={["code", "name", "category"]}
            columns={[
              { key: "code", label: "Code" },
              { key: "name", label: "Name" },
              { key: "category", label: "Category" },
              { key: "uom", label: "UOM" },
              { key: "rate", label: "Rate", align: "right", render: (r: Row) => inr(r.rate) },
              { key: "current_stock", label: "Stock", align: "right", render: (r: Row) => num(Number(r.current_stock), 2) },
              { key: "reorder_level", label: "Reorder", align: "right", render: (r: Row) => num(Number(r.reorder_level), 2) },
            ]}
            fields={[
              { name: "code", label: "Item Code", required: true },
              { name: "name", label: "Item Name", required: true },
              {
                name: "category",
                label: "Category",
                type: "select",
                defaultValue: "finished_good",
                options: ["finished_good", "raw_material", "packaging", "consumable"].map((v) => ({ value: v, label: v })),
              },
              { name: "uom", label: "Unit of Measure", defaultValue: "NOS" },
              { name: "hsn_code", label: "HSN Code" },
              { name: "rate", label: "Rate (₹)", type: "number", defaultValue: 0 },
              { name: "current_stock", label: "Current Stock", type: "number", defaultValue: 0 },
              { name: "reorder_level", label: "Reorder Level", type: "number", defaultValue: 0 },
            ]}
          />
        </TabsContent>

        <TabsContent value="users" className="mt-4">
          <UserRoles />
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

function UserRoles() {
  const { isAdmin } = useSession();
  const qc = useQueryClient();

function CreateUserDialog({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roles, setRoles] = useState<AppRole[]>(["viewer"]);
  const create = useServerFn(createErpUser);

  const submit = useMutation({
    mutationFn: async () => create({ data: { fullName, email, password, roles } }),
    onSuccess: () => {
      toast.success(`${email} created`);
      setOpen(false);
      setFullName("");
      setEmail("");
      setPassword("");
      setRoles(["viewer"]);
      onCreated();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">New user</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create user</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="cu-name">Full name</Label>
            <Input id="cu-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cu-email">Email</Label>
            <Input id="cu-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cu-pass">Temporary password</Label>
            <Input id="cu-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <p className="text-xs text-muted-foreground">Minimum 8 characters — share it with the user to sign in.</p>
          </div>
          <div className="space-y-1.5">
            <Label>Roles</Label>
            <div className="flex flex-wrap gap-2">
              {ROLES.map((role) => {
                const has = roles.includes(role);
                return (
                  <Button
                    key={role}
                    type="button"
                    size="sm"
                    variant={has ? "default" : "outline"}
                    onClick={() => setRoles((prev) => (has ? prev.filter((r) => r !== role) : [...prev, role]))}
                  >
                    {role}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={() => submit.mutate()}
            disabled={submit.isPending || !email || password.length < 8 || !fullName}
          >
            {submit.isPending ? "Creating…" : "Create user"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

  const users = useQuery({
    queryKey: ["profiles-roles"],
    queryFn: async () => {
      const [{ data: profiles }, { data: roles }] = await Promise.all([
        supabase.from("profiles").select("*").order("full_name"),
        supabase.from("user_roles").select("user_id, role"),
      ]);
      return (profiles ?? []).map((p) => ({
        ...p,
        roles: (roles ?? []).filter((r) => r.user_id === p.id).map((r) => r.role as AppRole),
      }));
    },
  });

  const toggle = useMutation({
    mutationFn: async ({ userId, role, has }: { userId: string; role: AppRole; has: boolean }) => {
      const res = has
        ? await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role)
        : await supabase.from("user_roles").insert({ user_id: userId, role });
      if (res.error) throw res.error;
    },
    onSuccess: () => {
      toast.success("Roles updated");
      qc.invalidateQueries({ queryKey: ["profiles-roles"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {isAdmin
            ? "Create users and assign roles to control which modules they can open. New sign-ups start as viewers."
            : "Only administrators can create users or change role assignments."}
        </p>
        {isAdmin && <CreateUserDialog onCreated={() => qc.invalidateQueries({ queryKey: ["profiles-roles"] })} />}
      </div>
      <div className="space-y-3">
        {(users.data ?? []).map((u) => (
          <div key={u.id} className="rounded-lg border border-border bg-card p-4">
            <div className="flex flex-wrap items-baseline gap-2">
              <p className="font-medium">{u.full_name || u.email}</p>
              <p className="text-xs text-muted-foreground">{u.email}</p>
              {!u.is_active && <StatusBadge value="inactive" tone={statusTone("cancelled")} />}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {ROLES.map((role) => {
                const has = u.roles.includes(role);
                return (
                  <Button
                    key={role}
                    size="sm"
                    variant={has ? "default" : "outline"}
                    disabled={!isAdmin || toggle.isPending}
                    onClick={() => toggle.mutate({ userId: u.id, role, has })}
                  >
                    {role}
                  </Button>
                );
              })}
            </div>
          </div>
        ))}
        {users.data?.length === 0 && (
          <p className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No users yet.
          </p>
        )}
      </div>
    </div>
  );
}
