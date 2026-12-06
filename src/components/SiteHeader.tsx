"use client";

import { useRef, useState } from "react";
import { EnquiryLink as Link } from "@/components/EnquiryLink";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Grid2X2, MapPin, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/Logo";
import { familyServices } from "@/lib/family-service-catalog";

const primaryLinks = [
  { to: "/bangalore/birthday-decoration", label: "Birthdays" },
  { to: "/bangalore/kids-birthday-party", label: "Kids parties" },
  { to: "/bangalore/candlelight-dinner", label: "Experiences" },
];
const primaryIds = new Set(["birthday-decoration", "kids-birthday-party", "candlelight-dinner"]);
const moreServices = familyServices.filter((service) => !primaryIds.has(service.id));

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const focusEnquiryAfterClose = useRef(false);
  const pathname = usePathname();
  const active = (path: string) => pathname === path || pathname.startsWith(path + "/");
  const moreActive = moreServices.some((service) => active("/bangalore/" + service.id));
  return (
    <header className="celebration-header">
      <div className="celebration-header-inner">
        <div className="celebration-header-brand">
          <Logo
            className="celebration-header-logo"
            imageClassName="celebration-header-logo-image"
          />
          <Link
            className="celebration-header-city"
            href="/areas"
            aria-label="Explore celebration areas in Bengaluru"
          >
            <span className="celebration-header-city-icon">
              <MapPin size={16} />
            </span>
            <span>
              <small>Celebrating in</small>
              <strong>
                Bengaluru <ChevronDown size={12} />
              </strong>
            </span>
          </Link>
        </div>
        <nav className="celebration-header-nav" aria-label="Main navigation">
          {primaryLinks.map((link) => (
            <Link
              key={link.to}
              href={link.to}
              prefetch={true}
              aria-current={active(link.to) ? "page" : undefined}
              className={active(link.to) ? "is-active" : ""}
            >
              {link.label}
            </Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={`celebration-header-more${moreActive ? " is-active" : ""}`}>
                <Grid2X2 size={14} />
                More celebrations <ChevronDown size={13} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="celebration-header-dropdown"
              align="center"
              sideOffset={20}
              collisionPadding={16}
            >
              <DropdownMenuLabel className="celebration-header-dropdown-label">
                A little magic for every occasion
              </DropdownMenuLabel>
              <div className="celebration-header-dropdown-grid">
                {moreServices.map((service) => (
                  <DropdownMenuItem asChild key={service.id}>
                    <Link
                      href={"/bangalore/" + service.id}
                      className="celebration-header-category"
                      aria-current={active("/bangalore/" + service.id) ? "page" : undefined}
                    >
                      <span style={{ backgroundColor: service.accent_color }}>
                        <Image
                          src={service.image_url}
                          alt=""
                          width={44}
                          height={36}
                          sizes="44px"
                          quality={60}
                        />
                      </span>
                      <span>
                        <strong>{service.name}</strong>
                        <small>{service.tagline}</small>
                      </span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </DropdownMenuItem>
                ))}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/bangalore" className="celebration-header-all">
                  Explore all celebrations <ArrowUpRight size={15} />
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
        <div className="celebration-header-actions">
          <Link
            href="/contact"
            className="celebration-header-plan"
            aria-label="Plan your celebration"
          >
            <span className="celebration-header-plan-full">Plan your celebration</span>
            <span className="celebration-header-plan-short">Let&apos;s plan</span>
            <ArrowUpRight size={17} />
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button type="button" className="celebration-header-menu" aria-label="Open menu">
                <Menu size={21} />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="celebration-mobile-menu"
              onCloseAutoFocus={(event) => {
                if (!focusEnquiryAfterClose.current) return;
                focusEnquiryAfterClose.current = false;
                event.preventDefault();
                requestAnimationFrame(() =>
                  window.dispatchEvent(new CustomEvent("zapiboo:enquiry")),
                );
              }}
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="celebration-mobile-brand">
                <Logo imageClassName="h-9" />
                <p>GOOD MOMENTS START HERE</p>
              </div>
              <Link
                href="/areas"
                className="celebration-mobile-city"
                onClick={() => setOpen(false)}
              >
                <MapPin size={17} />
                <span>
                  Bengaluru<small>Find your neighbourhood</small>
                </span>
                <ArrowUpRight size={17} />
              </Link>
              <nav aria-label="Celebration categories" className="celebration-mobile-links">
                {familyServices.map((service) => (
                  <Link
                    key={service.id}
                    href={"/bangalore/" + service.id}
                    onClick={() => setOpen(false)}
                    aria-current={active("/bangalore/" + service.id) ? "page" : undefined}
                  >
                    <span
                      className="celebration-mobile-thumbnail"
                      style={{ backgroundColor: service.accent_color }}
                    >
                      <Image
                        src={service.image_url}
                        alt=""
                        width={36}
                        height={29}
                        sizes="36px"
                        quality={60}
                      />
                    </span>
                    <span>{service.name}</span>
                    <ArrowUpRight size={13} />
                  </Link>
                ))}
              </nav>
              <div className="celebration-mobile-bottom">
                <Link
                  href="/contact"
                  className="celebration-header-plan"
                  onClick={() => {
                    focusEnquiryAfterClose.current = true;
                    setOpen(false);
                  }}
                >
                  Plan your celebration <ArrowUpRight size={17} />
                </Link>

              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
