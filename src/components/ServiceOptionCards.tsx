import { EnquiryLink as Link } from "@/components/EnquiryLink";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  getCelebrationOption,
  optionThumbnail,
  optionPath,
  optionStory,
} from "@/lib/celebration-options";

export function ServiceOptionCards({ types, href }: { types: readonly string[]; href: string }) {
  const area = new URL(href, "https://www.zapiboo.com").searchParams.get("area");
  return (
    <section
      id="celebration-details"
      className="service-options home-shell"
      aria-labelledby="service-options-heading"
    >
      <div className="service-options-heading">
        <div>
          <span className="home-eyebrow">FIND YOUR INSPIRATION</span>
          <h2 id="service-options-heading">
            Little details.
            <br />
            Extraordinary moments.
          </h2>
        </div>
        <p>
          Find a style that feels like you. Explore the ideas, see what to plan, and make it your
          own.
        </p>
      </div>
      <div className="celebration-editorial-grid">
        {types.map((type, index) => (
          <article className="celebration-editorial-card" key={type}>
            <Link
              className="service-option-link celebration-editorial-link"
              href={
                optionPath(getCelebrationOption(type)) +
                (area ? "?" + new URLSearchParams({ area }) : "")
              }
            >
              <div className="celebration-editorial-art">
                <span className="celebration-editorial-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="celebration-editorial-label">{optionStory(type).label}</span>
                <span className="celebration-editorial-thumbnail">
                  <Image
                    src={optionThumbnail(type)}
                    alt={`${type} inspiration`}
                    width={96}
                    height={72}
                    sizes="96px"
                    quality={60}
                  />
                </span>
              </div>
              <div className="celebration-editorial-copy">
                <h3>{type}</h3>
                <p>{optionStory(type).intro}</p>
                <span className="celebration-editorial-cta">
                  Explore this celebration <ArrowUpRight size={17} />
                </span>
              </div>
            </Link>
          </article>
        ))}
      </div>
      <p className="service-options-note">
        Have something else in mind?{" "}
        <Link href={href}>
          Let&apos;s plan it together <ArrowUpRight size={14} />
        </Link>
      </p>
    </section>
  );
}
