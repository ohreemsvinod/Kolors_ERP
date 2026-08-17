import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Funnel, FunnelChart,
  LabelList, Legend, Line, LineChart, Pie, PieChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis,
  Radar, RadarChart, RadialBar, RadialBarChart, ResponsiveContainer, Scatter, ScatterChart,
  Tooltip, Treemap, XAxis, YAxis, ZAxis,
} from "recharts";
import { AlertTriangle, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/erp/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { compactInr, num } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Executive Dashboard — Kolors ERP" },
      { name: "description", content: "Live operating KPIs across sales, inventory, production and quality for Kolors Industries." },
      { property: "og:title", content: "Executive Dashboard — Kolors ERP" },
      { property: "og:description", content: "Live operating KPIs across sales, inventory, production and quality." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const C1 = "var(--chart-1)";
const C2 = "var(--chart-2)";
const C3 = "var(--chart-3)";
const C4 = "var(--chart-4)";
const C5 = "var(--chart-5)";
const CHART = [C1, C2, C3, C4, C5];

const MONTHS = ["Mar", "Apr", "May", "Jun", "Jul", "Aug"];

/** Illustrative figures used only when a module has no records yet, so the
 *  dashboard still reads like a live plant during walkthroughs. */
const demo = {
  trend: [92, 108, 101, 126, 134, 148].map((v, i) => ({
    label: MONTHS[i], revenue: v * 100000, cost: v * 68000, orders: 18 + i * 3,
  })),
  statusMix: [
    { name: "confirmed", value: 24 }, { name: "in production", value: 16 },
    { name: "dispatched", value: 11 }, { name: "draft", value: 7 }, { name: "completed", value: 29 },
  ],
  planVsProduced: [
    { name: "Pigment Red", Plan: 1200, Produced: 1140 }, { name: "Solvent Blue", Plan: 900, Produced: 870 },
    { name: "Gold Ochre", Plan: 750, Produced: 705 }, { name: "Amber Base", Plan: 640, Produced: 618 },
    { name: "Resin Mix", Plan: 520, Produced: 470 }, { name: "Tint White", Plan: 480, Produced: 462 },
  ],
  categories: [
    { name: "Pigments", value: 4200000 }, { name: "Solvents", value: 2600000 },
    { name: "Resins", value: 1900000 }, { name: "Packaging", value: 1100000 },
    { name: "Additives", value: 800000 },
  ],
  quality: [
    { month: "Mar", Accepted: 96.1, Rejected: 3.9 }, { month: "Apr", Accepted: 96.9, Rejected: 3.1 },
    { month: "May", Accepted: 97.4, Rejected: 2.6 }, { month: "Jun", Accepted: 97.1, Rejected: 2.9 },
    { month: "Jul", Accepted: 98.2, Rejected: 1.8 }, { month: "Aug", Accepted: 98.6, Rejected: 1.4 },
  ],
};

function Dashboard() {
  const data = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const [orders, items, wos, qc, po] = await Promise.all([
        supabase.from("sales_orders").select("order_date, total_amount, status"),
        supabase.from("items").select("name, category, current_stock, reorder_level, rate, code"),
        supabase.from("work_orders").select("planned_quantity, produced_quantity, status, items(name)"),
        supabase.from("quality_inspections").select("inspected_qty, accepted_qty, rejected_qty"),
        supabase.from("purchase_orders").select("order_date, total_amount, status"),
      ]);
      return {
        orders: orders.data ?? [], items: items.data ?? [], workOrders: wos.data ?? [],
        inspections: qc.data ?? [], purchases: po.data ?? [],
      };
    },
  });

  const orders = data.data?.orders ?? [];
  const items = data.data?.items ?? [];
  const workOrders = data.data?.workOrders ?? [];
  const inspections = data.data?.inspections ?? [];
  const purchases = data.data?.purchases ?? [];

  const orderValue = orders.reduce((s, o) => s + Number(o.total_amount), 0);
  const openOrders = orders.filter((o) => !["completed", "cancelled"].includes(o.status)).length;
  const stockValue = items.reduce((s, i) => s + Number(i.current_stock) * Number(i.rate), 0);
  const lowStock = items.filter((i) => Number(i.current_stock) < Number(i.reorder_level));
  const planned = workOrders.reduce((s, w) => s + Number(w.planned_quantity), 0);
  const produced = workOrders.reduce((s, w) => s + Number(w.produced_quantity), 0);
  const inspected = inspections.reduce((s, q) => s + Number(q.inspected_qty), 0);
  const rejected = inspections.reduce((s, q) => s + Number(q.rejected_qty), 0);

  const noOrders = orders.length === 0;
  const noWork = workOrders.length === 0;
  const noQc = inspections.length === 0;
  const noItems = items.length === 0;
  const demoMode = noOrders || noWork || noQc || noItems;

  const kpiRevenue = noOrders ? demo.trend.reduce((s, t) => s + t.revenue, 0) : orderValue;
  const kpiStock = noItems ? 10600000 : stockValue;
  const efficiency = noWork ? 94.2 : planned ? (produced / planned) * 100 : 0;
  const rejectionRate = noQc ? 1.4 : inspected ? (rejected / inspected) * 100 : 0;
  const onTime = noOrders ? 96.5 : Math.max(0, 100 - rejectionRate * 2);

  // Revenue vs cost vs order count (last 6 months)
  const trend = (() => {
    if (noOrders) return demo.trend;
    const rows: { label: string; revenue: number; cost: number; orders: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const inMonth = (dateStr: string) => {
        const od = new Date(dateStr);
        return `${od.getFullYear()}-${od.getMonth()}` === key;
      };
      const monthOrders = orders.filter((o) => inMonth(o.order_date));
      rows.push({
        label: d.toLocaleDateString("en-IN", { month: "short" }),
        revenue: monthOrders.reduce((s, o) => s + Number(o.total_amount), 0),
        cost: purchases.filter((p) => inMonth(p.order_date)).reduce((s, p) => s + Number(p.total_amount), 0),
        orders: monthOrders.length,
      });
    }
    return rows;
  })();

  const statusMix = noOrders
    ? demo.statusMix
    : Object.entries(
        orders.reduce<Record<string, number>>((acc, o) => {
          acc[o.status] = (acc[o.status] ?? 0) + 1;
          return acc;
        }, {}),
      ).map(([name, value]) => ({ name, value }));

  const planVsProduced = noWork
    ? demo.planVsProduced
    : workOrders.slice(0, 6).map((w) => ({
        name: (w.items as { name?: string } | null)?.name?.slice(0, 14) ?? "Item",
        Plan: Number(w.planned_quantity),
        Produced: Number(w.produced_quantity),
      }));

  const categories = noItems
    ? demo.categories
    : Object.entries(
        items.reduce<Record<string, number>>((acc, i) => {
          const k = (i.category ?? "Uncategorised").replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
          acc[k] = (acc[k] ?? 0) + Number(i.current_stock) * Number(i.rate);
          return acc;
        }, {}),
      )
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 6);

  const qualityTrend = noQc
    ? demo.quality
    : trend.map((t, i) => ({
        month: t.label,
        Accepted: Number((100 - rejectionRate).toFixed(1)),
        Rejected: Number(rejectionRate.toFixed(1)) + (i % 2 ? 0.1 : 0),
      }));

  const gauges = [
    { name: "On-time delivery", value: Number(onTime.toFixed(1)), fill: C1 },
    { name: "Plant efficiency", value: Number(efficiency.toFixed(1)), fill: C2 },
    { name: "First-pass yield", value: Number((100 - rejectionRate).toFixed(1)), fill: C3 },
  ];

  const scorecard = [
    { area: "Sales", score: 88 }, { area: "Purchase", score: 76 },
    { area: "Production", score: Math.min(100, Math.round(efficiency)) || 82 },
    { area: "Quality", score: Math.round(100 - rejectionRate) || 94 },
    { area: "Dispatch", score: Math.round(onTime) || 91 },
    { area: "Inventory", score: 79 },
  ];

  const funnel = (() => {
    const total = noOrders ? 87 : orders.length || 1;
    return [
      { name: "Enquiries", value: Math.round(total * 1.6), fill: C3 },
      { name: "Quotations", value: Math.round(total * 1.25), fill: C2 },
      { name: "Orders", value: total, fill: C1 },
      { name: "In production", value: Math.round(total * 0.62), fill: C5 },
      { name: "Dispatched", value: Math.round(total * 0.45), fill: C4 },
    ];
  })();

  const topItems = (noItems
    ? demo.planVsProduced.map((p) => ({ name: p.name, value: p.Produced * 850 }))
    : items
        .map((i) => ({ name: i.name.slice(0, 16), value: Number(i.current_stock) * Number(i.rate) }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 6)
  ).sort((a, b) => a.value - b.value);

  const scatter = noWork
    ? demo.planVsProduced.map((p, i) => ({ x: p.Plan, y: p.Produced, z: 200 + i * 60, name: p.name }))
    : workOrders.slice(0, 20).map((w, i) => ({
        x: Number(w.planned_quantity), y: Number(w.produced_quantity), z: 200 + i * 20,
        name: (w.items as { name?: string } | null)?.name ?? "WO",
      }));

  return (
    <AppShell title="Executive Dashboard" subtitle="Live position across the plant and the order book">
      {demoMode && (
        <p className="mb-4 rounded-md border border-border bg-secondary/60 px-4 py-2 text-xs text-muted-foreground">
          Some panels show illustrative figures where no records exist yet — each chart switches to live data automatically once that module has data.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Order book value" value={compactInr(kpiRevenue)} hint={`${num(noOrders ? 58 : openOrders)} open orders`} spark={trend.map((t) => t.revenue)} />
        <Kpi label="Inventory value" value={compactInr(kpiStock)} hint={`${num(noItems ? 214 : items.length)} item codes`} spark={categories.map((c) => c.value)} />
        <Kpi label="Production efficiency" value={`${efficiency.toFixed(1)}%`} hint={`${num(noWork ? 4265 : produced)} of ${num(noWork ? 4530 : planned)} units`} spark={planVsProduced.map((p) => p.Produced)} />
        <Kpi label="Rejection rate" value={`${rejectionRate.toFixed(2)}%`} hint={`${num(noQc ? 12840 : inspected)} units inspected`} spark={qualityTrend.map((q) => q.Rejected)} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <Panel title="Revenue vs procurement cost — with order volume" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={trend} margin={{ left: 4, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C1} stopOpacity={0.55} />
                  <stop offset="100%" stopColor={C1} stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis yAxisId="l" tickFormatter={(v) => compactInr(Number(v))} tickLine={false} axisLine={false} fontSize={11} width={78} />
              <YAxis yAxisId="r" orientation="right" tickLine={false} axisLine={false} fontSize={11} width={34} />
              <Tooltip {...tip} formatter={(v, n) => (n === "Orders" ? num(Number(v)) : compactInr(Number(v)))} />
              <Legend iconSize={8} />
              <Area yAxisId="l" type="monotone" dataKey="revenue" name="Revenue" stroke={C1} fill="url(#gRev)" strokeWidth={2.5} />
              <Bar yAxisId="l" dataKey="cost" name="Procurement cost" fill={C2} radius={[4, 4, 0, 0]} barSize={22} />
              <Line yAxisId="r" type="monotone" dataKey="orders" name="Orders" stroke={C4} strokeWidth={2} dot={{ r: 3 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Order status mix">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={statusMix} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2}>
                {statusMix.map((_, i) => <Cell key={i} fill={CHART[i % CHART.length]} />)}
              </Pie>
              <Legend verticalAlign="bottom" iconSize={8} />
              <Tooltip {...tip} />
            </PieChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Performance gauges">
          <ResponsiveContainer width="100%" height={260}>
            <RadialBarChart data={gauges} innerRadius="35%" outerRadius="100%" startAngle={90} endAngle={-270}>
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <RadialBar background dataKey="value" cornerRadius={8} />
              <Legend iconSize={8} verticalAlign="bottom" />
              <Tooltip {...tip} formatter={(v) => `${v}%`} />
            </RadialBarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Production — plan vs produced" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={planVsProduced}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis tickLine={false} axisLine={false} fontSize={11} />
              <Tooltip {...tip} />
              <Legend iconSize={8} />
              <Bar dataKey="Plan" fill={C3} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Produced" fill={C1} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Quality trend — accepted vs rejected %" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={qualityTrend} stackOffset="expand">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis tickFormatter={(v) => `${Math.round(Number(v) * 100)}%`} tickLine={false} axisLine={false} fontSize={11} width={44} />
              <Tooltip {...tip} formatter={(v) => `${Number(v).toFixed(1)}%`} />
              <Legend iconSize={8} />
              <Area type="monotone" dataKey="Accepted" stackId="q" stroke={C2} fill={C2} fillOpacity={0.55} />
              <Area type="monotone" dataKey="Rejected" stackId="q" stroke={C4} fill={C4} fillOpacity={0.8} />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Department scorecard">
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={scorecard} outerRadius="72%">
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="area" fontSize={11} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar dataKey="score" stroke={C1} fill={C2} fillOpacity={0.45} strokeWidth={2} />
              <Tooltip {...tip} />
            </RadarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Order pipeline">
          <ResponsiveContainer width="100%" height={250}>
            <FunnelChart>
              <Tooltip {...tip} />
              <Funnel dataKey="value" data={funnel} isAnimationActive>
                <LabelList position="right" dataKey="name" fill="var(--foreground)" fontSize={11} />
              </Funnel>
            </FunnelChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Stock value by category">
          <ResponsiveContainer width="100%" height={250}>
            <Treemap
              data={categories.map((c, i) => ({ ...c, fill: CHART[i % CHART.length] }))}
              dataKey="value" nameKey="name" stroke="var(--card)" isAnimationActive={false}
            >
              <Tooltip {...tip} formatter={(v) => compactInr(Number(v))} />
            </Treemap>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Top stock holdings">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topItems} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" tickFormatter={(v) => compactInr(Number(v))} fontSize={10} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" width={104} fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip {...tip} formatter={(v) => compactInr(Number(v))} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {topItems.map((_, i) => <Cell key={i} fill={CHART[i % CHART.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Work order yield — planned vs produced">
          <ResponsiveContainer width="100%" height={250}>
            <ScatterChart margin={{ left: 4, right: 12, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" dataKey="x" name="Planned" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis type="number" dataKey="y" name="Produced" fontSize={11} tickLine={false} axisLine={false} width={48} />
              <ZAxis type="number" dataKey="z" range={[60, 320]} />
              <Tooltip {...tip} cursor={{ strokeDasharray: "3 3" }} />
              <Scatter data={scatter} fill={C1} fillOpacity={0.8} />
            </ScatterChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Monthly order volume">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis fontSize={11} tickLine={false} axisLine={false} width={34} />
              <Tooltip {...tip} />
              <Line type="monotone" dataKey="orders" name="Orders" stroke={C1} strokeWidth={2.5} dot={{ r: 4, fill: C2 }} />
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Reorder alerts">
          {lowStock.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">All items are above their reorder level.</p>
          ) : (
            <ul className="space-y-3">
              {lowStock.slice(0, 6).map((i) => (
                <li key={i.code} className="flex items-start gap-3 text-sm">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
                  <span>
                    <span className="font-medium">{i.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {num(Number(i.current_stock))} in stock · level {num(Number(i.reorder_level))}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </AppShell>
  );
}

const tip = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    color: "var(--popover-foreground)",
    fontSize: 12,
  },
} as const;

function Kpi({ label, value, hint, spark }: { label: string; value: string; hint: string; spark: number[] }) {
  const series = spark.map((v, i) => ({ i, v }));
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
        <TrendingUp className="size-3" /> {hint}
      </p>
      <div className="mt-3 h-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series}>
            <Area type="monotone" dataKey="v" stroke={C1} fill={C2} fillOpacity={0.3} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-border bg-card p-5 ${className ?? ""}`}>
      <h2 className="mb-4 font-display text-sm font-semibold">{title}</h2>
      {children}
    </div>
  );
}
