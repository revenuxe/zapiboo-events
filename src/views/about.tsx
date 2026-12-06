import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
export default function About() {
  return (
    <main className="bg-background">
      <PageHeader
        eyebrow="About Zapiboo"
        title="Your moments. Your memories."
        subtitle="Zapiboo brings together decorations, parties, experiences and thoughtful surprises for celebrations in Bangalore."
      />
      <section className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="text-3xl font-bold">A personal way to celebrate.</h2>
        <p className="mt-6 leading-relaxed text-muted-foreground">
          From a birthday at home to a baby shower or milestone anniversary, start with your occasion. Explore themes and share your date, venue and budget with our team.
        </p>
        <div className="my-10 grid gap-6 sm:grid-cols-3">
          {[
            [
              "Your occasion, your style",
              "Explore colours, themes and experiences that feel personal to you.",
            ],
            [
              "Clear conversations",
              "Discuss inclusions, setup timing, payment and cancellation terms before confirming.",
            ],
            [
              "Local support",
              "Celebration enquiries organised by occasion and Bangalore neighbourhood.",
            ],
          ].map(([t, d]) => (
            <article key={t} className="rounded-2xl border border-border p-6">
              <h3 className="text-xl font-bold">{t}</h3>
              <p className="mt-4 text-muted-foreground">{d}</p>
            </article>
          ))}
        </div>
        <Link href="/#celebration-categories" className="home-button">
          Explore celebrations
        </Link>
      </section>
    </main>
  );
}
