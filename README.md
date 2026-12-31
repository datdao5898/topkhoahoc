# TopKhoaHoc – Mỗi ngày một thuật ngữ trending

Ai lướt mạng xã hội gặp một từ lạ (rizz, delulu, aura…) rồi Google “… là gì” sẽ vào được trang giải nghĩa của từ đó. Mỗi ngày đăng một thuật ngữ, mỗi thuật ngữ có một trang riêng tại `/thuat-ngu/<slug>`.

**Công nghệ:** Next.js 16 (App Router, trang tĩnh + ISR), Tailwind CSS 4, nội dung là các file Markdown trong `content/terms/`. Không cần database hay CMS.

## Đăng thuật ngữ mới

```bash
npm run new -- "Vibe coding"              # tự xếp vào ngày còn trống tiếp theo
npm run new -- "Vibe coding" 2026-10-20   # hoặc chọn ngày cụ thể
```

Lệnh trên tạo `content/terms/vibe-coding.md` từ mẫu `content/terms/_template.md`. Điền nội dung, commit rồi push là xong.

- **Hẹn giờ đăng:** file có `date` ở tương lai sẽ bị ẩn, đến đúng ngày đó (giờ Việt Nam) sẽ tự lên trang trong vòng khoảng 1 giờ, không cần deploy lại. Có thể viết trước cả tuần.
- **Tên file = URL:** `aura.md` → `/thuat-ngu/aura`. Đã đăng thì đừng đổi tên file (mất thứ hạng Google).
- **`short` là trường quan trọng nhất:** nó vừa là đoạn định nghĩa đầu trang, vừa là mô tả trên Google, vừa nằm trên ảnh preview khi share lên Facebook.

## Tự động viết bài mỗi sáng

Task Scheduler của Windows chạy task **"TopKhoaHoc - Thuat ngu hang ngay"** lúc 8:30 mỗi sáng. Nếu lúc đó máy đang tắt, task chạy ngay khi mở máy. Script `scripts/daily-term.ps1` sẽ:

1. `git pull`. Nếu hôm nay đã có bài (anh tự viết hoặc hẹn trước) thì dừng.
2. Gọi Claude Code (headless) làm theo `scripts/daily-term-prompt.md`: tìm từ trending, viết bài kèm nguồn.
3. `npm run build` để kiểm tra, rồi commit + push. Vercel tự deploy.

4. Đăng thuật ngữ lên Facebook Page TopKhoaHoc (`scripts/facebook-post.mjs`). Bước này dùng tool đăng bài chung ở `VN Web Studio/automation-post-articles`. Script chờ Vercel deploy xong rồi mới đăng, để bài có ảnh xem trước. Mỗi thuật ngữ chỉ đăng một lần, ghi ở `logs/facebook-posted.json`.
   - Lần đầu: mở tool (`npm start` trong automation-post-articles, vào http://localhost:8655), bấm **Kết nối Facebook**, tích chọn Page TopKhoaHoc, rồi chọn Page đó cho dự án TopKhoaHoc.
   - Xem trước nội dung bài: `node scripts/facebook-post.mjs --dry-run`. Đăng lại tay: `node scripts/facebook-post.mjs 2026-10-20`.
   - Tool nằm chỗ khác thì đặt biến môi trường `FB_PUBLISHER_DIR`.

- Log: `logs/daily-term-YYYY-MM.log`. Nếu lỗi sẽ có popup báo trên màn hình.
- Chạy thử không đăng: `powershell -ExecutionPolicy Bypass -File scripts\daily-term.ps1 -Date 2026-10-20 -DryRun`
- Muốn đổi cách chọn từ hay giọng văn: sửa `scripts/daily-term-prompt.md`.
- Tắt: mở Task Scheduler, chuột phải vào task, chọn Disable.

## Mẹo viết để lên top Google

- `term` viết đúng như người ta gõ trên mạng. Nếu có nhiều cách viết, đưa vào `aliases`.
- `faq` nên là những câu người ta search kèm, ví dụ “+1000 aura nghĩa là gì?”.
- Điền `related` để các trang liên kết với nhau, giúp Google index nhanh hơn.
- Khi sửa nội dung bài cũ, thêm `updated: YYYY-MM-DD`.

## Có sẵn cho SEO & GEO

**SEO (Google):**
- Tiêu đề dạng “X là gì? Ý nghĩa và nguồn gốc” (thuật ngữ quá dài thì đặt `seoTitle` riêng), canonical, Open Graph và ảnh preview tự sinh cho từng thuật ngữ
- JSON-LD: DefinedTerm, Article (kèm `citation` lấy từ `sources`), VideoObject (bài có Reel), FAQPage, BreadcrumbList, Organization, DefinedTermSet, CollectionPage
- Trang chủ đề `/chu-de/<slug>` (`lib/topics.ts`), link tự gắn giữa các bài (`lib/autolink.ts`)
- `/sitemap.xml`, `/robots.txt`, trang `/gioi-thieu` (quy trình biên tập, tăng độ tin cậy E-E-A-T)

**GEO (ChatGPT, Perplexity, Gemini, Google AI Overviews):**
- Mỗi bài mở đầu bằng một câu định nghĩa trả lời thẳng, có nguồn tham khảo và ngày cập nhật: dạng nội dung AI hay trích dẫn
- `/llms.txt` (mục lục cho AI) và `/llms-full.txt` (toàn bộ nội dung Markdown)
- IndexNow: GitHub Action `.github/workflows/indexnow.yml` báo bài mới cho Bing (ChatGPT Search dùng index của Bing) ngay khi bài được push và Vercel deploy xong, gồm cả bài bonus và bài viết tay. Bài hẹn ngày được báo lúc khoảng 01:30 sáng ngày đó. Chạy tay: `node scripts/indexnow.mjs <slug>` hoặc `--all`. Google không nhận IndexNow, nên có thêm bước riêng bên dưới.
- Google: cùng workflow trên chạy `scripts/google-index.mjs` để gửi lại sitemap lên Search Console sau mỗi bài mới. Chưa có secret thì bước này tự bỏ qua. Cài một lần:
  1. https://console.cloud.google.com → tạo project → bật **Google Search Console API** (và **Web Search Indexing API** nếu muốn dùng Indexing API).
  2. IAM → Service Accounts → tạo service account → Keys → Add key → JSON, tải file về.
  3. Search Console → Cài đặt → Người dùng và quyền → thêm email `client_email` trong file JSON, quyền **Chủ sở hữu**.
  4. GitHub repo → Settings → Secrets and variables → Actions → secret `GOOGLE_SERVICE_ACCOUNT` = toàn bộ nội dung file JSON. Xoá file JSON khỏi máy sau khi dán, không để trong repo.
  - Indexing API (báo từng URL, tối đa 200 URL/ngày): Google chỉ hỗ trợ chính thức cho trang tuyển dụng/livestream, dùng cho trang khác thì có thể bị bỏ qua hoặc bị thu hồi quyền. Muốn bật: thêm variable (không phải secret) `GOOGLE_INDEXING_API` = `1`.
  - Chạy tay: `GOOGLE_APPLICATION_CREDENTIALS=key.json node scripts/google-index.mjs [slug…]`. Kiểm tra bài đã được index chưa: thêm `--check <slug>`.
- `/feed.xml` (RSS): cho Telegram, Zalo… (Facebook đã tự đăng qua `scripts/facebook-post.mjs`)

## Chạy local

```bash
npm install
npm run dev
```

Đặt biến môi trường `NEXT_PUBLIC_SITE_URL` nếu domain khác `https://topkhoahoc.online`.

## Deploy

Khuyên dùng Vercel: import repo, mỗi lần push lên `main` sẽ tự deploy. Sau khi chạy, khai báo `https://<domain>/sitemap.xml` trong Google Search Console.
