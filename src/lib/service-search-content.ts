import { familyServices, familyFaqs, type FamilyService } from "./family-service-catalog";
export type SearchContent = {
  title: string;
  description: string;
  intro: string;
  options: readonly string[];
  faqs: readonly { question: string; answer: string }[];
};
export const homepageSearch = {
  title: "Birthday Decoration in Bangalore | Zapiboo",
  description:
    "Plan birthday decorations in Bangalore with Zapiboo | Balloon decor, kids’ parties, anniversaries and baby showers. Share your date and venue for a tailored quote.",
};
export const serviceHeadings = Object.fromEntries(
  familyServices.map((c) => [c.id, { lead: c.name, accent: "in Bangalore." }]),
) as Record<FamilyService["id"], { lead: string; accent: string }>;
export const serviceSearchContent = Object.fromEntries(
  familyServices.map((c) => [
    c.id,
    {
      title: c.name + " in Bangalore | Zapiboo",
      description: c.description,
      intro: c.description,
      options: c.types.map(
        (t) =>
          "Plan " +
          t.toLowerCase() +
          " around your date, venue and preferred style. Ask about customisation, inclusions, setup timing and a tailored quote.",
      ),
      faqs: familyFaqs.map(([question, answer]) => ({ question, answer })),
    },
  ]),
) as unknown as Record<FamilyService["id"], SearchContent>;
export function areaSearchContent(area: {
  name: string;
  pincode: string;
  nearby: readonly string[];
}) {
  return {
    title: "Birthday Decoration in " + area.name + ", Bangalore | Zapiboo",
    description:
      "Plan birthday decorations, balloon decor and celebrations in " +
      area.name +
      ", Bangalore. Share your occasion and date with Zapiboo.",
    intro:
      "Planning a celebration in " +
      area.name +
      "? Explore birthday decorations, kids’ parties, baby celebrations and special experiences. Share your date, venue and theme to enquire.",
    guidance: [
      { title: "Share your occasion", text: "Tell us your date, guest count, theme and budget." },
      {
        title: "Confirm your venue",
        text: `For your venue in ${area.name} (${area.pincode}), share loading access, lift availability and decoration rules.${area.nearby.length ? " If your venue is closer to " + area.nearby.slice(0, 2).join(" or ") + ", include the exact address in your enquiry." : " Include the exact venue address in your enquiry."}`,
      },
      {
        title: "Review your plan",
        text: "Confirm availability, inclusions, setup timing, payment and cancellation terms before booking.",
      },
    ],
    faqs: [
      { question: `Can I enquire about birthday decorations in ${area.name}?`, answer: `Yes. Share your date and venue in ${area.name}, Bengaluru, along with your preferred theme and budget. Our team will discuss availability, setup and an itemised quote before you book.` },
      { question: `Where is Zapiboo based?`, answer: "Zapiboo is based at 575, 8th Main Rd, HBR Layout 5th Block, HRBR Layout, Nagavara, Bengaluru, Karnataka 560043. Share your event venue so we can confirm service arrangements." },
      ...familyFaqs.map(([question, answer]) => ({ question, answer })),
    ],
  };
}
