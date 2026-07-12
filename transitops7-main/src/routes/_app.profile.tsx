import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useStore } from "@/lib/erp/store";
import { PageHeader } from "@/components/erp/AppLayout";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({ meta: [{ title: "Profile — TransitOps" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { currentUser, updateProfile } = useStore();
  const [name, setName] = useState(currentUser?.name ?? "");
  const [email, setEmail] = useState(currentUser?.email ?? "");

  if (!currentUser) return null;

  const save = () => { updateProfile({ name, email }); toast.success("Profile updated"); };

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Manage your account details" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
              {currentUser.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-lg font-semibold">{currentUser.name}</p>
              <p className="text-sm text-muted-foreground">{currentUser.email}</p>
            </div>
            <StatusBadge status={currentUser.role} />
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Account Details</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div><Label>Full Name</Label><Input className="mt-1.5" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div><Label>Email</Label><Input className="mt-1.5" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><Label>Role</Label><Input className="mt-1.5" value={currentUser.role} disabled /></div>
            <div className="sm:col-span-2"><Button onClick={save}>Save changes</Button></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
