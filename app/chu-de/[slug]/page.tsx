import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FollowCard } from "@/components/FollowFacebook";
import { TermList } from "@/components/TermRow";
import { categoryClass } from "@/lib/categories";
import { getPublishedTerms } from "@/lib/terms";
import { TOPICS } from "@/lib/topics";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const topic = TOPICS.find((t) => t.slug === slug);
  if (!topic) return {};
  return {
    title: { absolute: topic.title },
    description: topic.description,
    alternates: { canonical: `/chu-de/${topic.slug}` },
  };
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params;
  const topic = TOPICS.find((t) => t.slug === slug);
  if (!topic) notFound();

  const terms = getPublishedTerms().filter((t) => t.category === topic.category);
  const url = absoluteUrl(`/chu-de/${topic.slug}`);
  const [lead, ...rest] = topic.intro;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: topic.heading,
        description: topic.description,
        inLanguage: "vi-VN",
        dateModified: terms[0]?.date,
        isPartOf: { "@id": absoluteUrl("/#website") },
        publisher: { "@id": absoluteUrl("/#organization") },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: terms.length,
          itemListElement: terms.map((t, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: t.term,
            url: absoluteUrl(`/thuat-ngu/${t.slug}`),
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Thuật ngữ", item: absoluteUrl("/thuat-ngu") },
          { "@type": "ListItem", position: 3, name: topic.heading, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="border-b-2 border-ink bg-sun">
        <div className="mx-auto max-w-5xl px-4 pb-8 pt-5 md:pb-10">
          <nav className="text-sm">
            <Link href="/" className="underline-offset-4 hover:underline">
              Trang chủ
            </Link>
            {" / "}
            <Link href="/thuat-ngu" className="underline-offset-4 hover:underline">
              Thuật ngữ
            </Link>
            {" / "}
            <span className="font-bold">{topic.category}</span>
          </nav>
          <h1 className="mt-6 text-3xl font-extrabold leading-tight md:text-5xl md:leading-tight">{topic.heading}</h1>
          <p className="mt-4 max-w-3xl text-xl font-medium leading-relaxed">{lead}</p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-12 px-4 py-10">
        <div className="max-w-3xl space-y-4 text-lg leading-relaxed">
          {rest.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <section>
          <h2 className="mb-4 text-2xl font-extrabold">{terms.length} thuật ngữ, mới nhất ở trên</h2>
          <TermList terms={terms} hideCategory />
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-extrabold">Chủ đề khác</h2>
          <div className="flex flex-wrap gap-3">
            {TOPICS.filter((t) => t !== topic).map((t) => (
              <Link key={t.slug} href={`/chu-de/${t.slug}`} className={`sticker py-1 hover:shadow-sticker ${categoryClass(t.category)}`}>
                {t.heading}
              </Link>
            ))}
          </div>
        </section>

        <FollowCard />
      </div>
    </>
  );
}
