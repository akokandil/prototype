import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { messagesApi } from "@/services/api";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/admin/messages")({
  component: AdminMessages,
});

function AdminMessages() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");

  const messages = useQuery({ queryKey: ["admin", "messages"], queryFn: () => messagesApi.list() });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const readMutation = useMutation({
    mutationFn: ({ id, read }: { id: string; read: boolean }) => messagesApi.setRead(id, read),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => messagesApi.remove(id),
    onSuccess: () => {
      toast.success("Message deleted");
      invalidate();
    },
  });

  const rows = useMemo(() => {
    const list = messages.data ?? [];
    if (filter === "unread") return list.filter((m) => !m.read);
    if (filter === "read") return list.filter((m) => m.read);
    return list;
  }, [messages.data, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">Messages</h1>
          <p className="mt-1 text-sm text-muted-foreground">Enquiries submitted through the contact form.</p>
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-40" aria-label="Filter messages">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="unread">Unread</SelectItem>
            <SelectItem value="read">Read</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {messages.isLoading ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : rows.length === 0 ? (
        <EmptyState icon={Mail} title="No messages" description="New enquiries will show up here." />
      ) : (
        <div className="space-y-3">
          {rows.map((message) => (
            <article
              key={message.id}
              className={`rounded-xl border p-5 ${message.read ? "border-border bg-card" : "border-primary/40 bg-accent/40"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-medium">{message.subject}</h2>
                  <p className="text-xs text-muted-foreground">
                    {message.name} · {message.email} · {formatDate(message.createdAt)}
                  </p>
                </div>
                {message.read ? null : <Badge variant="secondary">New</Badge>}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{message.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => readMutation.mutate({ id: message.id, read: !message.read })}
                >
                  <MailOpen className="size-4" /> Mark as {message.read ? "unread" : "read"}
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <a href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject)}`}>Reply</a>
                </Button>
                <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(message.id)}>
                  <Trash2 className="size-4 text-destructive" /> Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
