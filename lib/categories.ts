// Ba chủ đề nhiều bài nhất lấy ba màu nhãn dán trên banner; chủ đề khác để trắng.
// Viết đủ tên class để Tailwind nhận ra.
const STYLES: Record<string, string> = {
  "Tâm lý học": "bg-sticker-blue",
  "Gen Z": "bg-sticker-pink",
  "Mạng xã hội": "bg-sticker-green",
};

export function categoryClass(category: string) {
  return STYLES[category] ?? "bg-white";
}
