import { EnquiryLink as Link } from "@/components/EnquiryLink";
import Image from "next/image";
import type { FamilyService } from "@/lib/family-service-catalog";
import { ArrowUpRight, Check } from "lucide-react";
export function HomePreparation() {
  return (
    <section className="home-preparation-section">
      <div className="home-shell home-preparation-grid">
        <div className="home-prep-board">
          <div className="home-prep-board-top">
            <span className="home-eyebrow">YOUR CELEBRATION CHECKLIST</span>
          </div>
          <h3>
            A little preparation.
            <br />A smoother next step.
          </h3>
          <div className="home-prep-tasks">
            {[
              ["Occasion & date", "Date, guest count and Bangalore neighbourhood."],
              ["Theme & style", "Favourite colours, inspiration and special requests."],
              ["Venue & budget", "Setup access, available space and preferred budget."],
            ].map(([t, d]) => (
              <div key={t}>
                <Check size={20} />
                <div>
                  <strong>{t}</strong>
                  <p>{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="home-prep-copy">
          <span className="home-eyebrow">START WITH THE DETAILS</span>
          <h2>
            Ready to plan
            <br />
            your celebration?
          </h2>
          <p>
            Tell us your occasion, date and ideas. Share your venue, budget and Bangalore
            neighbourhood so our team can help you plan the details.
          </p>
          <div className="home-prep-tip">
            <span>GOOD TO KNOW</span>
            <p>
              Availability and pricing depend on your date and requirements. Confirm inclusions,
              setup timing and cancellation terms before booking.
            </p>
          </div>
          <Link href="/contact" className="home-text-link">
            Start your celebration enquiry <ArrowUpRight size={19} />
          </Link>
        </div>
      </div>
    </section>
  );
}
export function HomeCollectionSupport() {
  return (
    <section className="home-shell home-collection-wrap">
      <div className="home-collection">
        <div>
          <span className="home-eyebrow">PLANNING SOMETHING SPECIAL?</span>
          <h2>Let&apos;s plan your special moment.</h2>
          <p>Share your occasion, date and location. Our team can explain the next steps.</p>
        </div>
        <Link href="/contact" className="home-collection-link">
          Talk to our team <ArrowUpRight size={18} />
        </Link>
      </div>
    </section>
  );
}
export function HomeFinalCta() {
  return (
    <section className="home-shell home-final-wrap">
      <div className="home-grand-cta">
        <div className="home-grand-copy">
          <span className="home-eyebrow">YOUR NEXT CELEBRATION STARTS HERE</span>
          <h2>
            Big moments.
            <br />
            Little surprises.
            <br />
            <span>Let&apos;s celebrate.</span>
          </h2>
          <p>
            Plan decorations, parties, experiences and more.
            <br />
            Start with a conversation.
          </p>
          <div className="home-grand-actions">
            <Link href="/contact" className="home-grand-button">
              Plan your celebration <ArrowUpRight size={22} />
            </Link>
          </div>
          <span className="home-grand-note">
            Availability and arrangements are confirmed before booking.
          </span>
        </div>
        <div className="home-grand-art">
          <div className="home-grand-orbit" />
          <div className="home-grand-toys">
            <span>READY FOR A CELEBRATION</span>
            <Image
              src="/services/celebrations/birthday-decoration.webp"
              alt="Birthday decorations"
              width={340}
              height={270}
            />
            <strong>Your special moment.</strong>
          </div>
          <div className="home-grand-books">
            <Image
              src="/services/celebrations/gifts-surprises.webp"
              alt="Celebration decorations"
              width={200}
              height={160}
            />
            <span>Keep celebrating.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
export function HomeMoments({ categories }: { categories: readonly FamilyService[] }) {
  return <HomeQuickStart categories={categories} />;
}
export function HomeQuickStart({ categories }: { categories: readonly FamilyService[] }) {
  return (
    <section className="home-shell home-section">
      <h2>Choose your celebration</h2>
      {categories.map((c) => (
        <Link key={c.id} href={"/bangalore/" + c.id} className="home-text-link">
          {c.name}
          <ArrowUpRight size={18} />
        </Link>
      ))}
    </section>
  );
}
