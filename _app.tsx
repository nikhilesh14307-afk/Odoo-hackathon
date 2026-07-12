import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Truck,
  CheckCircle2,
  Wrench,
  Archive,
  Users,
  Route as RouteIcon,
  DollarSign,
  TrendingUp,
  Fuel,
  Gauge,
  Plus,
  UserPlus,
  Fuel as FuelIcon,
  CalendarPlus,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
  AreaChart,
} from "recharts";
import { useStore } from "@/lib/erp/store";
import {
  computeMetrics,
  driverStatusDist,
  expensesByCategory,
  fuelByMonth,
  tripsPerMonth,
  vehicleStatusDist,
} from "@/lib/erp/analytics";
import { PageHeader } from "@/components/erp/AppLayout";
import { StatusBadge, money } from "@/components/erp/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — TransitOps" }] }),
  component: Dashboard,
});

const PIE_COLORS = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)"];

function Kpi({
  label,
  value,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  tone?: "primary" | "success" | "warning" | "info" | "destructive";
}) {
  const toneMap: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    info: "bg-info/10 text-info",
    destructive: "bg-destructive/10 text-destructive",
  };
  return (
    <div className="kpi-card rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={`grid h-8 w-8 place-items-center rounded-lg ${toneMap[tone]}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

function Dashboard() {
  const store = useStore();
  const navigate = useNavigate();
  const { vehicles, drivers, trips, maintenance, fuel, expenses } = store;
  const m = computeMetrics(vehicles, drivers, trips, maintenance, fuel, expenses);

  const recentTrips = [...trips].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const recentMaint = [...maintenance].sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, 5);
  const expiring = [...drivers]
    .filter((d) => new Date(d.licenseExpiry).getTime() - Date.now() < 1000 * 60 * 60 * 24 * 365)
    .sort((a, b) => a.licenseExpiry.localeCompare(b.licenseExpiry))
    .slice(0, 5);

  const vName = (id: string) => vehicles.find((v) => v.id === id)?.name ?? "—";

  const quickActions = [
    { label: "Add Vehicle", icon: Plus, to: "/vehicles" as const },
    { label: "Add Driver", icon: UserPlus, to: "/drivers" as const },
    { label: "Create Trip", icon: RouteIcon, to: "/trips" as const },
    { label: "Add Fuel Log", icon: FuelIcon, to: "/fuel" as const },
    { label: "Schedule Maintenance", icon: CalendarPlus, to: "/maintenance" as const },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome, ${store.currentUser?.name.split(" ")[0]}`}
        subtitle="Fleet operations overview and analytics"
      />

      {/* Quick actions */}
      <div className="mb-6 flex flex-wrap gap-2">
        {quickActions.map((a) => (
          <Button key={a.label} variant="outline" size="sm" onClick={() => navigate({ to: a.to })}>
            <a.icon className="mr-1.5 h-4 w-4" /> {a.label}
          </Button>
        ))}
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <Kpi label="Active Vehicles" value={m.active} icon={Truck} />
        <Kpi label="Available" value={m.available} icon={CheckCircle2} tone="success" />
        <Kpi label="In Maintenance" value={m.inShop} icon={Wrench} tone="warning" />
        <Kpi label="Retired" value={m.retired} icon={Archive} tone="destructive" />
        <Kpi label="Drivers On Duty" value={m.driversOnDuty} icon={Users} tone="info" />
        <Kpi label="Drivers On Trip" value={m.driversOnTrip} icon={Users} tone="info" />
        <Kpi label="Active Trips" value={m.activeTrips} icon={RouteIcon} tone="info" />
        <Kpi label="Pending Trips" value={m.pendingTrips} icon={RouteIcon} tone="warning" />
        <Kpi label="Completed Trips" value={m.completedTrips} icon={CheckCircle2} tone="success" />
        <Kpi label="Fleet Utilization" value={`${m.fleetUtilization}%`} icon={Gauge} />
        <Kpi label="Fuel Cost" value={money(m.fuelCost)} icon={Fuel} tone="warning" />
        <Kpi label="Maintenance Cost" value={money(m.maintenanceCost)} icon={Wrench} tone="warning" />
        <Kpi label="Operational Cost" value={money(m.operationalCost)} icon={DollarSign} tone="destructive" />
        <Kpi label="Revenue" value={money(m.revenue)} icon={TrendingUp} tone="success" />
        <Kpi label="Profit" value={money(m.profit)} icon={TrendingUp} tone={m.profit >= 0 ? "success" : "destructive"} />
      </div>

      {/* Charts row 1 */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Trips Per Month</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tripsPerMonth(trips)}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Bar dataKey="trips" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Fleet Utilization</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-muted-foreground">Vehicles on trip</span>
                <span className="font-semibold">{m.fleetUtilization}%</span>
              </div>
              <Progress value={m.fleetUtilization} />
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 text-sm">
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-muted-foreground">Available</p>
                <p className="text-lg font-bold text-success">{m.available}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-muted-foreground">On Trip</p>
                <p className="text-lg font-bold text-info">{m.onTrip}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-muted-foreground">In Shop</p>
                <p className="text-lg font-bold text-warning">{m.inShop}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-muted-foreground">Retired</p>
                <p className="text-lg font-bold text-muted-foreground">{m.retired}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Fuel Consumption</CardTitle>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={fuelByMonth(fuel)}>
                <defs>
                  <linearGradient id="fuelGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-chart-3)" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="var(--color-chart-3)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Area dataKey="liters" stroke="var(--color-chart-3)" fill="url(#fuelGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Expenses by Category</CardTitle>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={expensesByCategory(expenses)} dataKey="value" nameKey="name" innerRadius={40} outerRadius={70} paddingAngle={2}>
                  {expensesByCategory(expenses).map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Driver Status</CardTitle>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={driverStatusDist(drivers)} dataKey="value" nameKey="name" outerRadius={70}>
                  {driverStatusDist(drivers).map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 3: vehicle status + utilization line */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Vehicle Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vehicleStatusDist(vehicles)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                <XAxis type="number" stroke="var(--color-muted-foreground)" fontSize={12} allowDecimals={false} />
                <YAxis type="category" dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} width={70} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Bar dataKey="value" fill="var(--color-chart-2)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Trips Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tripsPerMonth(trips)}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Line dataKey="trips" stroke="var(--color-chart-1)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tables */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Trips</CardTitle>
            <Link to="/trips" className="text-sm text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Trip</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTrips.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.tripNumber}</TableCell>
                    <TableCell className="text-muted-foreground">{t.source} → {t.destination}</TableCell>
                    <TableCell><StatusBadge status={t.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Maintenance</CardTitle>
            <Link to="/maintenance" className="text-sm text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentMaint.map((mm) => (
                  <TableRow key={mm.id}>
                    <TableCell className="font-medium">{vName(mm.vehicleId)}</TableCell>
                    <TableCell className="text-muted-foreground">{mm.type}</TableCell>
                    <TableCell><StatusBadge status={mm.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Upcoming License Expiry</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Driver</TableHead>
                <TableHead>License</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Expires</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expiring.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">{d.name}</TableCell>
                  <TableCell className="text-muted-foreground">{d.licenseNumber}</TableCell>
                  <TableCell>{d.licenseCategory}</TableCell>
                  <TableCell>{d.licenseExpiry}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
