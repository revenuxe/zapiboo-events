import { serviceLocalities } from "@/lib/bangalore-data";

export const siteUrl = "https://www.zapiboo.com";

export const businessContact = {
  name: "Zapiboo",
  telephone: "+919886285028",
  displayPhone: "+91 98862 85028",
  phoneHref: "tel:+919886285028",
  streetAddress: "575, 8th Main Rd, HBR Layout 5th Block, HRBR Layout, Nagavara",
  addressLocality: "Bengaluru",
  addressRegion: "Karnataka",
  postalCode: "560043",
  address: "575, 8th Main Rd, HBR Layout 5th Block, HRBR Layout, Nagavara, Bengaluru, Karnataka 560043",
  mapsHref: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("575, 8th Main Rd, HBR Layout 5th Block, HRBR Layout, Nagavara, Bengaluru, Karnataka 560043"),
  email: "zapiboo.com@gmail.com",
  emailHref: "mailto:zapiboo.com@gmail.com",
  whatsappHref: "https://wa.me/919886285028",
};

export type ServiceArea = {
  name: string;
  slug: string;
  pincode: string;
  nearby: string[];
};

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const nearbyByArea: Record<string, string[]> = {
  "HBR Layout": ["Kalyan Nagar", "Banaswadi", "Hennur"],
  Nagawara: ["Manyata Tech Park", "Thanisandra", "HBR Layout"],
  Whitefield: ["Brookefield", "Kadugodi", "ITPL"],
  "Electronic City": ["Neeladri Nagar", "Hosa Road", "Bommasandra"],
  "HSR Layout": ["Agara", "Sector 1", "Sector 7"],
  Koramangala: ["Ejipura", "Sony World", "Jakkasandra"],
  Marathahalli: ["Kundalahalli", "Munnekollal", "HAL Road"],
  Indiranagar: ["Domlur", "Old Airport Road", "CMH Road"],
  "JP Nagar": ["Jayanagar", "Bannerghatta Road", "Puttenahalli"],
  Hebbal: ["Manyata Tech Park", "Kempapura", "Sahakar Nagar"],
  Yelahanka: ["Jakkur", "Kogilu", "New Town"],
  Jayanagar: ["Basavanagudi", "South End Circle", "4th Block"],
  Banashankari: ["Kathriguppe", "Padmanabhanagar", "Uttarahalli"],
  "Sarjapur Road": ["Kaikondrahalli", "Doddakannelli", "Carmelaram"],
  "Kalyan Nagar": ["HBR Layout", "Kammanahalli", "Banaswadi"],
  Banaswadi: ["HRBR Layout", "Kalyan Nagar", "Ramamurthy Nagar"],
  "RT Nagar": ["Hebbal", "Sultanpalya", "Ganganagar"],
  "Sahakar Nagar": ["Hebbal", "Jakkur", "Kodigehalli"],
  Jakkur: ["Yelahanka", "Sahakar Nagar", "Thanisandra"],
  Kothanur: ["Hennur", "Thanisandra", "Narayanapura"],
  Thanisandra: ["Nagawara", "Manyata Tech Park", "Kothanur"],
  Horamavu: ["Banaswadi", "Ramamurthy Nagar", "Hennur"],
  "Ramamurthy Nagar": ["KR Puram", "Horamavu", "Banaswadi"],
  Mahadevapura: ["KR Puram", "Whitefield", "Marathahalli"],
  Brookefield: ["Whitefield", "Kundalahalli", "Marathahalli"],
  Kundalahalli: ["Brookefield", "Marathahalli", "Whitefield"],
  Kadugodi: ["Whitefield", "ITPL", "Hope Farm"],
  Domlur: ["Indiranagar", "Old Airport Road", "Ejipura"],
  "Cox Town": ["Frazer Town", "Cooke Town", "Benson Town"],
  "Frazer Town": ["Cox Town", "Pulikeshi Nagar", "Shivajinagar"],
  Basavanagudi: ["Jayanagar", "Gandhi Bazaar", "NR Colony"],
  Vijayanagar: ["Rajajinagar", "Nagarbhavi", "Attiguppe"],
  Yeshwanthpur: ["Malleswaram", "Rajajinagar", "Peenya"],
  Peenya: ["Yeshwanthpur", "Jalahalli", "Nagasandra"],
  Hennur: ["HBR Layout", "Kothanur", "Nagawara"],
  Kammanahalli: ["Kalyan Nagar", "HBR Layout", "Banaswadi"],
  "Manyata Tech Park": ["Nagawara", "Thanisandra", "Hebbal"],
};

export const serviceAreas: ServiceArea[] = serviceLocalities.map((area) => ({
  name: area.name,
  slug: toSlug(area.name),
  pincode: area.pincode,
  nearby: nearbyByArea[area.name] ?? [],
}));

export const featuredServiceAreas = [
  "hbr-layout",
  "nagawara",
  "whitefield",
  "electronic-city",
  "hsr-layout",
  "koramangala",
  "marathahalli",
  "indiranagar",
  "jp-nagar",
  "hebbal",
  "yelahanka",
  "jayanagar",
  "banashankari",
  "sarjapur-road",
  "kalyan-nagar",
  "btm-layout",
  "bellandur",
  "kr-puram",
  "rajajinagar",
  "malleshwaram",
];

export function getAreaBySlug(slug: string) {
  return serviceAreas.find((area) => area.slug === slug);
}

export function absoluteUrl(path = "/") {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": (siteUrl + "/#organization"),
    name: businessContact.name,
    url: siteUrl,
    description: "Birthday decorations, balloon decor, parties and celebration services in Bengaluru, based in HBR Layout.",
    logo: absoluteUrl("/zapiboo-events-logo.webp"),
    image: absoluteUrl("/services/celebrations/birthday-decoration-white.webp"),
    telephone: businessContact.telephone,
    email: businessContact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: businessContact.streetAddress,
      addressLocality: businessContact.addressLocality,
      addressRegion: businessContact.addressRegion,
      postalCode: businessContact.postalCode,
      addressCountry: "IN",
    },
    hasMap: businessContact.mapsHref,
    areaServed: { "@type": "City", name: "Bengaluru", alternateName: "Bangalore" },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: businessContact.telephone,
      email: businessContact.email,
      contactType: "customer service",
      areaServed: "IN",
    },
  };
}

// Every page describes the same business, rather than inventing local branches.
export function localBusinessSchema(_path: string) {
  return { "@context": "https://schema.org", "@type": "WebPage", url: absoluteUrl(_path), about: { "@id": (siteUrl + "/#organization") } };
}
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: businessContact.name,
    url: siteUrl,
  };
}

export function serviceSchema(path: string, area?: ServiceArea, serviceName?: string) {
  const name =
    serviceName ??
    (area
      ? `Celebration and decoration services in ${area.name}, Bangalore`
      : "Celebration and decoration services in Bangalore");

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(path)}#service`,
    name,
    serviceType: serviceName ?? "Celebration and decoration services",
    mainEntityOfPage: absoluteUrl(path),
    provider: { "@id": `${siteUrl}/#organization` },
    areaServed: {
      "@type": "Place",
      name: area ? `${area.name}, Bangalore` : "Bangalore",
    },
    url: absoluteUrl(path),
  };
}
export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqSchema(items: ReadonlyArray<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function blogPostingSchema(input: {
  path: string;
  title: string;
  description: string;
  image?: string;
  datePublished: string;
  dateModified?: string;
  authorName?: string;
  keywords?: string[];
}) {
  const url = absoluteUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: input.title,
    description: input.description,
    ...(input.image ? { image: [input.image] } : {}),
    datePublished: input.datePublished,
    dateModified: input.dateModified ?? input.datePublished,
    inLanguage: "en-IN",
    ...(input.keywords ? { keywords: input.keywords.join(", ") } : {}),
    author: {
      "@type": "Organization",
      name: input.authorName ?? businessContact.name,
      url: siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: businessContact.name,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/zapiboo-events-logo.webp`,
      },
    },
  };
}

export function itemListSchema(
  name: string,
  items: ReadonlyArray<{ name: string; path?: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { url: absoluteUrl(item.path) } : {}),
    })),
  };
}
