"use client";
import { familyServices } from "@/lib/family-service-catalog";
import { ContactActions } from "@/components/ContactActions";
import { servicesPaused, openingSoonHref } from "@/lib/launch-status";
import { EnquiryLink as Link } from "@/components/EnquiryLink";
import { Instagram, Youtube } from "lucide-react";
import { businessContact } from "@/lib/seo";
import { Logo } from "@/components/Logo";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Celebrations", to: "/bangalore" },
      { label: "How it works", to: "/#how-it-works" },
      { label: "About us", to: "/about" },
      { label: "Service areas", to: "/areas" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    title: "Categories",
    links: [
      ...familyServices.map((service) => ({ label: service.name, to: `/bangalore/${service.id}` })),
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Talk to our team", to: "/contact" },
      { label: "Privacy policy", to: "/privacy" },
      { label: "Terms of service", to: "/terms" },
    ],
  },
] as const;

export function SiteFooter() {
  const categories = familyServices;
  const currentColumns = columns.map((column) => ({
    ...column,
    links:
      column.title === "Categories"
        ? categories.map((category) => ({
            label: category.name,
            to: `/bangalore/${category.id}`,
          }))
        : column.links,
  }));
  return (
    <footer className="bg-secondary/35 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-7xl rounded-[2rem] border border-border bg-card px-6 py-10 shadow-soft sm:px-10 lg:px-11 lg:py-12">
        <div className="grid gap-10 lg:grid-cols-[1.75fr_repeat(3,1fr)] lg:gap-8">
          <div className="max-w-md">
            <Logo imageClassName="h-12 md:h-14" />
            <p className="mt-7 text-base leading-relaxed text-muted-foreground">
              Birthday decorations, kids’ parties, anniversaries and special experiences in Bangalore. Start with your occasion.
            </p>
            <address className="mt-5 text-sm not-italic leading-relaxed text-muted-foreground">
              <a href={businessContact.mapsHref} target="_blank" rel="noreferrer" className="hover:text-primary">{businessContact.address}</a>
              <br />
              <a href={businessContact.phoneHref} className="mt-2 inline-block font-semibold text-primary">{businessContact.displayPhone}</a>
            </address>
            <ContactActions />
            <div className="mt-6 flex items-center gap-4">
              <a
                href={servicesPaused ? openingSoonHref : "https://www.instagram.com/zapiboo/"}
                target="_blank"
                rel="noreferrer"
                aria-label="Zapiboo on Instagram"
                className="text-foreground transition-colors hover:text-primary"
              >
                <Instagram className="size-5" />
              </a>
              <a
                href={servicesPaused ? openingSoonHref : "https://www.youtube.com/@Zapiboo"}
                target="_blank"
                rel="noreferrer"
                aria-label="Zapiboo on YouTube"
                className="text-foreground transition-colors hover:text-primary"
              >
                <Youtube className="size-5" />
              </a>
            </div>
          </div>
          {currentColumns.map((column) => (
            <div key={column.title}>
              <h2 className="text-sm font-bold text-foreground">{column.title}</h2>
              <ul className="mt-6 space-y-4 text-sm">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.to}
                      prefetch={false}
                      className="text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Zapiboo. All rights reserved.</p>
          <nav
            aria-label="Legal links"
            className="flex flex-nowrap justify-between gap-2 whitespace-nowrap text-xs sm:gap-6 sm:text-sm"
          >
            <Link href="/privacy" className="transition-colors hover:text-primary">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-primary">
              Terms of Service
            </Link>
            <Link href="/contact" className="transition-colors hover:text-primary">
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
