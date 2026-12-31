import Link from "next/link";
import ExampleBubbles from "@/components/ExampleBubbles";
import Mascot from "@/components/Mascot";
import { TermList } from "@/components/TermRow";
import TermSearch from "@/components/TermSearch";
import { FollowCard } from "@/components/FollowFacebook";
import { formatDate } from "@/lib/format";
import { getPublishedTerms, getTermOfTheDay } from "@/lib/terms";
import { SITE, absoluteUrl, organizationJsonLd } from "@/lib/site";

// Kiểm tra lại mỗi giờ để thuật ngữ hẹn giờ tự lên trang chủ khi tới ngày.
export const revalidate = 3600;

// Nhãn dán quanh linh vật, đúng các từ trên banner; bấm vào là tới bài.
const STICKER_SLUGS = ["delulu", "aura", "brainrot", "du-an-ma", "lock-in"];
const STICKER_SPOTS = [
  "left-2 top-1 rotate-6 bg-sticker-pink",
  "right-0 top-4 -rotate-6 bg-sticker-blue",
  "-left-6 bottom-16 rotate-6 bg-white",
  "bottom-0 left-20 -rotate-3 bg-sticker-green",
  "-right-2 bottom-20 rotate-3 bg-sticker-pink",
];

// Tên từ dài thì chữ nhỏ lại, để một câu cả chục chữ không chiếm hết màn hình.
const termSize = (term: string) =>
  term.length <= 14 ? "text-5xl md:text-7xl" : term.length <= 28 ? "text-4xl md:text-5xl" : "text-3xl md:text-4xl";

export default function HomePage() {
  const today = getTermOfTheDay();
  const terms = getPublishedTerms();
  const recent = terms.filter((t) => t.slug !== today?.slug);
  const stickers = STICKER_SLUGS.flatMap((slug) => terms.find((t) => t.slug === slug) ?? []);
  const searchItems = terms.map(({ slug, term, short, date, category, aliases }) => ({ slug, term, short, date, category, aliases }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": absoluteUrl("/#website"),
        name: SITE.name,
        url: absoluteUrl("/"),
        description: SITE.description,
        inLanguage: "vi-VN",
        publisher: { "@id": absoluteUrl("/#organization") },
      },
      organizationJsonLd(),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Việc đầu tiên của người ghé: tra từ. Tâm tia nắng ghim vào linh vật, không chạy khi danh sách kết quả dài ra. */}
      <section className="sunburst border-b-2 border-ink [--sun-at:86%_5rem] lg:[--sun-at:calc(50%_+_20rem)_15.5rem]">
        <div className="mx-auto max-w-5xl px-4 py-10 md:py-14 lg:grid lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-12">
          <div>
            <Mascot className="float-right ml-2 w-20 md:w-28 lg:hidden" />
            <h1 className="text-[clamp(1.6rem,8.6vw,2.25rem)] font-extrabold leading-tight md:text-5xl md:leading-tight">
              Thấy từ lạ trên mạng?{" "}
              <span className="mt-2 block w-fit -rotate-2 whitespace-nowrap rounded-control border-2 border-ink bg-flame px-3 pb-1.5 pt-0.5 text-white shadow-hard">
                Tra liền, khỏi quê!
              </span>
            </h1>
            <p className="mb-6 mt-6 max-w-xl text-lg">
              Mỗi ngày giải nghĩa một thuật ngữ, tiếng lóng đang trending trên Facebook, TikTok, Threads… ngắn gọn, dễ
              hiểu, có ví dụ.
            </p>
            <TermSearch terms={searchItems} compact />
          </div>
          <div className="relative mt-4 h-88 self-start max-lg:hidden">
            <Mascot className="absolute left-1/2 top-1/2 w-56 -translate-x-1/2 -translate-y-1/2" />
            {stickers.map((t, i) => (
              <Link
                key={t.slug}
                href={`/thuat-ngu/${t.slug}`}
                className={`sticker absolute px-4 py-1 text-lg shadow-sticker ${STICKER_SPOTS[i]}`}
              >
                {t.term}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl gap-16 px-4 py-12 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          {today ? (
            <section>
              <p className="flex flex-wrap gap-x-3">
                <span className="font-bold">Thuật ngữ hôm nay</span>
                <time dateTime={today.date}>{formatDate(today.date)}</time>
              </p>
              <h2 className={`mt-2 font-extrabold leading-tight ${termSize(today.term)}`}>
                <Link href={`/thuat-ngu/${today.slug}`} className="decoration-flame decoration-4 underline-offset-8 hover:underline">
                  {today.term}
                </Link>
              </h2>
              <p className="mb-6 mt-4 text-xl leading-relaxed">{today.short}</p>
              <ExampleBubbles examples={today.examples.slice(0, 3)} />
              <Link href={`/thuat-ngu/${today.slug}`} className="btn mt-6">
                Xem giải thích đầy đủ
              </Link>
            </section>
          ) : (
            <p>Thuật ngữ đầu tiên sắp lên sóng!</p>
          )}
          <div className="mt-12">
            <FollowCard title="Mỗi sáng một từ mới trên bảng tin của bạn" />
          </div>
        </div>

        {recent.length > 0 && (
          <section className="max-lg:mt-12">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 className="text-2xl font-extrabold">Thuật ngữ gần đây</h2>
              <Link href="/thuat-ngu" className="link shrink-0 font-bold">
                Xem tất cả
              </Link>
            </div>
            <TermList terms={recent.slice(0, 6)} />
          </section>
        )}
      </div>
    </>
  );
}
