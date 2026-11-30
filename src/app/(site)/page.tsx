import { HomeHero } from "@/components/home-hero";
import { Services } from "@/components/services";
import { Fleet } from "@/components/fleet";
import { Milestones } from "@/components/milestones";
import { Why } from "@/components/why";
import { Receipts } from "@/components/receipts";
import { DestinationStrip } from "@/components/destination-strip";
import { Cta } from "@/components/cta";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/");

export default async function Home() {
  return (
    <>
      <HomeHero />
      <Services />
      <Fleet />
      <Milestones />
      <Why />
      <DestinationStrip />
      <Receipts />
      <Cta />
    </>
  );
}
