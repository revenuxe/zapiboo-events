import { familyServices } from "@/lib/family-service-catalog";
import { EnquiryLink as Link } from "@/components/EnquiryLink";
import Image from "next/image";
import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { getCelebrationOption, optionPath } from "@/lib/celebration-options";
export function HomeServiceGuide() {
  return (
    <section id="what-we-pick-up" className="home-pickup-guide">
      <div className="home-shell home-section">
        <div className="home-section-heading">
          <div>
            <span className="home-eyebrow">FIND YOUR CELEBRATION</span>
            <h2>
              Birthdays, surprises and beyond.
              <br />
              <span>Something special for every occasion.</span>
            </h2>
          </div>
          <p>
            Choose your category.
            <br />
            Explore the details that make it yours.
          </p>
        </div>
        <div className="home-guide-grid">
          {familyServices.map((c) => (
            <article key={c.id} className="home-guide-card">
              <div className="home-guide-card-heading">
                <span className="home-guide-thumbnail" style={{ backgroundColor: c.accent_color }}>
                  <Image src={c.image_url} alt="" width={85} height={75} />
                </span>
                <div>
                  <h3>{c.name}</h3>
                  <Link href={"/bangalore/" + c.id}>
                    View category <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>
              <ul className="home-guide-types">
                {c.types.map((t) => (
                  <li key={t}>
                    <Check size={13} />
                    <Link href={optionPath(getCelebrationOption(t))}>{t}</Link>
                  </li>
                ))}
              </ul>
              <details className="home-guide-preparation">
                <summary>
                  Before you book <ChevronDown size={15} />
                </summary>
                <p>{c.preparation}</p>
              </details>
              <Link href={"/contact?service=" + c.id} className="home-guide-sell">
                Plan your celebration <ArrowUpRight size={16} />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
