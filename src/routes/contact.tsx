import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Mail, MapPin, Phone } from "lucide-react";
import { StorefrontLayout } from "@/components/storefront/StorefrontLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getSettingsSync, messagesApi } from "@/services/api";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Alcove — questions, orders and wholesale" },
      {
        name: "description",
        content:
          "Send the Alcove team a message about an order, a product or a wholesale enquiry. We reply within one business day.",
      },
      { property: "og:title", content: "Contact Alcove" },
      { property: "og:description", content: "Questions about an order or product? We reply within a day." },
    ],
  }),
  component: ContactPage,
});

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address").max(255),
  subject: z.string().trim().min(3, "Add a short subject").max(120),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(1000),
});

type ContactValues = z.infer<typeof contactSchema>;

function ContactPage() {
  const settings = getSettingsSync();
  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSubmit = async (values: ContactValues) => {
    try {
      await messagesApi.create(values);
      toast.success("Thanks! Your message is on its way.");
      form.reset();
    } catch {
      toast.error("Your message could not be sent. Please try again.");
    }
  };

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="eyebrow">We'd love to hear from you</p>
        <h1 className="mt-2 text-4xl">Contact us</h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">
          Questions about an order, a product, or stocking {settings.storeName} in your shop? Send a note and
          we'll reply within one business day.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5 rounded-xl border border-border bg-card p-6"
            noValidate
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" autoComplete="name" {...form.register("name")} />
                {form.formState.errors.name ? (
                  <p className="text-xs text-destructive" role="alert">
                    {form.formState.errors.name.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
                {form.formState.errors.email ? (
                  <p className="text-xs text-destructive" role="alert">
                    {form.formState.errors.email.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" {...form.register("subject")} />
              {form.formState.errors.subject ? (
                <p className="text-xs text-destructive" role="alert">
                  {form.formState.errors.subject.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" rows={6} {...form.register("message")} />
              {form.formState.errors.message ? (
                <p className="text-xs text-destructive" role="alert">
                  {form.formState.errors.message.message}
                </p>
              ) : null}
            </div>

            <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              Send message
            </Button>
          </form>

          <aside className="h-fit space-y-4 rounded-xl border border-border bg-secondary/40 p-6 text-sm">
            <h2 className="text-lg">Other ways to reach us</h2>
            <p className="flex items-start gap-2 text-muted-foreground">
              <Mail className="mt-0.5 size-4 shrink-0" />
              <a href={`mailto:${settings.contactEmail}`} className="hover:text-foreground">
                {settings.contactEmail}
              </a>
            </p>
            <p className="flex items-start gap-2 text-muted-foreground">
              <Phone className="mt-0.5 size-4 shrink-0" />
              {settings.phone}
            </p>
            <p className="flex items-start gap-2 text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              {settings.address}
            </p>
            <p className="pt-2 text-xs text-muted-foreground">
              Support hours: Monday to Friday, 9am – 5pm PT.
            </p>
          </aside>
        </div>
      </div>
    </StorefrontLayout>
  );
}
