import Link from "next/link";
import { categoryClass } from "@/lib/categories";
import { formatDate } from "@/lib/format";
import type { Term } from "@/lib/terms";

type Item = Pick<Term, "slug" | "term" | "short" | "date" | "category">;

/** Danh sách mục từ kiểu từ điển: kẻ dòng, không đóng khung từng từ. */
export function TermList({ terms, hideCategory = false }: { terms: Item[]; hideCategory?: boolean }) {
  return (
    <ul className="@container border-b border-ink">
      {terms.map((t) => (
        <TermRow key={t.slug} term={t} hideCategory={hideCategory} />
      ))}
    </ul>
  );
}

function TermRow({ term, hideCategory }: { term: Item; hideCategory: boolean }) {
  return (
    <li className="border-t border-ink">
      {/* Cột hẹp: nhãn nằm dưới. Cột rộng: nhãn sang phải (container query, không theo màn hình). */}
      <Link
        href={`/thuat-ngu/${term.slug}`}
        className="-mx-3 grid gap-x-8 gap-y-2.5 px-3 py-4 hover:bg-sun @xl:grid-cols-[minmax(0,1fr)_7rem]"
      >
        <div>
          <h3 className="text-xl font-extrabold">
            {term.term} <span className="font-medium text-ink/65">là gì?</span>
          </h3>
          <p className="mt-1 line-clamp-2 text-ink/80">{term.short}</p>
        </div>
        <div className="flex items-center gap-3 @xl:flex-col @xl:items-end @xl:gap-2 @xl:pt-0.5">
          {!hideCategory && <span className={`sticker ${categoryClass(term.category)}`}>{term.category}</span>}
          <time dateTime={term.date} className="text-sm text-ink/65">
            {formatDate(term.date, "short")}
          </time>
        </div>
      </Link>
    </li>
  );
}
