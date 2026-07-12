import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { X, Plus } from "lucide-react";
import { toast } from "sonner";
import { useStore, can } from "@/lib/erp/store";
import type { Settings } from "@/lib/erp/types";
import { PageHeader } from "@/components/erp/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: "Settings — TransitOps" }] }),
  component: SettingsPage,
});

type ListKey = "regions" | "vehicleTypes" | "expenseCategories" | "licenseCategories";
const lists: { key: ListKey; label: string }[] = [
  { key: "regions", label: "Regions" },
  { key: "vehicleTypes", label: "Vehicle Types" },
  { key: "expenseCategories", label: "Expense Categories" },
  { key: "licenseCategories", label: "License Categories" },
];

function SettingsPage() {
  const { settings, updateSettings, currentUser } = useStore();
  const editable = can(currentUser?.role, "settings");
  const [draft, setDraft] = useState<Settings>(settings);
  const [inputs, setInputs] = useState<Record<string, string>>({});

  const addItem = (key: ListKey) => {
    const val = (inputs[key] ?? "").trim();
    if (!val) return;
    setDraft((d) => ({ ...d, [key]: [...d[key], val] }));
    setInputs((i) => ({ ...i, [key]: "" }));
  };
  const removeItem = (key: ListKey, item: string) =>
    setDraft((d) => ({ ...d, [key]: d[key].filter((x) => x !== item) }));

  const save = () => { updateSettings(draft); toast.success("Settings saved"); };

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Configure company details and operational categories"
        actions={editable && <Button onClick={save}>Save changes</Button>}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Company</CardTitle></CardHeader>
          <CardContent>
            <Label>Company Name</Label>
            <Input className="mt-1.5" disabled={!editable} value={draft.companyName} onChange={(e) => setDraft((d) => ({ ...d, companyName: e.target.value }))} />
          </CardContent>
        </Card>
        {lists.map(({ key, label }) => (
          <Card key={key}>
            <CardHeader><CardTitle className="text-base">{label}</CardTitle></CardHeader>
            <CardContent>
              <div className="mb-3 flex flex-wrap gap-2">
                {draft[key].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm">
                    {item}
                    {editable && <button onClick={() => removeItem(key, item)}><X className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" /></button>}
                  </span>
                ))}
              </div>
              {editable && (
                <div className="flex gap-2">
                  <Input placeholder={`Add ${label.toLowerCase()}`} value={inputs[key] ?? ""} onChange={(e) => setInputs((i) => ({ ...i, [key]: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem(key))} />
                  <Button type="button" variant="outline" size="icon" onClick={() => addItem(key)}><Plus className="h-4 w-4" /></Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
