"use client";

import { useMemo, useState } from "react";
import { TermList } from "@/components/TermRow";
import { categoryClass } from "@/lib/categories";
import { normalizeText } from "@/lib/format";
import type { Term } from "@/lib/terms";

type Item = Pick<Term, "slug" | "term" | "short" | "date" | "category" | "aliases">;

/** compact (trang chủ): chỉ hiện kết quả khi đã gõ từ hoặc chọn chủ đề. Trang danh sách thì nhóm theo tháng. */
export default function TermSearch({ terms, compact = false }: { terms: Item[]; compact?: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  // Chủ đề nhiều bài đứng trước.
  const categories = useMemo(() => {
    const count = (c: string) => terms.filter((t) => t.category === c).length;
    return [...new Set(terms.map((t) => t.category))].sort((a, b) => count(b) - count(a) || a.localeCompare(b));
  }, [terms]);

  const q = normalizeText(query.trim());
  const results = useMemo(
    () =>
      terms.filter(
        (t) =>
          (!category || t.category === category) &&
          (!q || normalizeText([t.term, t.short, ...t.aliases].join(" ")).includes(q)),
      ),
    [terms, q, category],
  );

  return (
    <div>
      <div className="relative">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="absolute left-4 top-1/2 h-6 w-6 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5 21 21" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Tra thuật ngữ"
          placeholder="Gõ từ lạ, vd: delulu"
          className="w-full rounded-control border-2 border-ink bg-white py-3.5 pl-13 pr-4 text-lg placeholder:text-ink/60 [&::-webkit-search-cancel-button]:brightness-0"
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(category === c ? "" : c)}
            className={`sticker cursor-pointer py-1 ${category === c ? "bg-ink text-white" : `${categoryClass(c)} hover:shadow-sticker`}`}
          >
            {c}
          </button>
        ))}
      </div>
      {compact ? (
        (q || category) && (
          <div className="mt-6 border-2 border-ink bg-white px-5 shadow-hard [&_a]:-mx-5 [&_a]:px-5 [&_li:first-child]:border-t-0 [&_ul]:border-b-0">
            {results.length ? <TermList terms={results} /> : <Empty />}
          </div>
        )
      ) : results.length ? (
        <div className="mt-10 space-y-12">
          {groupByMonth(results).map(([month, items]) => (
            <section key={month} className="lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-8">
              <h2 className="mb-3 self-start whitespace-nowrap text-2xl font-extrabold lg:sticky lg:top-20 lg:mb-0">
                Tháng {month}
                <span className="block text-base font-medium text-ink/65">{items.length} từ</span>
              </h2>
              <TermList terms={items} />
            </section>
          ))}
        </div>
      ) : (
        <Empty />
      )}
    </div>
  );
}

function Empty() {
  return <p className="py-8 text-lg">Chưa có thuật ngữ này. Quay lại vào ngày mai nhé!</p>;
}

/** "2026-12-31" -> nhóm "12/2026". Danh sách vào đã xếp mới nhất trước nên giữ nguyên thứ tự. */
function groupByMonth(terms: Item[]) {
  const groups = new Map<string, Item[]>();
  for (const t of terms) {
    const [year, month] = t.date.split("-");
    const key = `${Number(month)}/${year}`;
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }
  return [...groups];
}
