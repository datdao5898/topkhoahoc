import type { Term } from "@/lib/terms";

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isWord = "\\p{L}\\p{N}-";

/**
 * Gắn link cho lần đầu thân bài nhắc tới một thuật ngữ khác đã có bài.
 * Bỏ qua chữ trong heading, link, code. Từ đơn quá ngắn (lốp, khê, chan…) dễ trùng nghĩa thường
 * nên chỉ gắn khi được in nghiêng/đậm hoặc đặt trong ngoặc kép.
 */
export function linkMentions(html: string, self: Term, terms: Term[], max = 6): string {
  const bySlug = new Map(
    terms
      .filter((t) => t.slug !== self.slug && /\p{L}/u.test(t.term) && !html.includes(`/thuat-ngu/${t.slug}"`))
      .map((t) => [t.term.toLowerCase(), t] as const),
  );
  if (!bySlug.size) return html;

  // Tên dài đứng trước để "hiệu ứng mỏ neo" không bị cắt thành một từ ngắn hơn.
  const names = [...bySlug.keys()].sort((a, b) => b.length - a.length).map(escapeRe);
  const mention = new RegExp(`(?<![${isWord}])(?:${names.join("|")})(?![${isWord}])`, "giu");

  let blocked = 0;
  let emphasis = 0;
  let count = 0;
  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      const tag = part.match(/^<(\/?)(a|h[1-6]|code|pre|em|strong)\b/i);
      if (tag) {
        const step = tag[1] ? -1 : 1;
        if (/^(em|strong)$/i.test(tag[2])) emphasis += step;
        else blocked += step;
      }
      if (part.startsWith("<") || blocked > 0) return part;

      return part.replace(mention, (text, offset: number) => {
        const target = bySlug.get(text.toLowerCase());
        if (!target || count >= max) return text;
        const short = target.term.length <= 5 && !/\s/.test(target.term) && target.term !== target.term.toUpperCase();
        if (short && !emphasis && !/(?:[“"‘']|&quot;|&#39;)$/.test(part.slice(0, offset))) return text;
        bySlug.delete(text.toLowerCase());
        count++;
        return `<a href="/thuat-ngu/${target.slug}">${text}</a>`;
      });
    })
    .join("");
}
