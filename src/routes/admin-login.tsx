import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/store/auth";

export const Route = createFileRoute("/admin-login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Owner login — Alcove" },
      { name: "description", content: "Sign in to the Alcove store admin dashboard." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Owner login — Alcove" },
      { property: "og:description", content: "Private store administration for Alcove." },
    ],
  }),
  component: AdminLoginPage,
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

type LoginValues = z.infer<typeof loginSchema>;

function AdminLoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, ready } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (ready && isAuthenticated) navigate({ to: "/admin", replace: true });
  }, [ready, isAuthenticated, navigate]);

  const onSubmit = async (values: LoginValues) => {
    setError(null);
    try {
      await login(values.email, values.password);
      toast.success("Welcome back");
      navigate({ to: "/admin", replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/40 px-4">
      <div className="w-full max-w-sm">
        <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
          <Link to="/">
            <ArrowLeft className="size-4" /> Back to store
          </Link>
        </Button>

        <div className="rounded-2xl border border-border bg-card p-8 shadow-[var(--shadow-soft)]">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Lock className="size-4" />
          </span>
          <h1 className="mt-5 text-2xl">Owner sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Private dashboard for managing products, orders and messages.
          </p>

          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
              {form.formState.errors.email ? (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...form.register("password")}
              />
              {form.formState.errors.password ? (
                <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
              ) : null}
            </div>

            {error ? (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive" role="alert">
                {error}
              </p>
            ) : null}

            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              Sign in
            </Button>
          </form>

          <p className="mt-6 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
            Demo credentials — email <span className="font-medium">admin@alcove.store</span>, password{" "}
            <span className="font-medium">alcove123</span>
          </p>
        </div>
      </div>
    </div>
  );
}
