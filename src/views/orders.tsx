import { EnquiryLink as Link } from "@/components/EnquiryLink";
import { PageHeader } from "@/components/PageHeader";
export default function Orders() {
  return (
    <>
      <PageHeader
        eyebrow="My bookings"
        title="Your celebrations."
        subtitle="For an update on a celebration enquiry or confirmed booking, contact our team with your event date and booking reference."
      />
      <section className="mx-auto max-w-5xl px-4 py-16">
        <Link href="/contact?subject=Booking%20update" className="home-button">
          Ask about your booking
        </Link>
      </section>
    </>
  );
}
