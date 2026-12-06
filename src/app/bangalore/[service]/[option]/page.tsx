import { EnquiryLink as Link } from "@/components/EnquiryLink";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowUpRight, Check, ChevronDown, CalendarDays, Palette, PartyPopper } from "lucide-react";
import { HomeHero } from "@/components/HomeHero";
import { JsonLd } from "@/components/JsonLd";
import { serviceEnquiryHref } from "@/lib/family-service-catalog";
import {
  celebrationOptions,
  optionPath,
  optionImage,
  optionThumbnail,
  getCelebrationOption,
  type CelebrationOption,
} from "@/lib/celebration-options";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/seo";
type Props = {
  params: Promise<{ service: string; option: string }>;
  searchParams: Promise<{ area?: string }>;
};
export function generateStaticParams() {
  return celebrationOptions.map((option) => ({ service: option.category.id, option: option.slug }));
}
async function resolve(params: Props["params"]) {
  const { service, option: slug } = await params;
  const option = celebrationOptions.find((item) => item.slug === slug);
  if (!option) notFound();
  if (option.category.id !== service) permanentRedirect(optionPath(option));
  return option;
}
export async function generateMetadata({ params }: Props) {
  const option = await resolve(params);
  return pageMetadata(
    optionPath(option),
    `${option.name} in Bangalore | Zapiboo`,
    `${option.name} in Bangalore. ${option.story.intro} Explore ideas, planning details and send a personalised enquiry.`,
  );
}
function questions(option: CelebrationOption) {
  return [
    {
      question: `How do I plan ${option.name.toLowerCase()} in Bangalore?`,
      answer: `Share your event date, venue and budget, along with any inspiration for ${option.name.toLowerCase()}. We will discuss availability and the details needed for a quote.`,
    },
    {
      question: "Can I personalise the colours and details?",
      answer: `Tell us which elements matter to you. ${option.story.ideas[0]}. Customisation and availability are confirmed in your quote.`,
    },
    {
      question: "What affects the final price?",
      answer: `The venue, event date, scale and chosen details affect pricing. Discuss ${option.story.details[1].toLowerCase()} and ask for an itemised quote before booking.`,
    },
    {
      question: "When is my booking confirmed?",
      answer:
        "Sending an enquiry does not confirm a booking. Confirm availability, written inclusions, payment arrangements, setup timing and cancellation terms with our team.",
    },
  ];
}
export default async function OptionPage({ params, searchParams }: Props) {
  const option = await resolve(params);
  const area = (await searchParams).area;
  const href =
    serviceEnquiryHref(option.category.id, area) +
    "&subject=" +
    encodeURIComponent(option.name + " enquiry");
  const faqs = questions(option);
  const siblingNames = option.category.types.filter((name) => name !== option.name).slice(0, 3);
  const relatedTypes: readonly string[] = option.category.types;
  const relatedOption = getCelebrationOption(
    relatedTypes[(relatedTypes.indexOf(option.name) + 1) % relatedTypes.length],
  );
  return (
    <div className="modern-home celebration-detail">
      <JsonLd
        data={[
          serviceSchema(optionPath(option), undefined, `${option.name} in Bangalore`),
          faqSchema(faqs),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Celebrations in Bangalore", path: "/bangalore" },
            { name: option.category.name, path: "/bangalore/" + option.category.id },
            { name: option.name, path: optionPath(option) },
          ]),
        ]}
      />
      <HomeHero
        detail={{
          title: option.name,
          description:
            option.story.intro +
            " Share your date, venue and ideas to start planning your celebration.",
          image: optionImage(option.name),
          secondaryImage: optionThumbnail(relatedOption.name),
          href,
          relatedHref:
            optionPath(relatedOption) + (area ? "?" + new URLSearchParams({ area }) : ""),
          relatedName: relatedOption.name,
          label: option.story.label,
        }}
      />
      <nav className="home-shell celebration-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href={"/bangalore/" + option.category.id}>{option.category.name}</Link>
        <span>/</span>
        <span>{option.name}</span>
      </nav>
      <section id="celebration-details" className="home-shell home-section">
        <div className="home-pickup-grid">
          <div className="celebration-detail-art">
            <span className="home-eyebrow">{option.story.label}</span>
            <Image
              src={optionImage(option.name)}
              alt={`${option.name} illustration`}
              width={640}
              height={480}
              sizes="(max-width: 639px) 85vw, 450px"
              quality={60}
            />
            <span>Inspired by you. Planned around your occasion.</span>
          </div>
          <div className="home-pickup-copy">
            <span className="home-eyebrow">A CELEBRATION THAT FEELS LIKE YOU</span>
            <h2>
              Your ideas.
              <br />A beautiful starting point.
            </h2>
            <p>
              {option.name} can be shaped around the people, place and details that matter to you.
              Start with a direction you love, then discuss the practical details with our team.
            </p>
            <ul>
              {option.story.ideas.map((idea) => (
                <li key={idea}>
                  <Check size={17} />
                  {idea}
                </li>
              ))}
            </ul>
            <Link href={href} className="home-button">
              Plan this celebration <ArrowUpRight size={19} />
            </Link>
          </div>
        </div>
      </section>
      <section className="home-process">
        <div className="home-shell home-section">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">FROM IDEA TO OCCASION</span>
              <h2>
                A little planning.
                <br />A lot to look forward to.
              </h2>
            </div>
            <p>Three clear steps to make your {option.name.toLowerCase()} personal.</p>
          </div>
          <div className="home-step-grid">
            {[
              {
                icon: CalendarDays,
                title: "Start with your date",
                text: "Tell us your event date, Bangalore neighbourhood, guest count and venue.",
              },
              {
                icon: Palette,
                title: "Shape your celebration",
                text: `${option.story.ideas[0]}. Share references, priorities and your budget.`,
              },
              {
                icon: PartyPopper,
                title: "Confirm your plan",
                text: "Review the quote, inclusions, setup timing and cancellation terms before confirming.",
              },
            ].map(({ icon: Icon, title, text }, i) => (
              <article className="home-step" key={title}>
                <div className="home-step-top">
                  <span className="home-step-number">0{i + 1}</span>
                  <Icon size={25} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="home-preparation-section">
        <div className="home-shell home-preparation-grid">
          <div className="home-prep-board">
            <span className="home-eyebrow">YOUR PLANNING CHECKLIST</span>
            <h3>
              Small details.
              <br />A smoother celebration.
            </h3>
            <div className="home-prep-tasks">
              {option.story.details.map((item, i) => (
                <div key={item}>
                  <Check size={20} />
                  <div>
                    <strong>Detail 0{i + 1}</strong>
                    <p>{item}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="home-prep-copy">
            <span className="home-eyebrow">BEFORE YOU BOOK</span>
            <h2>
              Know the details.
              <br />
              Enjoy the moment.
            </h2>
            <p>{option.category.preparation}</p>
            <div className="home-prep-tip">
              <span>YOUR PERSONALISED QUOTE</span>
              <p>
                Price and availability depend on your date, venue and chosen details. Request
                written inclusions and confirm any extra charges before booking.
              </p>
            </div>
            <Link className="home-text-link" href={href}>
              Discuss your requirements <ArrowUpRight size={19} />
            </Link>
          </div>
        </div>
      </section>
      <section className="home-faq-section">
        <div className="home-shell home-faq-grid">
          <div>
            <span className="home-eyebrow">GOOD QUESTIONS</span>
            <h2>
              A little clarity.
              <br />
              More room for joy.
            </h2>
            <p>Planning {option.name.toLowerCase()}? Start here.</p>
          </div>
          <div className="home-faq-list">
            {faqs.map(({ question, answer }) => (
              <details key={question}>
                <summary>
                  {question}
                  <ChevronDown size={19} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="home-shell home-section">
        <div className="home-section-heading">
          <div>
            <span className="home-eyebrow">MORE TO EXPLORE</span>
            <h2>Find your next little spark.</h2>
          </div>
        </div>
        <div className="celebration-related">
          {siblingNames.map((name) => {
            const related = celebrationOptions.find((item) => item.name === name)!;
            return (
              <Link key={name} href={optionPath(related)}>
                <Image src={optionThumbnail(name)} alt="" width={110} height={84} />
                <span>{name}</span>
                <ArrowUpRight size={20} />
              </Link>
            );
          })}
        </div>
      </section>
      <section className="home-shell home-final-wrap">
        <div className="celebration-detail-cta">
          <span className="home-eyebrow">LET’S MAKE IT PERSONAL</span>
          <h2>
            Your {option.name.toLowerCase()}.<br />
            Your kind of magic.
          </h2>
          <p>Share your date, venue and ideas. Let&apos;s plan the details together.</p>
          <Link href={href} className="home-button">
            Start your enquiry <ArrowUpRight size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
}
