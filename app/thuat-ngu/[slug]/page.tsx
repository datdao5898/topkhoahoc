import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ShareButtons from "@/components/ShareButtons";
import { FollowCard } from "@/components/FollowFacebook";
import ExampleBubbles from "@/components/ExampleBubbles";
import Mascot from "@/components/Mascot";
import { TermList } from "@/components/TermRow";
import { linkMentions } from "@/lib/autolink";
import { categoryClass } from "@/lib/categories";
import { formatDate, normalizeText } from "@/lib/format";
import { getAdjacentTerms, getPublishedTerms, getRelatedTerms, getTermBySlug, getTermVideo, type Term } from "@/lib/terms";
import { topicOf } from "@/lib/topics";
import { SITE, absoluteUrl, organizationJsonLd } from "@/lib/site";

// Thuật ngữ hẹn giờ chưa có trong build sẽ được render khi tới ngày (ISR).
export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPublishedTerms().map((t) => ({ slug: t.slug }));
}

function pageTitle(term: Term) {
  return term.seoTitle ?? `${term.term} là gì? Ý nghĩa và nguồn gốc`;
}

// Google cắt tiêu đề khoảng 60 ký tự: dài quá thì bỏ phần " | TopKhoaHoc".
function metaTitle(term: Term) {
  const title = pageTitle(term);
  return `${title} | ${SITE.name}`.length > 60 ? { absolute: title } : title;
}

const videoEmbedUrl = (id: string) =>
  `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(`https://www.facebook.com/reel/${id}`)}&show_text=false&width=300`;

// Chỉ hiện vài cách gọi thật sự khác tên chính; đủ aliases vẫn nằm trong metadata và JSON-LD.
function displayAliases(term: Term, limit = 3) {
  const name = normalizeText(term.term);
  const seen = new Set<string>();
  return term.aliases
    .filter((alias) => {
      const key = normalizeText(alias);
      // Bỏ cụm nằm trong tên chính hoặc chứa nguyên tên chính ("fomo là gì"): đó là từ khoá, không phải cách gọi khác.
      if (seen.has(key) || name.includes(key) || key.includes(name)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit);
}

// Thân bài đã có mục riêng về nguồn gốc thì không hiện thêm khối "Nguồn gốc" cho khỏi lặp.
const bodyCoversOrigin = (term: Term) => /^##\s.*(nguồn gốc|xuất phát|từ đâu|ra đời)/im.test(term.body);

const PROSE = "prose prose-lg max-w-none prose-h2:text-2xl [&>:first-child]:mt-0 [&>:last-child]:mb-0";
const H2 = "mb-4 text-2xl font-extrabold";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const term = getTermBySlug((await params).slug);
  if (!term) return {};
  const url = `/thuat-ngu/${term.slug}`;
  return {
    title: metaTitle(term),
    description: term.short,
    keywords: [term.term, `${term.term} là gì`, `${term.term} nghĩa là gì`, ...term.aliases],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: SITE.name,
      locale: "vi_VN",
      title: `${term.term} là gì?`,
      description: term.short,
      publishedTime: term.date,
      modifiedTime: term.updated ?? term.date,
      section: term.category,
    },
  };
}

export default async function TermPage({ params }: Props) {
  const term = getTermBySlug((await params).slug);
  if (!term) notFound();

  const url = absoluteUrl(`/thuat-ngu/${term.slug}`);
  const related = getRelatedTerms(term);
  const { newer, older } = getAdjacentTerms(term);
  const aliases = displayAliases(term);
  const video = getTermVideo(term.slug);
  const topic = topicOf(term.category);
  const bodyHtml = linkMentions(term.html, term, getPublishedTerms());

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTerm",
        name: term.term,
        alternateName: term.aliases,
        description: term.short,
        url,
        "@id": `${url}#term`,
        inDefinedTermSet: {
          "@type": "DefinedTermSet",
          "@id": absoluteUrl("/thuat-ngu"),
          name: "Từ điển thuật ngữ trending",
          url: absoluteUrl("/thuat-ngu"),
        },
      },
      {
        "@type": "Article",
        headline: pageTitle(term),
        description: term.short,
        datePublished: term.date,
        dateModified: term.updated ?? term.date,
        inLanguage: "vi-VN",
        image: `${url}/opengraph-image`,
        mainEntityOfPage: url,
        about: { "@id": `${url}#term` },
        keywords: [term.term, ...term.aliases].join(", "),
        articleSection: term.category,
        author: { "@id": absoluteUrl("/#organization") },
        publisher: { "@id": absoluteUrl("/#organization") },
        ...(term.sources.length
          ? { citation: term.sources.map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url })) }
          : {}),
      },
      organizationJsonLd(),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Thuật ngữ", item: absoluteUrl("/thuat-ngu") },
          ...(topic
            ? [{ "@type": "ListItem", position: 3, name: topic.heading, item: absoluteUrl(`/chu-de/${topic.slug}`) }]
            : []),
          { "@type": "ListItem", position: topic ? 4 : 3, name: term.term, item: url },
        ],
      },
      ...(video
        ? [
            {
              "@type": "VideoObject",
              "@id": `${url}#video`,
              name: `${term.term} là gì?`,
              description: term.short,
              thumbnailUrl: `${url}/opengraph-image`,
              uploadDate: video.at,
              embedUrl: videoEmbedUrl(video.id),
              url: `https://www.facebook.com/reel/${video.id}`,
              inLanguage: "vi-VN",
              about: { "@id": `${url}#term` },
              publisher: { "@id": absoluteUrl("/#organization") },
            },
          ]
        : []),
      ...(term.faq.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: term.faq.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  // Có video thì chừa cột phải 300px cho Reel dọc; chưa có (bài mới lên buổi sáng) thì thu về một cột.
  const wrap = video ? "mx-auto max-w-5xl px-4" : "mx-auto max-w-3xl px-4";
  const column = video ? "lg:mr-[356px]" : "";

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="relative">
        <header className="border-b-2 border-ink bg-sun">
          <div className={`${wrap} pb-6 pt-5`}>
            <nav className="text-sm">
              <Link href="/" className="underline-offset-4 hover:underline">
                Trang chủ
              </Link>
              {" / "}
              <Link href="/thuat-ngu" className="underline-offset-4 hover:underline">
                Thuật ngữ
              </Link>
              {" / "}
              {topic && (
                <>
                  <Link href={`/chu-de/${topic.slug}`} className="underline-offset-4 hover:underline">
                    {topic.category}
                  </Link>
                  {" / "}
                </>
              )}
              <span className="font-bold">{term.term}</span>
            </nav>

            <div className={column}>
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                {topic ? (
                  <Link href={`/chu-de/${topic.slug}`} className={`sticker hover:shadow-sticker ${categoryClass(term.category)}`}>
                    {term.category}
                  </Link>
                ) : (
                  <span className={`sticker ${categoryClass(term.category)}`}>{term.category}</span>
                )}
                <time dateTime={term.date}>{formatDate(term.date)}</time>
                {term.updated && term.updated !== term.date && (
                  <span>
                    Cập nhật <time dateTime={term.updated}>{formatDate(term.updated, "short")}</time>
                  </span>
                )}
              </div>
              <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-5xl md:leading-tight">{term.term} là gì?</h1>
              {term.pronunciation && <p className="mt-3">Phát âm: {term.pronunciation}</p>}
              {aliases.length > 0 && <p className="mt-1">Biến thể: {aliases.join(", ")}</p>}

              {/* Định nghĩa ngắn ở đầu trang: người đọc từ MXH sang cần câu trả lời ngay. Linh vật là người nói. */}
              <section className="relative mt-6 rounded-bubble border-2 border-ink bg-white p-5 shadow-hard md:p-6">
                <h2 className="font-bold">Định nghĩa nhanh</h2>
                <p className="mt-1 text-xl font-medium leading-relaxed">{term.short}</p>
                <svg viewBox="0 0 40 30" aria-hidden="true" className="absolute left-8 top-full -mt-0.5 h-[30px] w-10">
                  <path d="M1 0v28L31 0" fill="#fff" />
                  <path d="M1 0v28L31 2" fill="none" stroke="#141414" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              </section>
              <div className="mt-7 flex items-center gap-3">
                <Mascot className="w-16 shrink-0" />
                <p className="text-sm">
                  Biên soạn bởi{" "}
                  <Link href="/gioi-thieu" className="font-bold underline underline-offset-4">
                    Ban biên tập {SITE.name}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className={wrap}>
          <div className={`${column} space-y-12 pt-10`}>
            {term.examples.length > 0 && (
              <section>
                <h2 className={H2}>Ví dụ cách dùng &ldquo;{term.term}&rdquo;</h2>
                <ExampleBubbles examples={term.examples} />
              </section>
            )}

            {term.origin && !bodyCoversOrigin(term) && (
              <section className={PROSE}>
                <h2>Nguồn gốc</h2>
                <p>{term.origin}</p>
              </section>
            )}

            <div className={PROSE} dangerouslySetInnerHTML={{ __html: bodyHtml }} />

            {/* Điện thoại: video nằm trong mạch bài. Màn rộng: cột phải, bắt đầu từ dải vàng và đi theo khi cuộn. */}
            {video && (
              <section className="lg:absolute lg:bottom-0 lg:right-[max(1rem,calc(50%-31rem))] lg:top-16">
                <div className="lg:sticky lg:top-20">
                  <h2 className={`${H2} lg:sr-only`}>Xem video giải thích</h2>
                  <div className="w-fit max-w-full border-2 border-ink bg-ink max-lg:mx-auto">
                    <iframe
                      title={`Video: ${term.term} là gì?`}
                      src={videoEmbedUrl(video.id)}
                      loading="lazy"
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      allowFullScreen
                      className="block aspect-[9/16] w-[300px] max-w-full"
                    />
                  </div>
                </div>
              </section>
            )}

            {term.faq.length > 0 && (
              <section>
                <h2 className={H2}>Câu hỏi thường gặp</h2>
                <div className="border-b border-ink">
                  {term.faq.map((f) => (
                    <details key={f.q} className="group border-t border-ink py-4" open>
                      <summary className="flex cursor-pointer list-none justify-between gap-4 text-lg font-bold after:content-['+'] group-open:after:content-['–'] [&::-webkit-details-marker]:hidden">
                        {f.q}
                      </summary>
                      <p className="mt-2 text-lg leading-relaxed">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {term.sources.length > 0 && (
              <section>
                <h2 className={H2}>Nguồn tham khảo</h2>
                <ul className="space-y-2">
                  {term.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener" className="link">
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <p className="mb-3 text-lg font-bold">Bạn bè cũng đang thắc mắc? Gửi cho họ:</p>
              <ShareButtons url={url} title={`${term.term} là gì?`} />
            </section>
          </div>
        </div>
      </div>

      <div className={`${wrap} mt-14 space-y-14`}>
        <FollowCard />

        {related.length > 0 && (
          <section>
            <h2 className={H2}>Thuật ngữ liên quan</h2>
            <TermList terms={related} />
          </section>
        )}

        {(newer || older) && (
          <nav className="grid grid-cols-2 gap-4">
            <div>
              {older && (
                <Link href={`/thuat-ngu/${older.slug}`} className="group block">
                  <span className="text-sm">← Bài trước</span>
                  <span className="block text-lg font-extrabold group-hover:underline">{older.term}</span>
                </Link>
              )}
            </div>
            <div className="text-right">
              {newer && (
                <Link href={`/thuat-ngu/${newer.slug}`} className="group block">
                  <span className="text-sm">Bài sau →</span>
                  <span className="block text-lg font-extrabold group-hover:underline">{newer.term}</span>
                </Link>
              )}
            </div>
          </nav>
        )}
      </div>
    </article>
  );
}
