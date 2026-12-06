import { businessContact } from "@/lib/seo";
import { PageHeader } from "@/components/PageHeader";

export default function Contact({
  serviceName = "",
  areaName = "",
}: {
  serviceName?: string;
  areaName?: string;
  subjectText?: string;
}) {
  return (
    <>
    <PageHeader
      eyebrow="LET’S PLAN SOMETHING SPECIAL"
      title={
        <>
          Good moments start
          <br />
          with a conversation.
        </>
      }
      subtitle={
        serviceName
          ? `Tell us about your ${serviceName.toLowerCase()} plans${areaName ? ` in ${areaName}` : ""}. Share the essentials below and our team will help with the details.`
          : "Have an occasion in mind? Share a few details below, or reach us on WhatsApp. We’ll help you explore the possibilities."
      }
    />
    <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6 lg:px-8" aria-label="Zapiboo contact details">
      <h2 className="text-xl font-bold">Contact Zapiboo in HBR Layout, Bengaluru</h2>
      <address className="mt-4 max-w-xl not-italic leading-relaxed text-muted-foreground">{businessContact.address}</address>
      <div className="mt-4 flex flex-wrap gap-5 font-semibold text-primary">
        <a href={businessContact.phoneHref}>{businessContact.displayPhone}</a>
        <a href={businessContact.mapsHref} target="_blank" rel="noreferrer">View address on Google Maps ?</a>
      </div>
      <p className="mt-4 max-w-2xl text-sm text-muted-foreground">Planning a celebration elsewhere in Bengaluru? Share your venue and date in the form below so we can discuss setup access, travel and availability.</p>
    </section>
    </>
  );
}
