import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { Heading } from "@/components/motion";
import { RouteJourney } from "@/components/route-journey";
import { DistanceRuler } from "@/components/distance-ruler";
import { Cta } from "@/components/cta";

export const metadata: Metadata = { title: "Outstation Routes" };

export default async function RoutesPage() {
  const { pages } = await getContent();
  return (
    <>
      <PageHero image={pages.routes.hero} code="Outstation · from Pune" title="Pune to" accent="anywhere in Maharashtra." text="One way or round trip, ghats or expressway. Pick a route for the distance and drive time, then ask us for the fare." />

      <section className="bg-ivory py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Heading tag="Distance from Wagholi">
            Every town,
            <br /> one ruler.
          </Heading>
          <p className="mt-6 max-w-xl text-lg text-ink-soft">Point at a town to see the drive time, the road we take and the fare for each car.</p>
          <div className="mt-14">
            <DistanceRuler />
          </div>
        </div>
      </section>

      <section className="bg-sand py-24 md:py-32">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <Heading tag="The road from Wagholi">
            Stop by stop,
            <br /> kilometre by kilometre.
          </Heading>
          <div className="mt-16">
            <RouteJourney />
          </div>
        </div>
      </section>
      <Cta />
    </>
  );
}
