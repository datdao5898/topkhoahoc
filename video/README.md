# Video thuật ngữ (Reels / Shorts / TikTok)

Video dọc 1080×1920, 55–85 giây.

**Mặc định từ 2026-12-22: kiểu người que Code Engine B1 / B2 / B3 / B9 (`video/stickman.py` + `video/stickman.mjs`)**, theo bộ [stickman-video-director](https://github.com/doorlessai/stickman-video-director) (skill `directing-stickman-videos`, cài ở `%USERPROFILE%\.claude\skills\directing-stickman-videos`). Anh David giao Claude tự chọn kiểu B hợp với từng thuật ngữ, không cần duyệt: **B1** nền trắng lưới mờ, người que nét mảnh, nhấn đỏ (khái niệm, công nghệ, mạng xã hội); **B2** người que trong cảnh màu đời thường, phụ đề trên nhãn giấy (thói quen, cảm xúc, đời sống); **B3** nền TV tối có scanline, người khối trắng phát sáng (chuyện lạ, bí ẩn, mặt tối của mạng).

- Storyboard (`scripts/daily-video-prompt.md`): `style`, `drawings` (SVG do Claude vẽ, nền trong suốt; `bg` khổ 1080×1920 cho nền cảnh B2/B3), `hooks` (10 câu hook, `hook_pick`) + cảnh 1 `opener` (hook 3 giây: `actor`, `prop`, `backdrop`; từ 2026-12-27), cảnh câu cố định (`hook.actor` / `hook.pop` / `label`), các cảnh giữa có `title` + `items` (hình / chữ / mũi tên / gạch chân, xếp trên sân khấu 1000×1400, hiện theo `beat`, chuyển động `enter` + `move`), cảnh `outro` tự dựng.
- `stickman.py` kiểm tra storyboard (lỗi → exit 2), tạo giọng VieNeu **"Hải Đăng"** (ngắt theo dấu câu, `make.voice`), rồi gọi `stickman.mjs`: SVG → PNG (sharp), chia phụ đề một dòng theo bề rộng chữ thật, đổi toạ độ sân khấu sang mặt phẳng 1280×2275 của skill, tự tính vùng an toàn dọc (`shot.portrait.regions`), chuyển động (renderer bắt buộc hình cử động ít nhất mỗi 2,5 giây), tiếng động (pop/lật giấy) và lớp tiếng nền CC0 rất nhỏ (renderer bắt buộc; không phải nhạc nền); rồi gọi thẳng `loadProject` + `render` của skill (bỏ qua bước duyệt mẫu / review độc lập của skill vì anh đã cho tự làm). Dự án skill nằm ở `<thư mục>/project/`, phim ra `<thư mục>/video.mp4`. Render khoảng 8–9 phút.
- **B9 · vẽ bảng trắng** (từ 2026-12-27): `video/stickman.py` kiểm tra và tạo giọng như các kiểu kia, rồi gọi `video/whiteboard.py` (SVG và chữ → nét bút, lên lịch mỗi lúc một nét khớp lời đọc, kiểm bằng `b9_check_stroke_schedule.py` của skill) → `video/whiteboard.mjs` (vẽ khung hình, ghép tiếng). Chữ là nét đơn của `b9_sketch_kit.py`, dấu tiếng Việt và ký hiệu thêm ở `glyph()` / `EXTRA`. Item có thêm `drag` (chọn hình rồi kéo), `opener.mark` (cụm chữ đỏ trong hook); không có `bg` / `backdrop` / `enter` / `move`. Không nhạc nền. Render ~1 phút; dựng lại hình: chạy `video/stickman.py … --no-voice`.
- Font: Mali Bold (chữ viết tay có dấu tiếng Việt; ComicNeue/Caveat của skill thiếu dấu) cho B1/B2, Noto Sans cho B3 và phụ đề B2. `video/fonts/Mali-Bold.ttf`, `PatrickHand-Regular.ttf` (OFL).
- Lệnh tay: `& $py -X utf8 video/stickman.py <storyboard> <thư mục>` (thêm `--no-voice` để dựng lại hình mà giữ giọng; chỉ dựng lại hình: `node video/stickman.mjs <thư mục>`; xem nhanh bố cục trong ~10 giây, không render: thêm `--peek` → `<thư mục>/peek.png`). B2 render ~9 phút, B3 ~40 phút (hiệu ứng TV làm bước kiểm tra khung hình của skill chậm).

**Kiểu Vox (2026-12-01 → 12-21, nay chạy tay; prompt `scripts/daily-video-prompt-vox.md`, dựng bằng HyperFrames) (`video/vox.py` + `video/vox.js`)**: nền giấy nhám có vân sống, ảnh thật in đen trắng + chấm halftone cắt dán có băng keo, mẩu báo xé / mục từ điển / trích dẫn có dải highlight vàng quét qua chữ `mark`, timeline, con số chạy, so sánh hai ảnh, khung chat, ô tìm kiếm gõ chữ, thẻ ghi chú đánh số; khoanh đỏ và mũi tên vẽ tay. 10 loại cảnh: `photo`, `clip`, `word`, `quote`, `stat`, `timeline`, `versus`, `chat`, `search`, `list`; cảnh cuối (ba ảnh + topkhoahoc.online + con dấu) tự dựng. Thẻ chữ Playfair Display (y 140–540), sân khấu y 560–1420, phụ đề hộp đen chữ đang đọc tô vàng (y 1450), giọng VieNeu **"Hải Đăng"**. Font: Playfair Display, IBM Plex Mono, Be Vietnam Pro (OFL).

- `vox.py` kiểm tra storyboard (lỗi → exit 2), tải ảnh theo từ khoá `photos` (Pixabay/Pexels/Commons như `photo.py`, cắt vuông 1400×1400; `--pick` cho Claude chọn ảnh từ 5 ứng viên), tạo giọng, tính giờ (dùng chung `stick.plan`), rồi chèn nguyên `vox.js` vào `compositions/vox.html`.
- Lệnh tay: `& $py -X utf8 video/vox.py <storyboard> <thư mục> --pick` rồi `npx hyperframes@0.8.201 check` + `render --output video.mp4` trong thư mục đó (thêm `--no-voice` để dựng lại hình mà giữ giọng). Định dạng storyboard: `scripts/daily-video-prompt-vox.md`.
- Đăng: từ 2026-12-01 `daily-video.ps1` đăng Reel ngay khi dựng xong; `-At 20:00` để hẹn giờ.

**Kiểu người que (2026-11-14 → 11-30, nay chạy tay) (`video/stick.py` + `video/stick.js`)**, theo bản HYROX: người que nét mực trên nền giấy tập, mỗi beat một cảnh nhân vật làm động tác hoặc tương tác (khoảng 30 động tác, 13 loại cảnh: `act`, `duo`, `phone`, `chat`, `panels`, `dialog`, `sign`, `calendar`, `stat`, `versus`, `crowd`, `icons`, `board`; cảnh cuối về đích tự dựng). Thẻ chữ phía trên (y 150–560), sân khấu ở giữa (mặt đất y=1300), phụ đề pop phía dưới (y 1425), giọng VieNeu **"Hải Đăng"**. Không cần ảnh hay key nào. Định dạng storyboard và bảng động tác: `scripts/daily-video-prompt-stick.md`.

- `stick.py` kiểm tra storyboard (lỗi → exit 2 để Claude viết lại), tạo giọng, tính giờ từng cảnh/thẻ, rồi chèn nguyên `stick.js` vào `compositions/stick.html` kèm dữ liệu cảnh.
- Thêm động tác: viết hàm trong `ACTIONS` ở `stick.js`, thêm tên vào `ACTIONS` ở `stick.py` và vào danh sách trong prompt. Thêm loại cảnh: `SCENES` ở `stick.js`, `TYPES` + `check_scene` ở `stick.py`, bảng trong prompt.
- Nhạc nền (mặc định tắt từ 2026-11-25, chỉ khi storyboard ghi `"music"`): storyboard ghi `"music"` (`vui` / `drama` / `am-ap` / `hoi-hop`); `stick.py` lấy một bài có tên bắt đầu bằng tông trong `C:\Users\datda\Videos\topkhoahoc\music` (đổi bằng biến `TOPKHOAHOC_MUSIC`), chuẩn hoá độ to (`MUSIC_LUFS`), lặp/cắt cho đủ dài, mở/kết mờ dần và hạ nhỏ khi có giọng (sidechain), ghi ra `assets/bgm.mp3`.
- Nhân vật chính: `"hero": true` ở cảnh / `left` / `right` / ô `panels` → người que đeo băng đô đỏ (`stick.js`, hàm `fig`). Từ 2026-11-17 `stick.py` bắt buộc nhân vật chính ở ít nhất 4 beat, `neutral` tối đa 1 lần (bỏ qua khi `--lenient`).
- Lệnh tay: `& $py -X utf8 video/stick.py <storyboard> <thư mục>` (thêm `--no-voice` để dựng lại hình mà giữ giọng đã tạo).

**Kiểu ảnh (`video/photo.py`, mặc định 2026-11-01 → 11-13, nay chạy tay)**, theo bản demo déjà vu: ảnh thật CC0 toàn khung (Ken Burns, hoà tan), thẻ chữ + icon vẽ nét, phụ đề pop, giọng VieNeu **"Hải Đăng"**. Ảnh lấy tự động từ kho Unsplash trên Wikimedia Commons theo từ khoá trong storyboard (`photos`); nguồn từng ảnh ghi ở `<thư mục>/assets/photos/CREDITS.json`. Muốn tự chọn ảnh: bỏ `p3.jpg`… vào `assets/photos` trước khi chạy (đã có thì không tải lại), hoặc đổi từ khoá rồi chạy lại.

**Chọn ảnh (`--pick`, job hằng ngày luôn bật)**: mỗi ảnh lấy tối đa 5 ứng viên, cắt khung dọc, ghép thành dải `<thư mục>/.cand/<id>.jpg`; Claude (`claude -p`, đọc `.cand/PICK.md`) xem và chọn ảnh hợp câu đọc nhất, ghi `.cand/picks.json`. Không ảnh nào hợp thì báo lỗi kèm lý do để viết lại từ khoá; lần thử cuối thêm `--lenient` để vẫn ra video.

**Pixabay / Pexels (nên có)**: kho ảnh stock lớn, đúng chủ đề hơn Commons nhiều. Pixabay: đăng nhập rồi lấy key ở https://pixabay.com/api/docs/ (mục "Parameters", dòng `key`), ghi vào `C:\Users\datda\Videos\topkhoahoc\pixabay-key.txt` (hoặc biến môi trường `PIXABAY_API_KEY`). Pexels (11/2026 đang ngừng cấp key mới): `pexels-key.txt` / `PEXELS_API_KEY`. Không để key trong repo. Không có key thì chỉ dùng Commons.

Kiểu cũ (`video/make.py`, giọng "Quang Sơn": điện thoại, chat, timeline…) vẫn dùng được bằng tay; các mục dưới đây về `motion`, `morph`, `cover` là của kiểu cũ.

## Luồng

1. **Storyboard**: file JSON mô tả từng cảnh và từng câu đọc (`logs/video/<ngày>-<slug>.json`). Mỗi sáng Claude viết theo `scripts/daily-video-prompt.md`; định dạng và các loại cảnh cũng ghi trong đó.
2. **Dựng**: `video/photo.py` tải ảnh, đọc từng câu bằng VieNeu, tính thời gian, rồi sinh project HyperFrames (cảnh, phụ đề, âm thanh) vào `C:\Users\datda\Videos\topkhoahoc\<ngày>-<slug>`.
3. **Render**: `npx hyperframes@0.8.201 render --output video.mp4` trong thư mục đó (4–10 phút).
4. **Đăng**: `node scripts/facebook-video.mjs <thư mục>` đăng Reel qua tool chung, ghi `logs/facebook-videos.json`.

`scripts/daily-video.ps1` chạy cả 4 bước; `daily-term.ps1` gọi nó sau khi đăng bài 8:30.

## Kiểu chuyển động "pop"

Thêm `"motion": "pop"` vào storyboard để dựng kiểu sinh động hơn (mặc định `classic`, job hằng ngày không đổi):

- Chuyển cảnh xoay vòng: sọc chéo quét, vòng tròn bung, cảnh cũ xoay thu nhỏ.
- Tim, sao, vòng tròn trang trí bay lơ lửng; khung hình zoom chậm suốt cảnh và rung nhẹ khi con dấu hay tên thuật ngữ đập xuống.
- Chữ nảy vào (back/elastic/bounce) thay vì hiện mờ dần; tên thuật ngữ rơi từ trên xuống từng chữ.
- Phụ đề hiện từng chữ, chữ đang đọc đổi màu vàng.

## Kiểu "tabloid" (báo lá cải / tạp chí showbiz)

`"motion": "tabloid"`: nền giấy báo chấm in, băng "TIN NÓNG" chạy chéo, chữ tên thuật ngữ in viền mờ chạy dưới đáy; tít dùng font Anton in hoa.

- Chuyển cảnh: trang báo mới đập lên, đèn flash, màn trập máy ảnh. Mỗi câu mới khung giật zoom vào/ra.
- Tên thuật ngữ ghép từ chữ cắt dán (kiểu thư nặc danh) kèm flash paparazzi.
- Phụ đề hộp đen bóng đỏ, chữ đang đọc nằm trên nền vàng.
- Cảnh `cover` (bìa tạp chí, tối đa 4 beat): `mast` (tên báo · ngày), `headline` (tít lớn), `emoji`, `note` (dải đỏ cuối bìa), `stamp`.

Ví dụ: `logs/video/2026-10-16-nepo-baby.json`.

Cảnh `morph` (dùng được ở mọi kiểu) minh hoạ đổi chữ/đọc lệch âm: `title` của cảnh; beat có `from` + `to` (tối đa 3 hàng: chữ gốc bị gạch, mũi tên, chữ mới rơi vào ô) hoặc `stamp`. Ví dụ: `logs/video/2026-10-16-ong-cha-hui-ba-cha-hom.json`.

## Lệnh tay

```powershell
$py = "C:\Users\datda\Videos\topkhoahoc\voice-samples\vieneu-env\Scripts\python.exe"
& $py -X utf8 video/photo.py logs/video/2026-11-01-red-flag.json C:\Users\datda\Videos\topkhoahoc\2026-11-01-red-flag
# kiểu cũ:
& $py -X utf8 video/make.py logs/video/2026-10-24-gaslighting.json C:\Users\datda\Videos\topkhoahoc\2026-10-24-gaslighting
# sửa chữ/cảnh mà giữ giọng đã tạo:
& $py -X utf8 video/make.py <storyboard> <thư mục> --no-voice
```

## Cài đặt

- VieNeu-TTS (miễn phí, chạy trên máy): venv ở `C:\Users\datda\Videos\topkhoahoc\voice-samples\vieneu-env` (`pip install vieneu`). Đổi đường dẫn bằng biến môi trường `VIENEU_PYTHON`.
- ffmpeg, Node 18+, HyperFrames chạy qua `npx` (bản ghim 0.8.201).
- Hiệu ứng âm thanh lấy từ skill media-use của HyperFrames (`~/.claude/skills/media-use/audio/assets/sfx`).
- Font Be Vietnam Pro và Anton (đều SIL OFL, `video/fonts/OFL.txt`).
