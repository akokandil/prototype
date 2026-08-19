import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/services/api";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: () => {
    if (!getAdminSession()) {
      throw redirect({ to: "/admin-login" });
    }
  },
  head: () => ({
    meta: [
      { title: "Admin dashboard — Alcove" },
      { name: "description", content: "Private Alcove store administration." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <AdminShell>
      <Outlet />
    </AdminShell>
  );
}
