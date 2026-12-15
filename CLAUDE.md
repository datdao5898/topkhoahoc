# TopKhoaHoc

Từ điển thuật ngữ trending (Next.js, nội dung Markdown trong `content/terms/`). Chi tiết xem README.md.

## Quy trình mỗi ngày (Task Scheduler "TopKhoaHoc - Thuat ngu hang ngay", 8:30 sáng)

`scripts/daily-term.ps1` làm lần lượt:

1. Viết thuật ngữ, theo hướng dẫn trong `scripts/daily-term-prompt.md`.
2. Build, commit rồi push. Vercel tự deploy lên https://topkhoahoc.online.
3. Làm video dọc cho thuật ngữ rồi **đăng Reel ngay** khi dựng xong lên Facebook Page **"Mỗi ngày một thuật ngữ trending"** (id 1477354225450684), caption có link bài, bằng `scripts/daily-video.ps1` (xem `video/README.md`). Lỗi ở bước này không ảnh hưởng 2 bước trên.

Từ 2026-12-08 (theo yêu cầu anh David) Facebook **chỉ đăng Reel kèm link**, không đăng bài viết riêng (`scripts/facebook-post.mjs`) nữa; script đó chỉ còn chạy tay.

Mỗi lần push bài mới vào `content/terms/`, GitHub Action `.github/workflows/indexnow.yml` tự chờ Vercel deploy rồi báo IndexNow (`scripts/indexnow.mjs`). Bước này nằm ngoài script trên, nên cả bài bonus và bài viết tay đều được báo.

## Video thuật ngữ

- Kiểu dựng (từ 2026-12-01, theo yêu cầu anh David): **kiểu Vox**: nền giấy nhám, hình minh hoạ cắt dán có băng keo, **vẽ bằng SVG ngay trong storyboard** (từ 2026-12-02, theo yêu cầu anh David; không tìm ảnh trên mạng nữa vì hay không có ảnh hợp, làm hỏng video), mẩu báo / mục từ điển có highlight vàng quét qua, timeline, số chạy, khoanh đỏ, mũi tên. Thẻ chữ phía trên, phụ đề phía dưới. `video/vox.py` (kiểm tra storyboard + SVG, giọng, ráp; mục `photos` ghi từ khoá thay vì SVG thì vẫn tìm ảnh thật như cũ, chỉ dùng khi chạy tay) + `video/vox.js` (dựng hình). Kiểu người que (`video/stick.py`, prompt `scripts/daily-video-prompt-stick.md`, 2026-11-14 → 11-30) và kiểu ảnh toàn khung (`video/photo.py`) chỉ còn chạy tay.
- Giọng: VieNeu-TTS, preset **"Hải Đăng"**, chạy trên máy, miễn phí. Văn phong trẻ trung, tếu.
- Ngắt theo dấu câu (từ 2026-12-16, theo yêu cầu anh David): `video/make.py` tách mỗi câu thành từng vế ở dấu câu, đọc riêng rồi chèn khoảng lặng (bảng `PAUSE`: phẩy 0,3s … hỏi 0,52s), vì VieNeu đọc cả câu một hơi. Muốn ngắt dài/ngắn hơn thì sửa bảng `PAUSE`.
- Mạch kể: hook gọi tên → tình huống → nghĩa → nguồn gốc → vì sao → cú đảo chiều "Nhưng khoan…" → lưu ý. `video/vox.py` bắt buộc ít nhất 5 loại cảnh và hình ở ít nhất 4 chỗ. (Quy tắc nhân vật chính `hero` chỉ còn ở kiểu người que.)
- **Không nhạc nền** (từ 2026-11-25, theo yêu cầu người dùng): prompt không ghi `"music"`, `vox.py`/`stick.py` không bắt buộc. Muốn có nhạc cho một video chạy tay thì ghi `"music"` (`vui` / `drama` / `am-ap` / `hoi-hop`) trong storyboard; nhạc lấy từ `C:\Users\datda\Videos\topkhoahoc\music`.
- Storyboard JSON (`logs/video/`) → `video/vox.py --pick` (hình SVG + giọng + tính thời gian + ráp cảnh; phần vẽ ở `video/vox.js`) → render HyperFrames → `scripts/facebook-video.mjs`.
- Mỗi thuật ngữ chỉ đăng video một lần, ghi ở `logs/facebook-videos.json`, tách khỏi `logs/facebook-posted.json` của bài viết.
- Reel được nhúng vào trang thuật ngữ (ngay khi đăng, hoặc tới giờ nếu hẹn `-At`), lấy từ `content/videos.json` (có trong repo). `scripts/facebook-video.mjs` ghi file này, `scripts/daily-video.ps1` commit và push.
- Hook cố định (từ 2026-12-13, theo yêu cầu anh David): mọi video mở bằng câu **"Mỗi ngày một thuật ngữ trending, từ hôm nay: [tên thuật ngữ]"** kèm cảnh `hook` gây chú ý mạnh: nền đỏ/vàng rực phủ kín có tia xoay, nhân vật cắt dán to mặt phóng đại (`photo`), vật lạ bay vào đập trúng ở giây 0,5 (`pop`), tên thuật ngữ chữ Anton khổng lồ; rồi dựng như bình thường. (Bản đầu dùng ảnh nhỏ trên nền giấy, anh David chê chưa đủ gây chú ý.) Giọng, thẻ chữ và hình vào từ khung hình đầu, cảnh mở đầu giữ ít nhất 3 giây. `video/vox.py` tự kiểm tra và tự sửa câu nếu sai mẫu (`HOOK_SAY`); cách chọn hình ở `scripts/daily-video-prompt.md`.
- Sửa giao diện / loại cảnh Vox: `video/vox.js` (CSS ở `video/vox.py`; thêm loại cảnh thì khai báo cả `TYPES` + `check_scene` ở `vox.py` và bảng trong prompt). Sửa cách viết kịch bản: `scripts/daily-video-prompt.md`. Kiểu cũ: `video/stick.py` (người que), `video/photo.py` (ảnh), `video/make.py` (điện thoại/chat/timeline).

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
