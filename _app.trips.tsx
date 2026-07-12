import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Pencil, Trash2, AlertTriangle } from "lucide-react";
import { useStore, can } from "@/lib/erp/store";
import type { Driver } from "@/lib/erp/types";
import { PageHeader } from "@/components/erp/AppLayout";
import { DataTable, type Column } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { Field, FilterSelect } from "./_app.vehicles";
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

export const Route = createFileRoute("/_app/drivers")({
  head: () => ({ meta: [{ title: "Driver Management — TransitOps" }] }),
  component: DriversPage,
});

const schema = z.object({
  name: z.string().min(1, "Required"),
  employeeId: z.string().min(1, "Required"),
  licenseNumber: z.string().min(1, "Required"),
  licenseCategory: z.string().min(1, "Required"),
  licenseExpiry: z.string().min(1, "Required"),
  phone: z.string().min(1, "Required"),
  email: z.string().email(),
  address: z.string().min(1, "Required"),
  safetyScore: z.coerce.number().min(0).max(100),
  joiningDate: z.string().min(1, "Required"),
  status: z.enum(["Available", "On Trip", "Off Duty", "Suspended"]),
});
type FormValues = z.infer<typeof schema>;

function DriversPage() {
  const { drivers, addDriver, updateDriver, deleteDriver, settings, currentUser } = useStore();
  const editable = can(currentUser?.role, "drivers");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Driver | null>(null);
  const [toDelete, setToDelete] = useState<Driver | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const openNew = () => {
    setEditing(null);
    reset({ name: "", employeeId: "", licenseNumber: "", licenseCategory: settings.licenseCategories[0], licenseExpiry: "", phone: "", email: "", address: "", safetyScore: 80, joiningDate: "", status: "Available" });
    setOpen(true);
  };
  const openEdit = (d: Driver) => { setEditing(d); reset(d); setOpen(true); };

  const onSubmit = (values: FormValues) => {
    if (editing) updateDriver({ ...editing, ...values });
    else addDriver(values);
    setOpen(false);
  };

  const isExpired = (d: Driver) => new Date(d.licenseExpiry) < new Date();

  const filtered = drivers.filter(
    (d) => (statusFilter === "all" || d.status === statusFilter) && (catFilter === "all" || d.licenseCategory === catFilter),
  );

  const columns: Column<Driver>[] = [
    { key: "name", header: "Driver", sortValue: (r) => r.name, render: (r) => (
      <div><p className="font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.employeeId}</p></div>
    ) },
    { key: "licenseNumber", header: "License", sortValue: (r) => r.licenseNumber, render: (r) => (
      <div className="flex items-center gap-1.5">
        <span>{r.licenseNumber}</span>
        {isExpired(r) && <AlertTriangle className="h-3.5 w-3.5 text-destructive" />}
      </div>
    ) },
    { key: "licenseCategory", header: "Category", sortValue: (r) => r.licenseCategory },
    { key: "licenseExpiry", header: "Expiry", sortValue: (r) => r.licenseExpiry, render: (r) => (
      <span className={isExpired(r) ? "text-destructive font-medium" : ""}>{r.licenseExpiry}</span>
    ) },
    { key: "safetyScore", header: "Safety", sortValue: (r) => r.safetyScore, render: (r) => (
      <span className={r.safetyScore >= 85 ? "text-success font-medium" : r.safetyScore >= 70 ? "text-warning font-medium" : "text-destructive font-medium"}>{r.safetyScore}</span>
    ) },
    { key: "phone", header: "Phone", sortValue: (r) => r.phone },
    { key: "status", header: "Status", sortValue: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
    { key: "actions", header: "", render: (r) => (
      <div className="flex justify-end gap-1">
        {editable && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(r)}><Pencil className="h-4 w-4" /></Button>}
        {editable && <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setToDelete(r)}><Trash2 className="h-4 w-4" /></Button>}
      </div>
    ), className: "text-right" },
  ];

  return (
    <div>
      <PageHeader
        title="Driver Management"
        subtitle="Manage drivers, licenses and safety scores"
        actions={editable && <Button onClick={openNew}><Plus className="mr-1.5 h-4 w-4" /> Add Driver</Button>}
      />
      <DataTable
        rows={filtered}
        columns={columns}
        searchKeys={["name", "employeeId", "licenseNumber"]}
        exportName="drivers"
        filters={
          <div className="flex flex-wrap gap-2">
            <FilterSelect value={statusFilter} onChange={setStatusFilter} placeholder="Status" options={["Available", "On Trip", "Off Duty", "Suspended"]} />
            <FilterSelect value={catFilter} onChange={setCatFilter} placeholder="Category" options={settings.licenseCategories} />
          </div>
        }
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Driver" : "Add Driver"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
            <Field label="Driver Name" error={errors.name?.message}><Input {...register("name")} /></Field>
            <Field label="Employee ID" error={errors.employeeId?.message}><Input {...register("employeeId")} /></Field>
            <Field label="License Number" error={errors.licenseNumber?.message}><Input {...register("licenseNumber")} /></Field>
            <Field label="License Category">
              <Select value={watch("licenseCategory")} onValueChange={(v) => setValue("licenseCategory", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{settings.licenseCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="License Expiry" error={errors.licenseExpiry?.message}><Input type="date" {...register("licenseExpiry")} /></Field>
            <Field label="Phone" error={errors.phone?.message}><Input {...register("phone")} /></Field>
            <Field label="Email" error={errors.email?.message}><Input {...register("email")} /></Field>
            <Field label="Safety Score" error={errors.safetyScore?.message}><Input type="number" {...register("safetyScore")} /></Field>
            <Field label="Joining Date" error={errors.joiningDate?.message}><Input type="date" {...register("joiningDate")} /></Field>
            <Field label="Status">
              <Select value={watch("status")} onValueChange={(v) => setValue("status", v as FormValues["status"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{["Available", "On Trip", "Off Duty", "Suspended"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <div className="col-span-2"><Field label="Address" error={errors.address?.message}><Input {...register("address")} /></Field></div>
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">{editing ? "Save changes" : "Add driver"}</Button>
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
            <AlertDialogAction onClick={() => { if (toDelete) deleteDriver(toDelete.id); setToDelete(null); }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
