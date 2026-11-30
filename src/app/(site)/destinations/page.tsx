import type { Metadata } from "next";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import { getContent } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { Heading } from "@/components/motion";
import { DestinationList } from "@/components/destination-list";
import { Cta } from "@/components/cta";

export const metadata: Metadata = pageMetadata("/destinations");


export default async function DestinationsPage() {
  const { pages } = await getContent();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbSchema("/destinations", "Destinations"))} />
      <PageHero image={pages.destinations.hero} code="Tourist packages" title="Ghats, forts," accent="sea and temples." text="Day trips and weekends from Pune, in a car that's yours for the whole trip, with a driver who knows the way." />
      <section id="destinations" className="bg-ivory py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Heading tag="Where shall we go?">
            Postcards you
            <br /> can drive into.
          </Heading>
          <div className="mt-16">
            <DestinationList />
          </div>
        </div>
      </section>
      <Cta />
    </>
  );
}
