import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { useStore, can } from "@/lib/erp/store";
import type { FuelLog } from "@/lib/erp/types";
import { PageHeader } from "@/components/erp/AppLayout";
import { DataTable, type Column } from "@/components/erp/DataTable";
import { money } from "@/components/erp/StatusBadge";
import { Field } from "./_app.vehicles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

export const Route = createFileRoute("/_app/fuel")({
  head: () => ({ meta: [{ title: "Fuel Logs — TransitOps" }] }),
  component: FuelPage,
});

const schema = z.object({
  vehicleId: z.string().min(1, "Select a vehicle"),
  tripId: z.string().optional(),
  date: z.string().min(1, "Required"),
  quantity: z.coerce.number().min(0.1, "Required"),
  cost: z.coerce.number().min(0),
  station: z.string().min(1, "Required"),
  odometer: z.coerce.number().min(0),
  distance: z.coerce.number().min(0),
});
type FormValues = z.infer<typeof schema>;

function FuelPage() {
  const { fuel, vehicles, trips, addFuel, deleteFuel, currentUser } = useStore();
  const editable = can(currentUser?.role, "fuel");
  const [open, setOpen] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const openNew = () => {
    reset({ vehicleId: "", tripId: "none", date: new Date().toISOString().slice(0, 10), quantity: 0, cost: 0, station: "", odometer: 0, distance: 0 });
    setOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    addFuel({ ...values, tripId: values.tripId === "none" ? undefined : values.tripId });
    setOpen(false);
  };

  const vName = (id: string) => vehicles.find((v) => v.id === id)?.name ?? "—";
  const q = watch("quantity");
  const dist = watch("distance");
  const previewEff = q > 0 ? (dist / q).toFixed(2) : "0.00";

  const columns: Column<FuelLog>[] = [
    { key: "date", header: "Date", sortValue: (r) => r.date },
    { key: "vehicleId", header: "Vehicle", render: (r) => <span className="font-medium">{vName(r.vehicleId)}</span> },
    { key: "station", header: "Station", sortValue: (r) => r.station },
    { key: "quantity", header: "Liters", sortValue: (r) => r.quantity, render: (r) => `${r.quantity} L` },
    { key: "cost", header: "Cost", sortValue: (r) => r.cost, render: (r) => money(r.cost) },
    { key: "distance", header: "Distance", sortValue: (r) => r.distance, render: (r) => `${r.distance} km` },
    { key: "efficiency", header: "Efficiency", sortValue: (r) => r.efficiency, render: (r) => <span className="font-medium">{r.efficiency} km/L</span> },
    { key: "actions", header: "", render: (r) => (
      editable ? <div className="flex justify-end"><Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteFuel(r.id)}><Trash2 className="h-4 w-4" /></Button></div> : null
    ), className: "text-right" },
  ];

  return (
    <div>
      <PageHeader
        title="Fuel Logs"
        subtitle="Track fuel consumption with automatic efficiency calculation"
        actions={editable && <Button onClick={openNew}><Plus className="mr-1.5 h-4 w-4" /> Add Fuel Log</Button>}
      />
      <DataTable rows={fuel} columns={columns} searchKeys={["station"]} exportName="fuel-logs" />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>Add Fuel Log</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
            <Field label="Vehicle" error={errors.vehicleId?.message}>
              <Select value={watch("vehicleId")} onValueChange={(v) => setValue("vehicleId", v)}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>{vehicles.map((v) => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Trip (optional)">
              <Select value={watch("tripId")} onValueChange={(v) => setValue("tripId", v)}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {trips.map((t) => <SelectItem key={t.id} value={t.id}>{t.tripNumber}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Fuel Date" error={errors.date?.message}><Input type="date" {...register("date")} /></Field>
            <Field label="Station" error={errors.station?.message}><Input {...register("station")} /></Field>
            <Field label="Quantity (L)" error={errors.quantity?.message}><Input type="number" step="0.1" {...register("quantity")} /></Field>
            <Field label="Cost" error={errors.cost?.message}><Input type="number" {...register("cost")} /></Field>
            <Field label="Odometer (km)" error={errors.odometer?.message}><Input type="number" {...register("odometer")} /></Field>
            <Field label="Distance (km)" error={errors.distance?.message}><Input type="number" {...register("distance")} /></Field>
            <div className="col-span-2 rounded-lg bg-muted/50 p-3 text-sm">
              Calculated efficiency: <span className="font-semibold">{previewEff} km/L</span>
            </div>
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">Add fuel log</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
