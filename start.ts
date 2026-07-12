import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download } from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useStore } from "@/lib/erp/store";
import { computeMetrics, tripsPerMonth, fuelByMonth } from "@/lib/erp/analytics";
import { PageHeader } from "@/components/erp/AppLayout";
import { money } from "@/components/erp/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_app/reports")({
  head: () => ({ meta: [{ title: "Reports — TransitOps" }] }),
  component: ReportsPage,
});

function ReportsPage() {
  const { vehicles, drivers, trips, maintenance, fuel, expenses } = useStore();
  const m = computeMetrics(vehicles, drivers, trips, maintenance, fuel, expenses);
  const [tab, setTab] = useState("fleet");

  const vehiclePerf = vehicles.map((v) => {
    const rev = trips.filter((t) => t.vehicleId === v.id && t.status === "Completed").reduce((s, t) => s + (t.tripRevenue ?? 0), 0);
    const cost = expenses.filter((e) => e.vehicleId === v.id).reduce((s, e) => s + e.amount, 0);
    const roi = v.acquisitionCost > 0 ? +(((rev - cost) / v.acquisitionCost) * 100).toFixed(1) : 0;
    return { name: v.name, revenue: rev, cost, roi };
  });

  const driverPerf = drivers.map((d) => ({
    name: d.name,
    trips: trips.filter((t) => t.driverId === d.id && t.status === "Completed").length,
    safety: d.safetyScore,
  }));

  const exportCsv = (rows: Record<string, unknown>[], name: string) => {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => `"${r[h]}"`).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${name}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Fleet, financial and performance reporting"
        actions={
          <>
            <Button variant="outline" onClick={() => exportCsv(vehiclePerf, "vehicle-performance")}><Download className="mr-1.5 h-4 w-4" /> CSV</Button>
            <Button variant="outline" onClick={() => window.print()}><Download className="mr-1.5 h-4 w-4" /> PDF</Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Revenue", money(m.revenue)], ["Operational Cost", money(m.operationalCost)], ["Profit", money(m.profit)], ["Fleet Utilization", `${m.fleetUtilization}%`]].map(([l, v]) => (
          <Card key={l}><CardContent className="p-4"><p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-xl font-bold">{v}</p></CardContent></Card>
        ))}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="fleet">Fleet & Trips</TabsTrigger>
          <TabsTrigger value="fuel">Fuel Efficiency</TabsTrigger>
          <TabsTrigger value="vehicle">Vehicle ROI</TabsTrigger>
          <TabsTrigger value="driver">Driver Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="fleet">
          <Card><CardHeader><CardTitle className="text-base">Trips Per Month</CardTitle></CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tripsPerMonth(trips)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="month" fontSize={12} stroke="var(--color-muted-foreground)" />
                  <YAxis fontSize={12} allowDecimals={false} stroke="var(--color-muted-foreground)" />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Bar dataKey="trips" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fuel">
          <Card><CardHeader><CardTitle className="text-base">Fuel Consumption (Liters)</CardTitle></CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={fuelByMonth(fuel)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="month" fontSize={12} stroke="var(--color-muted-foreground)" />
                  <YAxis fontSize={12} stroke="var(--color-muted-foreground)" />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Line dataKey="liters" stroke="var(--color-chart-3)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vehicle">
          <Card><CardHeader><CardTitle className="text-base">Vehicle ROI (%)</CardTitle></CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={vehiclePerf}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="name" fontSize={11} stroke="var(--color-muted-foreground)" />
                  <YAxis fontSize={12} stroke="var(--color-muted-foreground)" />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Bar dataKey="roi" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="driver">
          <Card><CardHeader><CardTitle className="text-base">Driver Safety Scores</CardTitle></CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={driverPerf}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="name" fontSize={11} stroke="var(--color-muted-foreground)" />
                  <YAxis fontSize={12} stroke="var(--color-muted-foreground)" />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Bar dataKey="safety" fill="var(--color-chart-4)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
