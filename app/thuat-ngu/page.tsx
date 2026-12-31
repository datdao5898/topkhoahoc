import type { Metadata } from "next";
import TermSearch from "@/components/TermSearch";
import { getPublishedTerms } from "@/lib/terms";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Từ điển thuật ngữ trending trên mạng xã hội",
  description:
    "Tra nghĩa tất cả thuật ngữ, tiếng lóng Gen Z, từ hot trên Facebook, TikTok, Threads. Cập nhật một từ mới mỗi ngày.",
  alternates: { canonical: "/thuat-ngu" },
};

export default function TermsIndexPage() {
  const terms = getPublishedTerms().map(({ slug, term, short, date, category, aliases }) => ({
    slug,
    term,
    short,
    date,
    category,
    aliases,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": absoluteUrl("/thuat-ngu"),
    name: "Từ điển thuật ngữ trending",
    url: absoluteUrl("/thuat-ngu"),
    inLanguage: "vi-VN",
    hasDefinedTerm: terms.map((t) => ({
      "@type": "DefinedTerm",
      name: t.term,
      description: t.short,
      url: absoluteUrl(`/thuat-ngu/${t.slug}`),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="border-b-2 border-ink bg-sun">
        <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
          <h1 className="text-3xl font-extrabold leading-tight md:text-5xl md:leading-tight">Từ điển thuật ngữ trending</h1>
          <p className="mt-2 text-lg">{terms.length} thuật ngữ đã giải nghĩa. Mỗi ngày thêm một từ mới.</p>
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <TermSearch terms={terms} />
      </div>
    </>
  );
}
