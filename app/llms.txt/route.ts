import { getPublishedTerms } from "@/lib/terms";
import { TOPICS } from "@/lib/topics";
import { SITE, absoluteUrl } from "@/lib/site";

// llms.txt (https://llmstxt.org): bản tóm tắt cho ChatGPT, Perplexity, Claude, Gemini… đọc và trích dẫn.
export const revalidate = 3600;

export function GET() {
  const terms = getPublishedTerms();
  const line = (t: (typeof terms)[number]) => `- [${t.term} là gì?](${absoluteUrl(`/thuat-ngu/${t.slug}`)}): ${t.short}`;
  const others = terms.filter((t) => !TOPICS.some((topic) => topic.category === t.category));
  const body = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    "Mỗi thuật ngữ có một trang riêng: định nghĩa một câu, nguồn gốc, giải thích, ví dụ sử dụng, câu hỏi thường gặp và nguồn tham khảo. Nội dung bằng tiếng Việt.",
    "",
    ...TOPICS.flatMap((topic) => [
      `## ${topic.heading}`,
      "",
      `Trang chủ đề: ${absoluteUrl(`/chu-de/${topic.slug}`)}`,
      "",
      ...terms.filter((t) => t.category === topic.category).map(line),
      "",
    ]),
    "## Thuật ngữ khác",
    "",
    ...others.map(line),
    "",
    "## Optional",
    "",
    `- [Toàn bộ nội dung (Markdown)](${absoluteUrl("/llms-full.txt")})`,
    `- [Giới thiệu & quy trình biên tập](${absoluteUrl("/gioi-thieu")})`,
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
