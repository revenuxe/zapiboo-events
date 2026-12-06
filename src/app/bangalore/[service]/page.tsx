import { EnquiryLink as Link } from "@/components/EnquiryLink";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { serviceEnquiryHref } from "@/lib/family-service-catalog";
import { HomeHero } from "@/components/HomeHero";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, serviceSchema } from "@/lib/seo";
import { pageMetadata } from "@/lib/metadata";
import { celebrationPages } from "@/lib/celebration-pages";
import { familyFaqs } from "@/lib/family-service-catalog";
import { ServiceFaqs } from "@/components/ServiceFaqs";
import { getCelebrationOption, optionPath, optionThumbnail } from "@/lib/celebration-options";
import { ServiceOptionCards } from "@/components/ServiceOptionCards";
import { faqSchema, getAreaBySlug, itemListSchema } from "@/lib/seo";

type Props = { params: Promise<{ service: string }>; searchParams?: Promise<{ area?: string }> };
export function generateStaticParams() {
  return celebrationPages.map(({ id }) => ({ service: id }));
}
async function resolveService(params: Props["params"]) {
  const { service } = await params;
  const category = celebrationPages.find((item) => item.id === service);
  if (!category) notFound();
  return category;
}
export async function generateMetadata({ params }: Props) {
  const category = await resolveService(params);
  return pageMetadata(
    `/bangalore/${category.id}`,
    `${category.name} in Bangalore | Zapiboo`,
    category.description,
  );
}
export default async function ServicePage({ params, searchParams }: Props) {
  const category = await resolveService(params);
  const content = {
    intro: category.description,
    options: category.types.map(
      (type) =>
        "Explore " +
        type.toLowerCase() +
        " with colours and styling suited to your venue. Share your date and budget, then confirm inclusions, setup access and timing with our team.",
    ),
    faqs: familyFaqs.map(([question, answer]) => ({ question, answer })),
  };
  const area = getAreaBySlug((await searchParams)?.area ?? "");
  const href = serviceEnquiryHref(category.id, area?.slug);
  const path = `/bangalore/${category.id}`;
  const relatedOption = getCelebrationOption(category.types[0]);
  return (
    <div className="modern-home celebration-detail">
      <JsonLd
        data={[
          serviceSchema(path, undefined, `${category.name} enquiries in Bangalore`),
          faqSchema(content.faqs),
          itemListSchema(
            `${category.name} options`,
            category.types.map((name) => ({ name })),
          ),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Celebrations in Bangalore", path: "/bangalore" },
            { name: category.name, path },
          ]),
        ]}
      />
      <HomeHero
        detail={{
          title: category.name,
          description: content.intro,
          image: category.image_url,
          secondaryImage: optionThumbnail(relatedOption.name),
          href,
          relatedHref:
            optionPath(relatedOption) +
            (area ? "?" + new URLSearchParams({ area: area.slug }) : ""),
          relatedName: relatedOption.name,
          label: "CELEBRATE YOUR WAY",
        }}
      />
      <ServiceOptionCards types={category.types} href={href} />
      <section className="bg-secondary/50 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold">Before you choose</h2>
          <p className="mt-5 max-w-3xl leading-relaxed text-muted-foreground">
            {category.preparation}
          </p>
          <p className="mt-5 max-w-3xl leading-relaxed text-muted-foreground">
            Share your date, venue, theme and budget. Confirm availability, inclusions, setup
            timing, payment and cancellation terms before booking.
          </p>
        </div>
      </section>
      <ServiceFaqs title={`${category.name}: your questions answered`} items={content.faqs} />
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold">Let&apos;s talk about your celebration</h2>
        <p className="mt-4 text-muted-foreground">
          {area
            ? `Tell us what you want to celebrate in ${area.name}. Your area will be included in the enquiry.`
            : "Share your Bangalore neighbourhood, event date and preferred theme. Ask about pricing, inclusions and availability before booking."}
        </p>
        <Link href={href} className="home-button mt-7">
          Plan your celebration <ArrowUpRight size={19} />
        </Link>
      </section>
    </div>
  );
}
