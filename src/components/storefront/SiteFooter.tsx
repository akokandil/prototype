import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Mail, MapPin, Phone, Twitter } from "lucide-react";
import { getSettingsSync } from "@/services/api";

export function SiteFooter() {
  const settings = getSettingsSync();

  return (
    <footer className="mt-24 border-t border-border bg-secondary/50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="font-display text-2xl">{settings.storeName}</div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">{settings.description}</p>
          <div className="mt-5 flex gap-3">
            <a
              href={settings.socials.instagram}
              aria-label="Instagram"
              className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:text-primary"
            >
              <Instagram className="size-4" />
            </a>
            <a
              href={settings.socials.twitter}
              aria-label="X"
              className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:text-primary"
            >
              <Twitter className="size-4" />
            </a>
            <a
              href={settings.socials.facebook}
              aria-label="Facebook"
              className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:text-primary"
            >
              <Facebook className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link to="/" className="hover:text-foreground">
                Home
              </Link>
            </li>
            <li>
              <Link to="/products" className="hover:text-foreground">
                All products
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-foreground">
                Cart
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-foreground">
                Contact us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-medium">Get in touch</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 size-4 shrink-0" />
              <a href={`mailto:${settings.contactEmail}`} className="hover:text-foreground">
                {settings.contactEmail}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 size-4 shrink-0" />
              <span>{settings.phone}</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              <span>{settings.address}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            © {new Date().getFullYear()} {settings.storeName}. All rights reserved.
          </span>
          <Link to="/admin-login" className="hover:text-foreground">
            Owner login
          </Link>
        </div>
      </div>
    </footer>
  );
}
