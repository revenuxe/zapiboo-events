import { familyServices, familySteps, familyFaqs } from "@/lib/family-service-catalog";
import { HomeHero } from "@/components/HomeHero";
import { HomeServiceGuide } from "@/components/HomeServiceGuide";
import { HomePreparation, HomeFinalCta } from "@/components/HomeSections";
import { serviceAreas } from "@/lib/seo";
import Image from "next/image";
import { EnquiryLink as Link } from "@/components/EnquiryLink";
import { ArrowUpRight, ChevronDown, PartyPopper, Check } from "lucide-react";
export default function Home() {
  return (
    <div className="modern-home">
      <HomeHero />
      <section id="celebration-categories" className="home-shell home-section">
        <div className="home-section-heading">
          <div>
            <span className="home-eyebrow">WHAT ARE YOU CELEBRATING?</span>
            <h2>
              Every celebration.
              <br />A beautiful possibility.
            </h2>
          </div>
          <p>
            From first birthdays to golden anniversaries.
            <br />
            Choose your occasion to get started.
          </p>
        </div>
        <div className="home-category-grid">
          {familyServices.map((c, i) => (
            <Link
              key={c.id}
              href={"/bangalore/" + c.id}
              className="home-category-card"
              style={{ backgroundColor: c.accent_color }}
            >
              <div className="home-category-top">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span className="home-category-arrow">
                  <ArrowUpRight size={20} />
                </span>
              </div>
              <div className="home-category-image">
                <Image
                  src={c.image_url}
                  alt={c.name}
                  fill
                  sizes="(max-width: 639px) 46vw, (max-width: 1199px) 30vw, 350px"
                  quality={60}
                />
              </div>
              <div className="home-category-caption">
                <h3>{c.name}</h3>
                <p>{c.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="home-category-foot">
          <PartyPopper size={16} />
          <p>One place for your special moments.</p>
          <span>Decorations, experiences, gifts and more.</span>
        </div>
      </section>
      <HomeServiceGuide />
      <section id="how-it-works" className="home-process">
        <div className="home-shell home-section">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">THREE SIMPLE STEPS</span>
              <h2>
                Your celebration.
                <br />
                Made personal.
              </h2>
            </div>
            <Link href="/contact" className="home-text-link">
              Get started <ArrowUpRight size={20} />
            </Link>
          </div>
          <div className="home-step-grid">
            {familySteps.map((s, i) => (
              <article key={s.title} className="home-step">
                <div className="home-step-top">
                  <span className="home-step-number">0{i + 1}</span>
                  <PartyPopper size={25} />
                </div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="home-shell home-section">
        <div className="home-pickup-grid">
          <div className="home-pickup-photo">
            <Image
              src="/services/birthday-events.webp"
              alt="Birthday celebration decorations"
              fill
              sizes="(min-width:1024px) 550px, 90vw"
              className="object-contain"
            />
          </div>
          <div className="home-pickup-copy">
            <span className="home-eyebrow">CELEBRATE YOUR WAY</span>
            <h2>
              Your special occasion.
              <br />
              Your kind of magic.
            </h2>
            <p>
              A birthday at home, a romantic surprise or a milestone with your family? Share your
              ideas and plan a celebration around the people you love.
            </p>
            <ul>
              {[
                "Share your date, venue, theme and budget",
                "Explore decorations, experiences and party extras",
                "Confirm inclusions, setup timing and payment",
              ].map((t) => (
                <li key={t}>
                  <Check size={17} />
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/contact" className="home-button">
              Tell us about your celebration <ArrowUpRight size={19} />
            </Link>
          </div>
        </div>
      </section>
      <HomePreparation />
      <section className="home-shell home-section">
        <div className="home-section-heading">
          <div>
            <span className="home-eyebrow">IN YOUR NEIGHBOURHOOD</span>
            <h2>Birthday decoration in Bangalore.</h2>
          </div>
          <p>Find your area and start a conversation.</p>
        </div>
        <div className="home-area-list home-area-list-full">
          {serviceAreas.map((a) => (
            <Link key={a.slug} href={"/areas/" + a.slug}>
              {a.name}
              <ArrowUpRight size={15} />
            </Link>
          ))}
        </div>
      </section>
      <section className="home-faq-section">
        <div className="home-shell home-faq-grid">
          <div>
            <span className="home-eyebrow">GOOD QUESTIONS</span>
            <h2>
              A little clarity.
              <br />A happier celebration.
            </h2>
            <p>
              Need help? <Link href="/contact">Talk to our team</Link>
            </p>
          </div>
          <div className="home-faq-list">
            {familyFaqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown size={19} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <HomeFinalCta />
    </div>
  );
}
