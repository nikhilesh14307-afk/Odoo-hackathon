import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useStore } from "@/lib/erp/store";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { hydrated, currentUser } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!hydrated) return;
    navigate({ to: currentUser ? "/dashboard" : "/login", replace: true });
  }, [hydrated, currentUser, navigate]);

  return (
    <div className="grid min-h-screen place-items-center bg-background">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}
