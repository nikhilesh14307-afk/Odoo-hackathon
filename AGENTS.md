import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useStore } from "@/lib/erp/store";
import { AppLayout } from "@/components/erp/AppLayout";

export const Route = createFileRoute("/_app")({
  component: AppRoute,
});

function AppRoute() {
  const { hydrated, currentUser } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (hydrated && !currentUser) navigate({ to: "/login", replace: true });
  }, [hydrated, currentUser, navigate]);

  if (!hydrated || !currentUser) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}
