# TopKhoaHoc

Từ điển thuật ngữ trending (Next.js, nội dung Markdown trong `content/terms/`). Chi tiết xem README.md.

## Quy trình mỗi ngày (Task Scheduler "TopKhoaHoc - Thuat ngu hang ngay", 8:30 sáng)

`scripts/daily-term.ps1` làm lần lượt:

1. Viết thuật ngữ, theo hướng dẫn trong `scripts/daily-term-prompt.md`. Từ 2026-12-31 (theo yêu cầu anh David): khoảng 5 bài trend + 2 bài tâm lý học mỗi tuần; bài trend phải có ít nhất 2 nguồn đăng trong 5 ngày gần nhất, không lấy từ danh sách tổng kết năm. Muốn hẹn chủ đề cho một ngày thì ghi vào mục "Lịch đặt trước" của prompt.
2. Build, commit rồi push. Vercel tự deploy lên https://topkhoahoc.online.
3. Làm video dọc cho thuật ngữ rồi **đăng Reel ngay** khi dựng xong lên Facebook Page **"Mỗi ngày một thuật ngữ trending"** (id 1477354225450684), caption có link bài, bằng `scripts/daily-video.ps1` (xem `video/README.md`). Lỗi ở bước này không ảnh hưởng 2 bước trên.

Từ 2026-12-08 (theo yêu cầu anh David) Facebook **chỉ đăng Reel kèm link**, không đăng bài viết riêng (`scripts/facebook-post.mjs`) nữa; script đó chỉ còn chạy tay.

Mỗi lần push bài mới vào `content/terms/`, GitHub Action `.github/workflows/indexnow.yml` tự chờ Vercel deploy rồi báo IndexNow (`scripts/indexnow.mjs`). Bước này nằm ngoài script trên, nên cả bài bonus và bài viết tay đều được báo.

## Video thuật ngữ

- Kiểu dựng (từ 2026-12-22, theo yêu cầu anh David): **kiểu người que Code Engine của bộ [stickman-video-director](https://github.com/doorlessai/stickman-video-director)** (skill `directing-stickman-videos` cài ở `%USERPROFILE%\.claude\skills\`). Claude **tự chọn B1 / B2 / B3 / B9** hợp với kịch bản, không theo khuôn, không có kiểu mặc định, anh không cần duyệt (B4–B8, B10 của bộ này chưa nối vào máy): B1 nền trắng nét mảnh, B2 cảnh màu đời thường, B3 nền TV tối, B9 vẽ bảng trắng từng nét (từ 2026-12-27, theo yêu cầu anh David; dựng riêng bằng `video/whiteboard.py` + `video/whiteboard.mjs`, render ~1 phút). Hình người que / đồ vật / nền cảnh Claude vẽ bằng SVG trong storyboard. `video/stickman.py` (kiểm tra storyboard, giọng) + `video/stickman.mjs` (SVG → PNG, phụ đề, vùng an toàn, chuyển động, gọi renderer của skill). Kiểu Vox (`video/vox.py` + `video/vox.js`, prompt `scripts/daily-video-prompt-vox.md`, 2026-12-01 → 12-21), kiểu người que cũ (`video/stick.py`, 2026-11-14 → 11-30) và kiểu ảnh (`video/photo.py`) chỉ còn chạy tay.
- Giọng: VieNeu-TTS, preset **"Hải Đăng"**, chạy trên máy, miễn phí. Văn phong trẻ trung, tếu.
- Ngắt theo dấu câu (từ 2026-12-16, theo yêu cầu anh David): `video/make.py` tách mỗi câu thành từng vế ở dấu câu, đọc riêng rồi chèn khoảng lặng (bảng `PAUSE`: phẩy 0,3s … hỏi 0,52s), vì VieNeu đọc cả câu một hơi. Muốn ngắt dài/ngắn hơn thì sửa bảng `PAUSE`.
- Mạch kể: hook 3 giây → câu cố định gọi tên → tình huống → nghĩa → nguồn gốc → vì sao → cú đảo chiều "Nhưng khoan…" → lưu ý. `video/stickman.py` bắt buộc mỗi cảnh giữa có ít nhất một hình cử động từ đầu cảnh (renderer của skill báo lỗi nếu khung hình đứng yên quá 2,5 giây).
- **Không nhạc nền** (từ 2026-11-25, theo yêu cầu người dùng): prompt không ghi `"music"`. Kiểu Code Engine chỉ có tiếng động nhỏ (pop, lật giấy) và một lớp tiếng nền CC0 rất nhỏ mà renderer của skill bắt buộc, không phải nhạc. Muốn có nhạc cho một video chạy tay thì ghi `"music"` (`vui` / `drama` / `am-ap` / `hoi-hop`) trong storyboard; nhạc lấy từ `C:\Users\datda\Videos\topkhoahoc\music`.
- Storyboard JSON (`logs/video/`) → `video/stickman.py` (giọng + `video/stickman.mjs` render bằng Code Engine của skill, ~9 phút) → `scripts/facebook-video.mjs`.
- Mỗi thuật ngữ chỉ đăng video một lần, ghi ở `logs/facebook-videos.json`, tách khỏi `logs/facebook-posted.json` của bài viết.
- Reel được nhúng vào trang thuật ngữ (ngay khi đăng, hoặc tới giờ nếu hẹn `-At`), lấy từ `content/videos.json` (có trong repo). `scripts/facebook-video.mjs` ghi file này, `scripts/daily-video.ps1` commit và push.
- **Hook 3 giây** (từ 2026-12-27, theo yêu cầu anh David): Claude viết **10 câu hook** (≤ 12 chữ, đọc dưới 3 giây, trộn ≥ 5 kiểu: câu hỏi, sự thật bất ngờ, cảnh báo, trước/sau, tò mò, nói thẳng "bạn"), tự chọn 1 câu chạm cảm xúc nhất, dựng thành cảnh 1 `opener`: câu hook chữ thật to từ khung hình đầu, nền rực (`backdrop`), nhân vật phóng đại đập vào khung. Câu mẫu anh ưng: "Bạn nợ đứa trẻ lớp 1 một lời giải thích." 10 câu lưu ở `hooks` trong storyboard; `video/stickman.py` kiểm tra (`check_opener`).
- Câu cố định (từ 2026-12-13, từ 2026-12-27 đứng ngay sau hook 3 giây): cảnh 2 đọc câu **"Mỗi ngày một thuật ngữ trending, từ hôm nay: [tên thuật ngữ]"** kèm cảnh hook gây chú ý mạnh: tên thuật ngữ chữ thật to, người que biểu cảm phóng đại (`hook.actor`), vật lạ bay vào đập trúng ở giây 0,5 (`hook.pop`) làm nhân vật rung lên, câu chọc tò mò `label`; rồi dựng như bình thường. `video/stickman.py` tự sửa câu nếu sai mẫu (`HOOK_SAY`); cách chọn hình ở `scripts/daily-video-prompt.md`.
- Sửa bố cục / chuyển động / hook / outro: `video/stickman.mjs` (thêm kiểu `enter`/`move` thì khai báo cả `ENTERS`/`MOVES` ở `video/stickman.py` và trong prompt). Sửa cách viết kịch bản: `scripts/daily-video-prompt.md`. Không sửa file trong thư mục skill. Kiểu cũ: `video/vox.py` (Vox), `video/stick.py` (người que cũ), `video/photo.py` (ảnh), `video/make.py` (điện thoại/chat/timeline; `make.voice` vẫn là phần tạo giọng dùng chung).

## Giao diện web

- Từ 2026-12-31 (theo yêu cầu anh David, dùng skill [unslop-ui](https://github.com/JCarterJohnson/vibecoded-design-tells)): giao diện bám bộ nhận diện của kênh, lấy từ `brand/youtube/banner.png`: nền vàng `sun`, viền mực `ink`, cam `flame`, nhãn dán hồng / xanh / lá, linh vật bong bóng chat (`components/Mascot.tsx`).
- Màu và bo góc khai báo ở `app/globals.css`; bảng màu và bo góc mặc định của Tailwind đã **tắt**, class như `bg-stone-50` hay `rounded-2xl` sẽ không có tác dụng.
- Danh sách từ là dòng mục từ kẻ ngang (`TermList`), không dùng lưới thẻ. Bóng cứng chỉ cho thứ "dán" lên nền. Không gradient màu, không emoji làm icon, không hiệu ứng trôi/phóng to.
- Màn rộng: Reel nằm cột phải trang thuật ngữ và đi theo khi cuộn; bài chưa có Reel thì tự thu về một cột.
- Ảnh chia sẻ (`lib/og.tsx`) dùng cùng bộ nhận diện.

## SEO / GEO

- Từ 2026-12-31 (theo yêu cầu anh David, dùng bộ [seo-geo-claude-skills](https://github.com/aaron-he-zhu/seo-geo-claude-skills) bản v9.9.12; repo này nay chỉ còn trỏ sang `aaron-marketing-skills`).
- **Trang chủ đề** `/chu-de/<slug>`: khai báo và viết phần giới thiệu ở `lib/topics.ts`. Chủ đề nào được khoảng 5 bài thì thêm vào, đừng tạo trang chỉ có vài dòng. Thêm xong thì link, sitemap, llms.txt, IndexNow tự nhận.
- **Link trong thân bài** tự gắn khi render (`lib/autolink.ts`): lần đầu nhắc đúng tên một bài khác thì thành link, tối đa 6 link mỗi bài. Từ đơn ngắn (lốp, khê, chan…) chỉ gắn khi in nghiêng/đậm hoặc trong ngoặc kép.
- **Thuật ngữ liên quan** (`getRelatedTerms`): 4–6 bài, lấy `related`, bài khai ngược lại, rồi bài kế tiếp cùng chủ đề theo vòng tròn để bài cũ không bị bỏ rơi.
- Tiêu đề quá 60 ký tự tự bỏ phần " | TopKhoaHoc". Bài có Reel có thêm dữ liệu `VideoObject`.
- Sửa nội dung một bài cũ (thêm ý, thêm nguồn) thì ghi `updated: YYYY-MM-DD` trong frontmatter.

## Đăng Facebook

- Không gọi Facebook Graph API trực tiếp, và không lưu token trong repo này.
- Mọi bài đều đi qua **tool đăng bài chung** ở `../VN Web Studio/automation-post-articles` (dự án `topkhoahoc` trong tool). Tool giữ token Page, tự chèn link topkhoahoc.online và ghi lịch sử bài.
- Đăng thuật ngữ của một ngày:
  - `node scripts/facebook-post.mjs [YYYY-MM-DD]`
  - Script chờ trang thuật ngữ lên mạng rồi mới đăng, để bài có ảnh xem trước.
  - Mỗi thuật ngữ chỉ đăng một lần, ghi lại ở `logs/facebook-posted.json`.
- Xem trước nội dung bài, không đăng: `node scripts/facebook-post.mjs --dry-run`.
- Đăng bài tuỳ ý (không phải thuật ngữ):
  - Ghi nội dung vào một file rồi chạy trong thư mục tool:
    `node server/scripts/post.mjs --project topkhoahoc --message-file <file> [--link <url>] [--video <file.mp4>] [--schedule <giờ ISO>] [--title "..."] [--draft]`
  - `--video` đăng file mp4 dọc thành Reel. Thêm `--schedule 2026-10-30T20:00:00+07:00` để Facebook tự đăng đúng giờ (chỉ cho Reel).
  - Làm video và đăng cho một thuật ngữ bất kỳ: `scripts/daily-video.ps1 -Slug <slug>` (đăng ngay; thêm `-At 20:00` nếu muốn hẹn giờ).
  - Lệnh này **đăng công khai ngay**, nên chỉ chạy khi người dùng yêu cầu. Muốn thử thì dùng `--draft` (bài nằm trên Page nhưng không ai thấy).
- Sửa nội dung bài Facebook (câu mở, ví dụ, hashtag): sửa hàm `caption()` trong `scripts/facebook-post.mjs`.
- Lỗi "chưa có Facebook Page": mở tool (`npm start` trong automation-post-articles, vào http://localhost:8655) rồi bấm **Kết nối / xác thực lại Facebook**, tích Page TopKhoaHoc.
