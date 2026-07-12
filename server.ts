import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, CheckCircle2, Trash2 } from "lucide-react";
import { useStore, can } from "@/lib/erp/store";
import type { MaintenanceLog } from "@/lib/erp/types";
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

export const Route = createFileRoute("/_app/maintenance")({
  head: () => ({ meta: [{ title: "Maintenance — TransitOps" }] }),
  component: MaintenancePage,
});

const schema = z.object({
  vehicleId: z.string().min(1, "Select a vehicle"),
  type: z.string().min(1, "Required"),
  description: z.string().min(1, "Required"),
  startDate: z.string().min(1, "Required"),
  endDate: z.string().optional(),
  cost: z.coerce.number().min(0),
  technician: z.string().min(1, "Required"),
  status: z.enum(["Open", "In Progress", "Completed"]),
});
type FormValues = z.infer<typeof schema>;

function MaintenancePage() {
  const { maintenance, vehicles, addMaintenance, updateMaintenance, closeMaintenance, deleteMaintenance, currentUser } = useStore();
  const editable = can(currentUser?.role, "maintenance");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MaintenanceLog | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  // Vehicles selectable for new maintenance: not retired
  const selectable = vehicles.filter((v) => v.status !== "Retired");

  const openNew = () => {
    setEditing(null);
    reset({ vehicleId: "", type: "", description: "", startDate: new Date().toISOString().slice(0, 10), endDate: "", cost: 0, technician: "", status: "Open" });
    setOpen(true);
  };
  const openEdit = (m: MaintenanceLog) => { setEditing(m); reset({ ...m, endDate: m.endDate ?? "" }); setOpen(true); };

  const onSubmit = (values: FormValues) => {
    if (editing) updateMaintenance({ ...editing, ...values });
    else addMaintenance(values);
    setOpen(false);
  };

  const vName = (id: string) => vehicles.find((v) => v.id === id)?.name ?? "—";
  const filtered = maintenance.filter((m) => statusFilter === "all" || m.status === statusFilter);

  const columns: Column<MaintenanceLog>[] = [
    { key: "id", header: "ID", render: (r) => <span className="font-mono text-xs">{r.id.slice(0, 6).toUpperCase()}</span> },
    { key: "vehicleId", header: "Vehicle", render: (r) => <span className="font-medium">{vName(r.vehicleId)}</span> },
    { key: "type", header: "Type", sortValue: (r) => r.type },
    { key: "technician", header: "Technician", sortValue: (r) => r.technician },
    { key: "startDate", header: "Start", sortValue: (r) => r.startDate },
    { key: "cost", header: "Cost", sortValue: (r) => r.cost, render: (r) => money(r.cost) },
    { key: "status", header: "Status", sortValue: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
    { key: "actions", header: "", render: (r) => (
      <div className="flex justify-end gap-1">
        {editable && r.status !== "Completed" && <Button variant="ghost" size="icon" className="h-8 w-8 text-success" title="Close" onClick={() => closeMaintenance(r.id)}><CheckCircle2 className="h-4 w-4" /></Button>}
        {editable && <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteMaintenance(r.id)}><Trash2 className="h-4 w-4" /></Button>}
      </div>
    ), className: "text-right" },
  ];

  return (
    <div>
      <PageHeader
        title="Maintenance"
        subtitle="Schedule service — vehicles move to the shop automatically"
        actions={editable && <Button onClick={openNew}><Plus className="mr-1.5 h-4 w-4" /> Schedule Maintenance</Button>}
      />
      <DataTable
        rows={filtered}
        columns={columns}
        searchKeys={["type", "technician", "description"]}
        exportName="maintenance"
        filters={<FilterSelect value={statusFilter} onChange={setStatusFilter} placeholder="Status" options={["Open", "In Progress", "Completed"]} />}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Maintenance" : "Schedule Maintenance"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
            <Field label="Vehicle" error={errors.vehicleId?.message}>
              <Select value={watch("vehicleId")} onValueChange={(v) => setValue("vehicleId", v)}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>{selectable.map((v) => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Maintenance Type" error={errors.type?.message}><Input {...register("type")} /></Field>
            <Field label="Technician" error={errors.technician?.message}><Input {...register("technician")} /></Field>
            <Field label="Cost" error={errors.cost?.message}><Input type="number" {...register("cost")} /></Field>
            <Field label="Start Date" error={errors.startDate?.message}><Input type="date" {...register("startDate")} /></Field>
            <Field label="End Date"><Input type="date" {...register("endDate")} /></Field>
            <Field label="Status">
              <Select value={watch("status")} onValueChange={(v) => setValue("status", v as FormValues["status"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{["Open", "In Progress", "Completed"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <div className="col-span-2"><Field label="Description" error={errors.description?.message}><Textarea rows={2} {...register("description")} /></Field></div>
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">{editing ? "Save changes" : "Schedule"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
