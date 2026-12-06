import Home from "@/views/index";
import { pageMetadata } from "@/lib/metadata";
import { absoluteUrl, breadcrumbSchema, serviceSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { homepageSearch } from "@/lib/service-search-content";
import { familyFaqs, familyServices } from "@/lib/family-service-catalog";
import { faqSchema, itemListSchema } from "@/lib/seo";

export const metadata = pageMetadata("/", homepageSearch.title, homepageSearch.description);
export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": absoluteUrl("/#webpage"),
            url: absoluteUrl("/"),
            name: homepageSearch.title,
            primaryImageOfPage: {
              "@type": "ImageObject",
              contentUrl: absoluteUrl("/services/celebrations/birthday-decoration-white.webp"),
              url: absoluteUrl("/services/celebrations/birthday-decoration-white.webp"),
              caption: "Birthday celebration decorations",
            },
          },
          serviceSchema("/"),
          breadcrumbSchema([{ name: "Home", path: "/" }]),
          faqSchema(familyFaqs.map(([question, answer]) => ({ question, answer }))),
          itemListSchema(
            "Celebration and decoration services in Bangalore",
            familyServices.map((service) => ({
              name: service.name,
              path: `/bangalore/${service.id}`,
            })),
          ),
        ]}
      />
      <Home />
    </>
  );
}
