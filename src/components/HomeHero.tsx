"use client";

import { familyServices, type FamilyService } from "@/lib/family-service-catalog";
import Image from "next/image";
import { EnquiryLink as Link } from "@/components/EnquiryLink";
import { ArrowUpRight, MapPin, PartyPopper, ShieldCheck } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { businessContact } from "@/lib/seo";

export function HomeHero({
  categories = familyServices,
  detail,
}: {
  categories?: readonly FamilyService[];
  detail?: {
    title: string;
    description: string;
    image: string;
    secondaryImage: string;
    href: string;
    relatedHref: string;
    relatedName: string;
    label: string;
  };
}) {
  const sellHref = detail?.href ?? "/contact";
  const whatsappHref =
    businessContact.whatsappHref +
    "?text=" +
    encodeURIComponent(
      detail
        ? `Hi Zapiboo, I would like to enquire about ${detail.title} in Bangalore. Could you help me with availability and details?`
        : "Hi Zapiboo, I would like to plan a celebration in Bangalore. Could you help me with availability and details?",
    );

  return (
    <section
      id="plan-celebration"
      className="home-hero"
      aria-label="Plan your celebration in Bangalore"
    >
      <div className="home-shell home-hero-grid">
        <div className="home-hero-copy">
          <span className="home-eyebrow">
            <span className="home-status-dot" />
            {detail?.label ?? "BIRTHDAYS, SURPRISES & MORE"}
          </span>
          <h1>
            {detail?.title ?? "Celebrate your"}
            <br />
            <span className="home-loved">
              {detail ? "in Bangalore." : "moments."}
              <svg viewBox="0 0 400 20" aria-hidden="true">
                <path d="M4 14 Q180 -5 394 10" />
              </svg>
            </span>
          </h1>
          <p>
            {detail?.description ?? (
              <>
                Birthday decoration in Bangalore, joyful kids’ parties and thoughtful surprises.
                Share your occasion and let&apos;s make your next celebration personal.
              </>
            )}
          </p>
          <div className="home-hero-actions">
            <Link href={sellHref} className="home-button">
              Plan your celebration <ArrowUpRight size={20} />
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="home-whatsapp-button"
            >
              <WhatsAppIcon className="size-[18px]" monochrome />
              Chat on WhatsApp <ArrowUpRight size={18} />
            </a>
          </div>
          <div className="home-hero-notes">
            <span>
              <MapPin size={15} />
              Bangalore
            </span>
            <span>
              <ShieldCheck size={16} />
              Clear steps. Personal support.
            </span>
          </div>
        </div>
        <div className="home-collage" aria-label="Celebration inspiration">
          <span className="home-collage-orbit" />
          <div className="home-mini-note">
            <PartyPopper size={18} />
            Your special moment.
          </div>
          <Link
            href={detail?.href ?? "/bangalore/birthday-decoration"}
            className="home-display-card home-display-toys"
          >
            <div className="home-display-label">
              <span>{detail?.label ?? "BIRTHDAY DECORATIONS"}</span>
              <ArrowUpRight size={18} />
            </div>
            <Image
              quality={60}
              src={detail?.image ?? "/services/celebrations/birthday-decoration-white.webp"}
              alt={detail?.title ?? "Birthday party decorations"}
              width={440}
              height={330}
              sizes="(max-width: 639px) 68vw, 360px"
              preload
            />
            <div className="home-display-bottom">
              <strong>
                Big moments.
                <br />
                Beautiful memories.
              </strong>
              <span className="home-round-arrow">
                <ArrowUpRight size={22} />
              </span>
            </div>
          </Link>
          <Link
            href={detail?.relatedHref ?? "/bangalore/kids-birthday-party"}
            className="home-display-card home-display-books"
          >
            <span>{detail?.relatedName ?? "KIDS’ PARTIES"}</span>
            <Image
              quality={60}
              src={detail?.secondaryImage ?? categories[1].image_url}
              alt={detail?.relatedName ?? "Kids birthday party inspiration"}
              width={200}
              height={170}
            />
            <strong>
              Made for their big day <ArrowUpRight size={15} />
            </strong>
          </Link>
          <div className="home-circle-stamp">
            <PartyPopper size={23} />
            <span>
              PLAN.
              <br />
              CELEBRATE.
            </span>
          </div>
          <div className="home-pickup-note">
            <span>
              <ShieldCheck size={21} />
            </span>
            <div>
              <strong>Your moments. Your decision.</strong>
              <small>Plan the details with our team.</small>
            </div>
          </div>
        </div>
      </div>
      <div className="home-values-strip">
        <span>Decorations, parties & more</span>
        <span aria-hidden="true">✳</span>
        <span>Celebrations made simpler</span>
        <span aria-hidden="true">✳</span>
        <span>Made for Bangalore</span>
      </div>
    </section>
  );
}
