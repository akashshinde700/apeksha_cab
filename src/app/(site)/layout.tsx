import { SmoothScroll } from "@/components/motion";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ContentProvider } from "@/components/content-provider";
import { Tracker } from "@/components/tracker";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { getContent, isPreviewing } from "@/lib/content";
import { businessSchema, jsonLd, websiteSchema } from "@/lib/seo";

// Public site chrome. /admin sits outside this group, so it gets none of it.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  return (
    <ContentProvider value={content}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd([businessSchema(content), websiteSchema])} />
      <SmoothScroll />
      <Navbar />
      <main>{children}</main>
      <Footer />
      {/* room under the footer for the phone booking bar */}
      <div aria-hidden className="h-24 md:hidden" />
      <WhatsAppButton />
      <Tracker />
      {(await isPreviewing()) && (
        <a href="/admin" className="fixed bottom-4 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-plate px-5 py-2.5 text-sm font-bold text-asphalt shadow-xl">
          Preview — unsaved changes, visitors can't see these yet
        </a>
      )}
    </ContentProvider>
  );
}
