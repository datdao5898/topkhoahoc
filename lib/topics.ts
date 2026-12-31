// Trang chủ đề /chu-de/<slug>: gom các từ cùng nhóm, kèm phần giới thiệu viết tay.
// Chủ đề chưa có ở đây thì chưa có trang riêng. Khi một chủ đề được khoảng 5 bài thì viết thêm vào,
// đừng tạo trang chỉ có vài dòng.
export type Topic = {
  slug: string;
  category: string;
  heading: string;
  title: string;
  description: string;
  intro: string[];
};

export const TOPICS: Topic[] = [
  {
    slug: "gen-z",
    category: "Gen Z",
    heading: "Từ lóng Gen Z",
    title: "Từ lóng Gen Z là gì? Danh sách từ hot, ý nghĩa",
    description:
      "Danh sách từ lóng Gen Z đang dùng trên TikTok, Facebook, Threads: nghĩa ngắn gọn, nguồn gốc và ví dụ cho từng từ. Thêm từ mới liên tục.",
    intro: [
      "Từ lóng Gen Z là những từ và cụm từ người trẻ dùng khi nhắn tin, bình luận, làm video, thường ngắn, hài và đổi nghĩa rất nhanh.",
      "Phần lớn rơi vào ba kiểu: mượn thẳng tiếng Anh (rizz, delulu, crash out), đọc tiếng Anh theo âm Việt (suộc từ “source”), và lấy từ Việt có sẵn rồi gán nghĩa mới (lốp, khê, lò vi sóng). Bấm vào từng từ để xem nguồn gốc và cách dùng cho đúng ngữ cảnh.",
    ],
  },
  {
    slug: "mang-xa-hoi",
    category: "Mạng xã hội",
    heading: "Trend và từ hot mạng xã hội",
    title: "Trend mạng xã hội là gì? Ý nghĩa các trend, từ hot",
    description:
      "Giải thích các trend, meme và từ hot trên TikTok, Facebook, Threads: trend đó là gì, bắt nguồn từ đâu, vì sao nhiều người làm theo.",
    intro: [
      "Trend mạng xã hội là một kiểu nội dung (câu nói, điệu nhạc, cách chụp ảnh, meme) được nhiều người cùng làm lại trong một thời gian ngắn.",
      "Danh sách này gồm cả trend để chơi theo, như bicep heart hay trend linh thú, lẫn từ dùng để gọi tên chuyện đang xảy ra trên mạng, như AI slop, rage bait, brainrot. Mỗi bài nói rõ trend bắt nguồn từ đâu và lưu ý khi làm theo.",
    ],
  },
  {
    slug: "tam-ly-hoc",
    category: "Tâm lý học",
    heading: "Thuật ngữ tâm lý học dễ hiểu",
    title: "Các hiệu ứng tâm lý học: danh sách, ví dụ dễ hiểu",
    description:
      "Danh sách hiệu ứng, thiên kiến và hội chứng tâm lý học hay gặp: định nghĩa một câu, thí nghiệm gốc, ví dụ đời thường, nguồn tham khảo.",
    intro: [
      "Hiệu ứng tâm lý là những khuôn mẫu lặp lại trong cách con người nghĩ, nhớ và ra quyết định, được các nhà nghiên cứu đặt tên sau khi quan sát hoặc làm thí nghiệm.",
      "Các bài ở đây chia làm ba nhóm quen thuộc: hiệu ứng (mỏ neo, chim mồi, hào quang), thiên kiến và ngụy biện (xác nhận, chi phí chìm), và trạng thái hay được nhắc trên mạng (FOMO, burnout, overthinking).",
      "Nội dung giúp hiểu khái niệm, không dùng để tự chẩn đoán. Nếu một trạng thái ảnh hưởng nhiều đến cuộc sống, bạn nên gặp chuyên gia tâm lý.",
    ],
  },
];

export const topicOf = (category: string) => TOPICS.find((t) => t.category === category);
