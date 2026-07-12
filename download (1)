import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Pencil, Trash2, QrCode } from "lucide-react";
import { useStore, can } from "@/lib/erp/store";
import type { Vehicle } from "@/lib/erp/types";
import { PageHeader } from "@/components/erp/AppLayout";
import { DataTable, type Column } from "@/components/erp/DataTable";
import { StatusBadge, money } from "@/components/erp/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_app/vehicles")({
  head: () => ({ meta: [{ title: "Vehicle Registry — TransitOps" }] }),
  component: VehiclesPage,
});

const schema = z.object({
  name: z.string().min(1, "Required"),
  model: z.string().min(1, "Required"),
  regNumber: z.string().min(1, "Required"),
  type: z.string().min(1, "Required"),
  maxLoad: z.coerce.number().min(0),
  odometer: z.coerce.number().min(0),
  acquisitionCost: z.coerce.number().min(0),
  purchaseDate: z.string().min(1, "Required"),
  region: z.string().min(1, "Required"),
  status: z.enum(["Available", "On Trip", "In Shop", "Retired"]),
});
type FormValues = z.infer<typeof schema>;

function VehiclesPage() {
  const { vehicles, addVehicle, updateVehicle, deleteVehicle, settings, currentUser } = useStore();
  const editable = can(currentUser?.role, "vehicles");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [toDelete, setToDelete] = useState<Vehicle | null>(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const openNew = () => {
    setEditing(null);
    reset({ name: "", model: "", regNumber: "", type: settings.vehicleTypes[0], maxLoad: 0, odometer: 0, acquisitionCost: 0, purchaseDate: "", region: settings.regions[0], status: "Available" });
    setOpen(true);
  };
  const openEdit = (v: Vehicle) => {
    setEditing(v);
    reset(v);
    setOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    if (editing) updateVehicle({ ...editing, ...values });
    else if (!addVehicle(values)) return;
    setOpen(false);
  };

  const filtered = vehicles.filter(
    (v) =>
      (typeFilter === "all" || v.type === typeFilter) &&
      (regionFilter === "all" || v.region === regionFilter) &&
      (statusFilter === "all" || v.status === statusFilter),
  );

  const columns: Column<Vehicle>[] = [
    { key: "name", header: "Vehicle", sortValue: (r) => r.name, render: (r) => (
      <div><p className="font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.model}</p></div>
    ) },
    { key: "regNumber", header: "Reg. No.", sortValue: (r) => r.regNumber },
    { key: "type", header: "Type", sortValue: (r) => r.type },
    { key: "region", header: "Region", sortValue: (r) => r.region },
    { key: "maxLoad", header: "Max Load", sortValue: (r) => r.maxLoad, render: (r) => `${r.maxLoad.toLocaleString()} kg` },
    { key: "odometer", header: "Odometer", sortValue: (r) => r.odometer, render: (r) => `${r.odometer.toLocaleString()} km` },
    { key: "acquisitionCost", header: "Cost", sortValue: (r) => r.acquisitionCost, render: (r) => money(r.acquisitionCost) },
    { key: "status", header: "Status", sortValue: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
    { key: "actions", header: "", render: (r) => (
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => alert(`QR code for ${r.regNumber}`)}><QrCode className="h-4 w-4" /></Button>
        {editable && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(r)}><Pencil className="h-4 w-4" /></Button>}
        {editable && <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setToDelete(r)}><Trash2 className="h-4 w-4" /></Button>}
      </div>
    ), className: "text-right" },
  ];

  return (
    <div>
      <PageHeader
        title="Vehicle Registry"
        subtitle="Manage your fleet vehicles and their status"
        actions={editable && <Button onClick={openNew}><Plus className="mr-1.5 h-4 w-4" /> Add Vehicle</Button>}
      />

      <DataTable
        rows={filtered}
        columns={columns}
        searchKeys={["name", "regNumber", "model"]}
        exportName="vehicles"
        filters={
          <div className="flex flex-wrap gap-2">
            <FilterSelect value={typeFilter} onChange={setTypeFilter} placeholder="Type" options={settings.vehicleTypes} />
            <FilterSelect value={regionFilter} onChange={setRegionFilter} placeholder="Region" options={settings.regions} />
            <FilterSelect value={statusFilter} onChange={setStatusFilter} placeholder="Status" options={["Available", "On Trip", "In Shop", "Retired"]} />
          </div>
        }
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Vehicle" : "Add Vehicle"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
            <Field label="Vehicle Name" error={errors.name?.message}><Input {...register("name")} /></Field>
            <Field label="Model" error={errors.model?.message}><Input {...register("model")} /></Field>
            <Field label="Registration No." error={errors.regNumber?.message}><Input {...register("regNumber")} /></Field>
            <Field label="Vehicle Type">
              <Select value={watch("type")} onValueChange={(v) => setValue("type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{settings.vehicleTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Max Load (kg)" error={errors.maxLoad?.message}><Input type="number" {...register("maxLoad")} /></Field>
            <Field label="Odometer (km)" error={errors.odometer?.message}><Input type="number" {...register("odometer")} /></Field>
            <Field label="Acquisition Cost" error={errors.acquisitionCost?.message}><Input type="number" {...register("acquisitionCost")} /></Field>
            <Field label="Purchase Date" error={errors.purchaseDate?.message}><Input type="date" {...register("purchaseDate")} /></Field>
            <Field label="Region">
              <Select value={watch("region")} onValueChange={(v) => setValue("region", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{settings.regions.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Status">
              <Select value={watch("status")} onValueChange={(v) => setValue("status", v as FormValues["status"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{["Available", "On Trip", "In Shop", "Retired"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">{editing ? "Save changes" : "Add vehicle"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (toDelete) deleteVehicle(toDelete.id); setToDelete(null); }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function FilterSelect({ value, onChange, placeholder, options }: { value: string; onChange: (v: string) => void; placeholder: string; options: string[] }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[150px]"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All {placeholder}</SelectItem>
        {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
