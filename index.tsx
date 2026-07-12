import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { useStore, can } from "@/lib/erp/store";
import type { Expense } from "@/lib/erp/types";
import { PageHeader } from "@/components/erp/AppLayout";
import { DataTable, type Column } from "@/components/erp/DataTable";
import { money } from "@/components/erp/StatusBadge";
import { Field, FilterSelect } from "./_app.vehicles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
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

export const Route = createFileRoute("/_app/expenses")({
  head: () => ({ meta: [{ title: "Expenses — TransitOps" }] }),
  component: ExpensesPage,
});

const types = ["Fuel", "Maintenance", "Toll", "Parking", "Insurance", "Miscellaneous"] as const;

const schema = z.object({
  vehicleId: z.string().optional(),
  tripId: z.string().optional(),
  type: z.enum(types),
  amount: z.coerce.number().min(0),
  date: z.string().min(1, "Required"),
  description: z.string().min(1, "Required"),
});
type FormValues = z.infer<typeof schema>;

function ExpensesPage() {
  const { expenses, vehicles, trips, addExpense, deleteExpense, currentUser } = useStore();
  const editable = can(currentUser?.role, "expenses");
  const [open, setOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState("all");

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const openNew = () => {
    reset({ vehicleId: "none", tripId: "none", type: "Fuel", amount: 0, date: new Date().toISOString().slice(0, 10), description: "" });
    setOpen(true);
  };
  const onSubmit = (values: FormValues) => {
    addExpense({ ...values, vehicleId: values.vehicleId === "none" ? undefined : values.vehicleId, tripId: values.tripId === "none" ? undefined : values.tripId });
    setOpen(false);
  };

  const vName = (id?: string) => (id ? vehicles.find((v) => v.id === id)?.name ?? "—" : "—");
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const fuelC = expenses.filter((e) => e.type === "Fuel").reduce((s, e) => s + e.amount, 0);
  const maintC = expenses.filter((e) => e.type === "Maintenance").reduce((s, e) => s + e.amount, 0);
  const otherC = total - fuelC - maintC;
  const filtered = expenses.filter((e) => typeFilter === "all" || e.type === typeFilter);

  const columns: Column<Expense>[] = [
    { key: "date", header: "Date", sortValue: (r) => r.date },
    { key: "type", header: "Type", sortValue: (r) => r.type },
    { key: "vehicleId", header: "Vehicle", render: (r) => vName(r.vehicleId) },
    { key: "description", header: "Description", render: (r) => <span className="text-muted-foreground">{r.description}</span> },
    { key: "amount", header: "Amount", sortValue: (r) => r.amount, render: (r) => <span className="font-medium">{money(r.amount)}</span> },
    { key: "actions", header: "", render: (r) => (editable ? <div className="flex justify-end"><Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteExpense(r.id)}><Trash2 className="h-4 w-4" /></Button></div> : null), className: "text-right" },
  ];

  return (
    <div>
      <PageHeader
        title="Expense Management"
        subtitle="Track all operational costs across the fleet"
        actions={editable && <Button onClick={openNew}><Plus className="mr-1.5 h-4 w-4" /> Add Expense</Button>}
      />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Total Operational Cost", total], ["Fuel Cost", fuelC], ["Maintenance Cost", maintC], ["Other Expenses", otherC]].map(([label, val]) => (
          <Card key={label as string}><CardContent className="p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-xl font-bold">{money(val as number)}</p></CardContent></Card>
        ))}
      </div>
      <DataTable
        rows={filtered}
        columns={columns}
        searchKeys={["description", "type"]}
        exportName="expenses"
        filters={<FilterSelect value={typeFilter} onChange={setTypeFilter} placeholder="Type" options={[...types]} />}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Add Expense</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
            <Field label="Expense Type">
              <Select value={watch("type")} onValueChange={(v) => setValue("type", v as FormValues["type"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Amount" error={errors.amount?.message}><Input type="number" {...register("amount")} /></Field>
            <Field label="Vehicle (optional)">
              <Select value={watch("vehicleId")} onValueChange={(v) => setValue("vehicleId", v)}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent><SelectItem value="none">None</SelectItem>{vehicles.map((v) => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Trip (optional)">
              <Select value={watch("tripId")} onValueChange={(v) => setValue("tripId", v)}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent><SelectItem value="none">None</SelectItem>{trips.map((t) => <SelectItem key={t.id} value={t.id}>{t.tripNumber}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Date" error={errors.date?.message}><Input type="date" {...register("date")} /></Field>
            <div className="col-span-2"><Field label="Description" error={errors.description?.message}><Input {...register("description")} /></Field></div>
            <DialogFooter className="col-span-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">Add expense</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
