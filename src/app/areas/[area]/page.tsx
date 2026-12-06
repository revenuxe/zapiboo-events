import { EnquiryLink as Link } from "@/components/EnquiryLink";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { LandingHero } from "@/components/LandingHero";
import { HomeCollectionSupport } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { familyServices } from "@/lib/family-service-catalog";
import { getAreaBySlug, serviceAreas, serviceSchema, breadcrumbSchema } from "@/lib/seo";
import { pageMetadata } from "@/lib/metadata";
import { areaSearchContent } from "@/lib/service-search-content";
import { faqSchema } from "@/lib/seo";
import { ServiceFaqs } from "@/components/ServiceFaqs";
type Props = { params: Promise<{ area: string }> };
export function generateStaticParams() {
  return serviceAreas.map(({ slug }) => ({ area: slug }));
}
export async function generateMetadata({ params }: Props) {
  const area = getAreaBySlug((await params).area);
  if (!area) notFound();
  return pageMetadata(
    `/areas/${area.slug}`,
    areaSearchContent(area).title,
    areaSearchContent(area).description,
  );
}
export default async function AreaPage({ params }: Props) {
  const area = getAreaBySlug((await params).area);
  if (!area) notFound();
  const content = areaSearchContent(area);
  return (
    <>
      <JsonLd
        data={[
          serviceSchema(`/areas/${area.slug}`, area),
          faqSchema(content.faqs),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Service areas", path: "/areas" },
            { name: area.name, path: `/areas/${area.slug}` },
          ]),
        ]}
      />
      <LandingHero
        eyebrow="IN YOUR NEIGHBOURHOOD"
        title={
          <>
            Celebration services <span>in {area.name}.</span>
          </>
        }
        description={content.intro}
        image={familyServices[0].image_url}
        imageAlt={`Birthday decoration inspiration for ${area.name}`}
        href={`/contact?area=${area.slug}`}
        whatsappMessage={`Hi Zapiboo, I would like to plan a celebration in ${area.name}, Bangalore. Could you help me with availability and details?`}
        action="Plan your celebration"
      />
      <section
        className="home-shell service-options area-celebrations"
        aria-labelledby="area-celebrations-heading"
      >
        <div className="service-options-heading">
          <div>
            <span className="home-eyebrow">IN YOUR NEIGHBOURHOOD</span>
            <h2 id="area-celebrations-heading">
              Your occasion.
              <br />A little {area.name} magic.
            </h2>
          </div>
          <p>
            Explore decorations, experiences and thoughtful extras. Pick your occasion to see the
            ideas and start planning.
          </p>
        </div>
        <div className="celebration-editorial-grid">
          {familyServices.map((service, index) => (
            <article className="celebration-editorial-card" key={service.id}>
              <Link
                key={service.id}
                href={`/bangalore/${service.id}?area=${area.slug}`}
                className="service-option-link celebration-editorial-link area-service-card"
              >
                <div className="celebration-editorial-art">
                  <span className="celebration-editorial-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="celebration-editorial-label">{area.name} · BENGALURU</span>
                  <span
                    className="celebration-editorial-thumbnail"
                    style={{ backgroundColor: service.accent_color }}
                  >
                    <Image
                      src={service.image_url}
                      alt={`${service.name} illustration`}
                      width={96}
                      height={72}
                      sizes="96px"
                      quality={60}
                    />
                  </span>
                </div>
                <div className="celebration-editorial-copy">
                  <h3>{service.name}</h3>
                  <p>
                    {service.tagline}. Explore the possibilities for your celebration in {area.name}
                    .
                  </p>
                  <div className="area-service-previews">
                    {service.types.slice(0, 2).map((type) => (
                      <span key={type}>{type}</span>
                    ))}
                  </div>
                  <span className="celebration-editorial-cta">
                    Explore this celebration <ArrowUpRight size={17} />
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-secondary/50 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold">Plan around your {area.name} routine</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {content.guidance.map(({ title, text }, i) => (
              <article key={title} className="rounded-2xl border border-border bg-card p-6">
                <p className="text-sm font-bold text-primary">0{i + 1}</p>
                <h3 className="mt-3 text-xl font-bold">{title}</h3>
                <p className="mt-3 text-muted-foreground">{text}</p>
              </article>
            ))}
          </div>
          <p className="mt-7 text-sm text-muted-foreground">
            This page introduces service categories to enquire about; it does not confirm a provider
            or availability in your area.
          </p>
        </div>
      </section>
      <ServiceFaqs
        title={`Questions about celebration services in ${area.name}`}
        items={content.faqs}
      />
      <HomeCollectionSupport />
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold">Explore nearby neighbourhoods</h2>
        <div className="mt-5 flex flex-wrap gap-3">
          {area.nearby.map((name) => {
            const other = serviceAreas.find((a) => a.name === name);
            return other ? (
              <Link
                className="rounded-full border border-border px-4 py-3"
                key={other.slug}
                href={`/areas/${other.slug}`}
              >
                {other.name}
              </Link>
            ) : null;
          })}
        </div>
        <Link href="/areas" className="mt-7 inline-block font-bold text-primary">
          See all Bangalore areas
        </Link>
      </section>
    </>
  );
}
