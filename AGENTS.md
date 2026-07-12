import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Truck, Loader2 } from "lucide-react";
import { useStore } from "@/lib/erp/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — TransitOps" }] }),
  component: LoginPage,
});

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(4, "Password is required"),
  remember: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

const demoAccounts = [
  { role: "Admin", email: "admin@transitops.com" },
  { role: "Fleet Manager", email: "manager@transitops.com" },
  { role: "Driver", email: "driver@transitops.com" },
  { role: "Safety Officer", email: "safety@transitops.com" },
  { role: "Financial Analyst", email: "finance@transitops.com" },
];

function LoginPage() {
  const { login, currentUser, hydrated } = useStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "admin@transitops.com", password: "password", remember: true },
  });

  useEffect(() => {
    if (hydrated && currentUser) navigate({ to: "/dashboard", replace: true });
  }, [hydrated, currentUser, navigate]);

  const onSubmit = (values: FormValues) => {
    setLoading(true);
    setTimeout(() => {
      const ok = login(values.email, values.password);
      setLoading(false);
      if (ok) navigate({ to: "/dashboard", replace: true });
    }, 500);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Truck className="h-6 w-6" />
          </div>
          <span className="text-lg font-bold">TransitOps</span>
        </div>
        <div>
          <h1 className="text-4xl font-extrabold leading-tight">Smart Transport Operations Platform</h1>
          <p className="mt-4 max-w-md text-sidebar-foreground/70">
            Manage your entire fleet — vehicles, drivers, trips, maintenance, fuel and cost analytics — from a single
            enterprise command center.
          </p>
        </div>
        <p className="text-sm text-sidebar-foreground/50">© {new Date().getFullYear()} TransitOps Logistics Inc.</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Truck className="h-6 w-6" />
            </div>
            <span className="text-lg font-bold">TransitOps</span>
          </div>
          <h2 className="text-2xl font-bold">Welcome back</h2>
          <p className="mt-1 text-sm text-muted-foreground">Sign in to your account to continue</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register("password")} />
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox defaultChecked onCheckedChange={(v) => setValue("remember", !!v)} /> Remember me
              </label>
              <button type="button" onClick={() => setForgotOpen(true)} className="text-sm font-medium text-primary hover:underline">
                Forgot password?
              </button>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign in
            </Button>
          </form>

          <div className="mt-6 rounded-lg border bg-muted/40 p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Demo accounts (password: password)</p>
            <div className="grid gap-1">
              {demoAccounts.map((a) => (
                <button
                  key={a.email}
                  onClick={() => {
                    setValue("email", a.email);
                    setValue("password", "password");
                  }}
                  className="flex items-center justify-between rounded px-2 py-1 text-left text-xs hover:bg-accent"
                >
                  <span className="font-medium">{a.role}</span>
                  <span className="text-muted-foreground">{a.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset your password</DialogTitle>
            <DialogDescription>
              Enter your email and we'll send you a reset link. (Demo only — no email is sent.)
            </DialogDescription>
          </DialogHeader>
          <Input placeholder="you@company.com" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setForgotOpen(false)}>Cancel</Button>
            <Button onClick={() => setForgotOpen(false)}>Send reset link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
