"use client";

import { HeadingText } from "@/components/HeadingText";
import Image from "next/image";
import { EnquiryLink as Link } from "@/components/EnquiryLink";
import { ArrowUpRight, Heart, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { businessContact } from "@/lib/seo";

export function LandingHero({
  eyebrow,
  title,
  description,
  href,
  action,
  image,
  imageAlt,
  children,
  whatsappMessage,
}: {
  eyebrow: string;
  title: ReactNode;
  description: string;
  href?: string;
  action?: string;
  image?: string;
  imageAlt?: string;
  children?: ReactNode;
  whatsappMessage?: string;
}) {
  const sellHref = "/contact";

  return (
    <section className="landing-hero">
      <div className="home-shell landing-hero-grid">
        <div className="landing-hero-copy">
          <span className="home-eyebrow">
            <span className="home-status-dot" />
            {eyebrow}
          </span>
          <h1>
            <HeadingText>{title}</HeadingText>
          </h1>
          <p>{description}</p>
          {href && (
            <div className="home-hero-actions">
              <Link href={href || sellHref} className="home-button">
                {action || "Plan your celebration"}
                <ArrowUpRight size={19} />
              </Link>
              <a
                href={
                  businessContact.whatsappHref +
                  "?text=" +
                  encodeURIComponent(
                    whatsappMessage ??
                      "Hi Zapiboo, I would like to plan a celebration in Bangalore. Could you help me with availability and details?",
                  )
                }
                target="_blank"
                rel="noopener noreferrer"
                className="home-whatsapp-button"
              >
                <WhatsAppIcon className="size-[18px]" monochrome />
                Chat on WhatsApp <ArrowUpRight size={18} />
              </a>
            </div>
          )}
          <div className="landing-hero-notes">
            <span>
              <MapPin size={14} />
              Made for Bangalore
            </span>
            <span>
              <Heart size={14} />
              Your occasion. Your memories.
            </span>
          </div>
        </div>
        {image ? (
          <div className="landing-art-wrap">
            <div className="landing-art-card">
              <span className="home-eyebrow">A LITTLE CELEBRATION MAGIC</span>
              <Image
                quality={60}
                src={image}
                alt={imageAlt || ""}
                width={480}
                height={360}
                preload
                sizes="(min-width: 1024px) 430px, 85vw"
              />
              <div>
                <strong>{imageAlt}</strong>
                <span>
                  <ArrowUpRight size={22} />
                </span>
              </div>
            </div>
            <span className="landing-art-sticker">
              PLAN.
              <br />
              CELEBRATE.
            </span>
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
