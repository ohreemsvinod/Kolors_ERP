export const inr = (v: number | null | undefined) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    Number(v ?? 0),
  );

export const compactInr = (v: number | null | undefined) => {
  const n = Number(v ?? 0);
  if (Math.abs(n) >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (Math.abs(n) >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return inr(n);
};

export const num = (v: number | null | undefined, digits = 0) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: digits }).format(Number(v ?? 0));

export const shortDate = (v: string | null | undefined) =>
  v ? new Date(v).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" }) : "—";

export const statusTone = (status: string | null | undefined) => {
  const s = (status ?? "").toLowerCase();
  if (["completed", "approved", "paid", "delivered", "passed", "active", "closed"].includes(s))
    return "bg-success/12 text-success border-success/25";
  if (["pending", "planned", "ready", "unpaid", "draft", "hold"].includes(s))
    return "bg-warning/15 text-accent-foreground border-warning/30";
  if (["rejected", "cancelled", "failed", "overdue"].includes(s))
    return "bg-destructive/10 text-destructive border-destructive/25";
  return "bg-primary/10 text-primary border-primary/25";
};

export const nextCode = (prefix: string) =>
  `${prefix}-${Math.floor(1000 + Math.random() * 8999)}`;
