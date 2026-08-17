import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Row = any;

export type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "select";
  options?: { value: string; label: string }[];
  lookup?: { table: string; labelKey: string; secondaryKey?: string };
  required?: boolean;
  defaultValue?: string | number;
  span?: 1 | 2;
};

export type Column = {
  key: string;
  label: string;
  render?: (row: Row) => React.ReactNode;
  align?: "left" | "right";
};

const db = supabase as any;

export function ResourcePage({
  table,
  select = "*",
  orderBy = "created_at",
  ascending = false,
  columns,
  fields,
  entityLabel,
  searchKeys = [],
  extraRowActions,
}: {
  table: string;
  select?: string;
  orderBy?: string;
  ascending?: boolean;
  columns: Column[];
  fields: Field[];
  entityLabel: string;
  searchKeys?: string[];
  extraRowActions?: (row: Row) => React.ReactNode;
}) {
  const qc = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<Row>({});
  const [q, setQ] = useState("");

  const list = useQuery({
    queryKey: [table, select, orderBy],
    queryFn: async () => {
      const { data, error } = await db.from(table).select(select).order(orderBy, { ascending });
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });

  const lookupFields = fields.filter((f) => f.lookup);
  const lookups = useQuery({
    queryKey: ["lookups", table, lookupFields.map((f) => f.lookup!.table).join(",")],
    enabled: lookupFields.length > 0,
    queryFn: async () => {
      const out: Record<string, { value: string; label: string }[]> = {};
      for (const f of lookupFields) {
        const l = f.lookup!;
        const cols = ["id", l.labelKey, l.secondaryKey].filter(Boolean).join(",");
        const { data } = await db.from(l.table).select(cols).limit(500);
        out[f.name] = (data ?? []).map((r: Row) => ({
          value: r.id,
          label: l.secondaryKey ? `${r[l.secondaryKey]} — ${r[l.labelKey]}` : r[l.labelKey],
        }));
      }
      return out;
    },
  });

  const save = useMutation({
    mutationFn: async (payload: Row) => {
      const clean: Row = {};
      for (const f of fields) {
        const v = payload[f.name];
        clean[f.name] = v === "" || v === undefined ? null : f.type === "number" ? Number(v) : v;
      }
      const res = editing
        ? await db.from(table).update(clean).eq("id", editing.id)
        : await db.from(table).insert(clean);
      if (res.error) throw res.error;
    },
    onSuccess: () => {
      toast.success(editing ? `${entityLabel} updated` : `${entityLabel} created`);
      setDialogOpen(false);
      qc.invalidateQueries({ queryKey: [table] });
    },
    onError: (e: any) => toast.error(e.message ?? "Could not save record"),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.from(table).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(`${entityLabel} deleted`);
      qc.invalidateQueries({ queryKey: [table] });
    },
    onError: (e: any) => toast.error(e.message ?? "Could not delete record"),
  });

  function openNew() {
    setEditing(null);
    setForm(Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? ""])));
    setDialogOpen(true);
  }

  function openEdit(row: Row) {
    setEditing(row);
    setForm(Object.fromEntries(fields.map((f) => [f.name, row[f.name] ?? ""])));
    setDialogOpen(true);
  }

  const rows = useMemo(() => {
    const data = list.data ?? [];
    if (!q.trim() || searchKeys.length === 0) return data;
    const needle = q.toLowerCase();
    return data.filter((r) => searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(needle)));
  }, [list.data, q, searchKeys]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {searchKeys.length > 0 && (
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="pl-9" />
          </div>
        )}
        <Button className="ml-auto" onClick={openNew}>
          <Plus className="size-4" /> New {entityLabel}
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/60">
              {columns.map((c) => (
                <TableHead key={c.key} className={c.align === "right" ? "text-right" : ""}>
                  {c.label}
                </TableHead>
              ))}
              <TableHead className="w-24 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.isLoading && (
              <TableRow>
                <TableCell colSpan={columns.length + 1} className="py-10 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            )}
            {!list.isLoading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + 1} className="py-10 text-center text-muted-foreground">
                  No records yet. Create the first {entityLabel.toLowerCase()}.
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <TableRow key={row.id}>
                {columns.map((c) => (
                  <TableCell key={c.key} className={c.align === "right" ? "text-right tabular-nums" : ""}>
                    {c.render ? c.render(row) : (row[c.key] ?? "—")}
                  </TableCell>
                ))}
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {extraRowActions?.(row)}
                    <Button variant="ghost" size="icon" onClick={() => openEdit(row)} aria-label="Edit">
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => remove.mutate(row.id)}
                      aria-label="Delete"
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit ${entityLabel}` : `New ${entityLabel}`}
            </DialogTitle>
          </DialogHeader>
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate(form);
            }}
          >
            {fields.map((f) => {
              const options = f.lookup ? (lookups.data?.[f.name] ?? []) : (f.options ?? []);
              return (
                <div key={f.name} className={f.span === 2 || f.type === "textarea" ? "sm:col-span-2" : ""}>
                  <Label htmlFor={f.name} className="mb-1.5 block text-xs uppercase tracking-wide text-muted-foreground">
                    {f.label}
                  </Label>
                  {f.type === "textarea" ? (
                    <Textarea
                      id={f.name}
                      value={form[f.name] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                    />
                  ) : f.type === "select" || f.lookup ? (
                    <select
                      id={f.name}
                      required={f.required}
                      value={form[f.name] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="">Select…</option>
                      {options.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      id={f.name}
                      type={f.type ?? "text"}
                      step={f.type === "number" ? "any" : undefined}
                      required={f.required}
                      value={form[f.name] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                    />
                  )}
                </div>
              );
            })}
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function StatusBadge({ value, tone }: { value: string; tone: string }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${tone}`}>
      {value || "—"}
    </span>
  );
}
