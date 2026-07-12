import { createFileRoute } from "@tanstack/react-router";
import { Bell, Check } from "lucide-react";
import { useStore } from "@/lib/erp/store";
import { PageHeader } from "@/components/erp/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_app/notifications")({
  head: () => ({ meta: [{ title: "Notifications — TransitOps" }] }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { notifications, markNotificationRead, markAllRead } = useStore();

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Alerts for license expiry, maintenance and dispatch events"
        actions={<Button variant="outline" onClick={markAllRead}><Check className="mr-1.5 h-4 w-4" /> Mark all read</Button>}
      />
      <div className="space-y-2">
        {notifications.length === 0 && (
          <Card><CardContent className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
            <Bell className="h-8 w-8" /> No notifications
          </CardContent></Card>
        )}
        {notifications.map((n) => (
          <Card key={n.id} className={n.read ? "opacity-60" : ""}>
            <CardContent className="flex items-start gap-3 p-4">
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-muted-foreground" : "bg-primary"}`} />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{n.title}</p>
                <p className="text-sm text-muted-foreground">{n.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">{new Date(n.date).toLocaleString()}</p>
              </div>
              {!n.read && <Button variant="ghost" size="sm" onClick={() => markNotificationRead(n.id)}>Mark read</Button>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
