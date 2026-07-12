import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Send, CheckCircle2, XCircle, Trash2, Clock } from "lucide-react";
import { useStore, can } from "@/lib/erp/store";
import type { Trip } from "@/lib/erp/types";
import { PageHeader } from "@/components/erp/AppLayout";
import { DataTable, type Column } from "@/components/erp/DataTable";
import { StatusBadge, money } from "@/components/erp/StatusBadge";
import { Field, FilterSelect } from "./_app.vehicles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_app/trips")({
  head: () => ({ meta: [{ title: "Trip Management — TransitOps" }] }),
  component: TripsPage,
});

const schema = z.object({
  source: z.string().min(1, "Required"),
  destination: z.string().min(1, "Required"),
  vehicleId: z.string().min(1, "Select a vehicle"),
  driverId: z.string().min(1, "Select a driver"),
  cargo: z.string().min(1, "Required"),
  cargoWeight: z.coerce.number().min(0),
  plannedDistance: z.coerce.number().min(0),
  estimatedRevenue: z.coerce.number().min(0),
  dispatchDate: z.string().min(1, "Required"),
  expectedArrival: z.string().min(1, "Required"),
});
type FormValues = z.infer<typeof schema>;

const completeSchema = z.object({
  finalOdometer: z.coerce.number().min(0),
  actualDistance: z.coerce.number().min(0),
  fuelConsumed: z.coerce.number().min(0),
  tripRevenue: z.coerce.number().min(0),
});
type CompleteValues = z.infer<typeof completeSchema>;

function TripsPage() {
  const { trips, vehicles, drivers, addTrip, dispatchTrip, completeTrip, cancelTrip, deleteTrip, currentUser } = useStore();
  const editable = can(currentUser?.role, "trips");
  const [open, setOpen] = useState(false);
  const [completeFor, setCompleteFor] = useState<Trip | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const form = useForm<FormValues>({ resolver: zodResolver(schema) });
  const completeForm = useForm<CompleteValues>({ resolver: zodResolver(completeSchema) });

  // Only assignable vehicles: Available (never Retired / In Shop / On Trip)
  const availableVehicles = vehicles.filter((v) => v.status === "Available");
  const availableDrivers = drivers.filter((d) => d.status === "Available" && new Date(d.licenseExpiry) >= new Date());

  const openNew = () => {
    form.reset({ source: "", destination: "", vehicleId: "", driverId: "", cargo: "", cargoWeight: 0, plannedDistance: 0, estimatedRevenue: 0, dispatchDate: "", expectedArrival: "" });
    setOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    const vehicle = vehicles.find((v) => v.id === values.vehicleId);
    if (vehicle && vehicle.maxLoad < values.cargoWeight) {
      form.setError("cargoWeight", { message: `Exceeds vehicle capacity (${vehicle.maxLoad} kg)` });
      return;
    }
    addTrip(values);
    setOpen(false);
  };

  const onComplete = (values: CompleteValues) => {
    if (completeFor) completeTrip(completeFor.id, values);
    setCompleteFor(null);
  };

  const vName = (id: string) => vehicles.find((v) => v.id === id)?.name ?? "—";
  const dName = (id: string) => drivers.find((d) => d.id === id)?.name ?? "—";

  const filtered = trips.filter((t) => statusFilter === "all" || t.status === statusFilter);

  const columns: Column<Trip>[] = [
    { key: "tripNumber", header: "Trip", sortValue: (r) => r.tripNumber, render: (r) => <span className="font-medium">{r.tripNumber}</span> },
    { key: "route", header: "Route", render: (r) => <span className="text-muted-foreground">{r.source} → {r.destination}</span> },
    { key: "vehicleId", header: "Vehicle", render: (r) => vName(r.vehicleId) },
    { key: "driverId", header: "Driver", render: (r) => dName(r.driverId) },
    { key: "cargoWeight", header: "Cargo", sortValue: (r) => r.cargoWeight, render: (r) => `${r.cargoWeight.toLocaleString()} kg` },
    { key: "estimatedRevenue", header: "Revenue", sortValue: (r) => r.tripRevenue ?? r.estimatedRevenue, render: (r) => money(r.tripRevenue ?? r.estimatedRevenue) },
    { key: "status", header: "Status", sortValue: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
    { key: "actions", header: "", render: (r) => (
      <div className="flex justify-end gap-1">
        {editable && r.status === "Draft" && <Button variant="ghost" size="icon" className="h-8 w-8 text-info" title="Dispatch" onClick={() => dispatchTrip(r.id)}><Send className="h-4 w-4" /></Button>}
        {editable && r.status === "Dispatched" && <Button variant="ghost" size="icon" className="h-8 w-8 text-success" title="Complete" onClick={() => { completeForm.reset({ finalOdometer: 0, actualDistance: r.plannedDistance, fuelConsumed: 0, tripRevenue: r.estimatedRevenue }); setCompleteFor(r); }}><CheckCircle2 className="h-4 w-4" /></Button>}
        {editable && (r.status === "Draft" || r.status === "Dispatched") && <Button variant="ghost" size="icon" className="h-8 w-8 text-warning" title="Cancel" onClick={() => cancelTrip(r.id)}><XCircle className="h-4 w-4" /></Button>}
        {editable && <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" title="Delete" onClick={() => deleteTrip(r.id)}><Trash2 className="h-4 w-4" /></Button>}
      </div>
    ), className: "text-right" },
  ];

  return (
    <div>
      <PageHeader
        title="Trip Management"
        subtitle="Create, dispatch and track trips with automatic status enforcement"
        actions={editable && <Button onClick={openNew}><Plus className="mr-1.5 h-4 w-4" /> Create Trip</Button>}
      />
      <DataTable
        rows={filtered}
        columns={columns}
        searchKeys={["tripNumber", "source", "destination", "cargo"]}
        exportName="trips"
        filters={<FilterSelect value={statusFilter} onChange={setStatusFilter} placeholder="Status" options={["Draft", "Dispatched", "Completed", "Cancelled"]} />}
      />

      {/* Create Trip */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>Create Trip</DialogTitle></DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
            <Field label="Source" error={form.formState.errors.source?.message}><Input {...form.register("source")} /></Field>
            <Field label="Destination" error={form.formState.errors.destination?.message}><Input {...form.register("destination")} /></Field>
            <Field label="Vehicle" error={form.formState.errors.vehicleId?.message}>
              <Select value={form.watch("vehicleId")} onValueChange={(v) => form.setValue("vehicleId", v)}>
                <SelectTrigger><SelectValue placeholder="Select available" /></SelectTrigger>
                <SelectContent>
                  {availableVehicles.length === 0 && <div className="px-2 py-1.5 text-sm text-muted-foreground">No available vehicles</div>}
                  {availableVehicles.map((v) => <SelectItem key={v.id} value={v.id}>{v.name} ({v.maxLoad.toLocaleString()} kg)</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Driver" error={form.formState.errors.driverId?.message}>
              <Select value={form.watch("driverId")} onValueChange={(v) => form.setValue("driverId", v)}>
                <SelectTrigger><SelectValue placeholder="Select available" /></SelectTrigger>
                <SelectContent>
                  {availableDrivers.length === 0 && <div className="px-2 py-1.5 text-sm text-muted-foreground">No eligible drivers</div>}
                  {availableDrivers.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Cargo Weight (kg)" error={form.formState.errors.cargoWeight?.message}><Input type="number" {...form.register("cargoWeight")} /></Field>
            <Field label="Planned Distance (km)" error={form.formState.errors.plannedDistance?.message}><Input type="number" {...form.register("plannedDistance")} /></Field>
            <Field label="Estimated Revenue" error={form.formState.errors.estimatedRevenue?.message}><Input type="number" {...form.register("estimatedRevenue")} /></Field>
            <Field label="Dispatch Date" error={form.formState.errors.dispatchDate?.message}><Input type="date" {...form.register("dispatchDate")} /></Field>
            <Field label="Expected Arrival" error={form.formState.errors.expectedArrival?.message}><Input type="date" {...form.register("expectedArrival")} /></Field>
            <div className="col-span-2"><Field label="Cargo Description" error={form.formState.errors.cargo?.message}><Textarea rows={2} {...form.register("cargo")} /></Field></div>
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">Create trip</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Complete Trip */}
      <Dialog open={!!completeFor} onOpenChange={(o) => !o && setCompleteFor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Complete {completeFor?.tripNumber}</DialogTitle></DialogHeader>
          <form onSubmit={completeForm.handleSubmit(onComplete)} className="grid grid-cols-2 gap-4">
            <Field label="Final Odometer (km)"><Input type="number" {...completeForm.register("finalOdometer")} /></Field>
            <Field label="Actual Distance (km)"><Input type="number" {...completeForm.register("actualDistance")} /></Field>
            <Field label="Fuel Consumed (L)"><Input type="number" {...completeForm.register("fuelConsumed")} /></Field>
            <Field label="Trip Revenue"><Input type="number" {...completeForm.register("tripRevenue")} /></Field>
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setCompleteFor(null)}>Cancel</Button>
              <Button type="submit"><Clock className="mr-1.5 h-4 w-4" /> Complete trip</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
