import type { Metadata } from "next";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import { getContent } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { Heading, Reveal } from "@/components/motion";
import { BaseCard, BookingTiles, TicketFromLink } from "@/components/contact-blocks";

export const metadata: Metadata = pageMetadata("/contact");

export default async function ContactPage() {
  const { pages } = await getContent();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbSchema("/contact", "Book a Cab"))} />
      <PageHero image={pages.contact.hero} code="Book · 24 × 7" title="Tell us where." accent="We'll bring the car." text="Call, WhatsApp or fill the ticket. We confirm the car, the driver and the fare, usually within minutes." />

      <section className="bg-ivory py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Heading tag="Three ways to book">
            However you like
            <br /> to ask.
          </Heading>
          <Reveal className="mt-14">
            <BookingTiles />
          </Reveal>
        </div>
      </section>

      <section className="bg-sand py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Heading tag="Booking ticket">
            What kind
            <br /> of trip?
          </Heading>
          <p className="mt-6 max-w-xl text-lg text-ink-soft">Pick a trip type to pre-fill the ticket, or just start typing.</p>
          <Reveal className="mt-12">
            <TicketFromLink />
          </Reveal>
        </div>
      </section>

      <section className="bg-ivory py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Reveal>
            <BaseCard />
          </Reveal>
        </div>
      </section>
    </>
  );
}
