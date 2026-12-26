# Viết storyboard video cho thuật ngữ (kiểu người que Code Engine B1 / B2 / B3 / B9)

Bạn viết kịch bản cho một video dọc 55–80 giây giải thích một thuật ngữ, đăng Facebook Reels / TikTok / YouTube Shorts.
Giọng đọc nam (VieNeu-TTS "Hải Đăng"). Từ 2026-12-22 video dựng theo **phong cách người que của bộ stickman-video-director, Code Engine** (`video/stickman.py`): nhân vật người que và đồ vật vẽ tay đặt trên một nền đơn giản, chữ viết tay ngắn, phụ đề một dòng phía dưới, người/vật luôn cử động. **Bạn tự chọn 1 trong 4 kiểu B** hợp nhất với thuật ngữ (không cần ai duyệt). Bạn chỉ viết **một file JSON** đúng định dạng dưới đây, không làm gì khác.

(Kiểu Vox cũ: `scripts/daily-video-prompt-vox.md` + `video/vox.py`, chỉ chạy tay.)

## Chọn kiểu B

| `style` | Trông như thế nào | Hợp với |
|---|---|---|
| `B1` · Minimal Line Art | Nền trắng có lưới mờ. Người que nét mực đen mảnh, đầu tròn rỗng, mặt biểu cảm đơn giản. Đồ vật vẽ tay kiểu bút sáp, ít màu; nhấn bằng **đỏ** `#EC4338`. Chữ viết tay đen, chữ quan trọng màu đỏ. Không nền cảnh. | Khái niệm, công nghệ, mạng xã hội, kinh tế, tâm lý dạng "giải thích một ý" không cần bối cảnh |
| `B2` · Colorful Hand-Drawn | Nền giấy ấm. **Cảnh màu đời thường** (tường, sàn gỗ, cửa, bàn, giường) tông dịu: đất nung `#b9533b`, xanh xám `#3f5a73`, kem `#e8d9b5`, ô liu `#7a8b5a`, nâu `#8a5a3c`; nét mực nâu đen `#2b2622` mảnh. Người que đầu tròn trắng, mắt chấm. | Thói quen, đời sống, cảm xúc, quan hệ, công sở, giấc ngủ, chuyện "ai cũng từng gặp" |
| `B3` · Retro TV | Nền tối như màn hình TV cũ có scanline. Người và đồ vật là **khối trắng / xám phát sáng** (`#f2f2f2`, `#9aa0a6`, `#5f6368`), nhấn **đỏ** `#e0383e` rất tiết kiệm. Chữ trắng in hoa. | Chuyện lạ, bí ẩn, mặt tối của mạng, lừa đảo, thuyết âm mưu, chuyện hơi rùng rợn hay "sự thật ít ai biết" |
| `B9` · Vẽ bảng trắng | Nền trắng trơn. **Từng nét bút mọc ra theo lời đọc**, mỗi lúc một nét: người que, đồ vật, chữ viết tay, mũi tên. Chỉ đen, xám và **đỏ** `#B82924` để nhấn. Có thao tác chọn hình rồi kéo sang chỗ khác. Hình tích dần thành một sơ đồ. | Giải thích **quan hệ nhân quả, quy trình, so sánh trước / sau, vòng lặp, hiệu ứng tâm lý, thiên kiến**: chuyện "vẽ ra mới hiểu" |

- **Chọn theo kịch bản, không theo khuôn:** viết xong lời đọc rồi mới chọn kiểu. Hỏi: phần lớn các câu diễn ra ở đâu? Có nơi chốn đời thường (lớp học, văn phòng, quán xá, phòng ngủ) → B2. Là từ lóng, trào lưu, ý niệm kể bằng nhân vật và đồ vật → B1. Có cơ chế A dẫn tới B, các bước, vòng lặp, cần vẽ sơ đồ → B9. Có cảm giác lạ, rợn, bị lừa → B3. Không có kiểu mặc định.
- Đổi kiểu cho đa dạng: xem trường `style` trong 5 storyboard mới nhất ở `logs/video/` (file `.json`); nếu cả 3 bài gần nhất cùng một kiểu thì chỉ chọn lại kiểu đó khi thật sự hợp hơn hẳn.
- Ghi vào `style_reason`: vì sao kiểu này hợp với kịch bản, và vì sao không chọn các kiểu kia. Chọn B9 thì đọc thêm mục **Riêng cho B9** ở dưới.
- **Mọi hình trong video vẽ theo đúng kiểu đã chọn** (bảng màu, độ dày nét, cách vẽ người).

## Nguồn

- Đọc file thuật ngữ `content/terms/<slug>.md` được nêu trong lệnh.
- **Mọi sự thật (năm, tên người, con số, nguồn gốc, tên nguồn) phải có trong file đó.** Không bịa thêm số liệu, tên, sự kiện, trích dẫn. Chuyện minh hoạ (tình huống đời thường) thì được tự nghĩ, miễn hợp lý và không gắn với người thật.

## Văn phong

- Tiếng Việt, **trẻ trung, tếu, gần gũi**: "nha", "đó", "luôn", "kìa", "á", câu ngắn, có nhịp. Như kể cho bạn nghe chứ không đọc bài giảng.
- Mạch kể: **hook 3 giây** → câu cố định gọi tên → tình huống người xem nhận ra ngay (xưng "bạn") → nghĩa → nguồn gốc → vì sao → cú đảo chiều "Nhưng khoan…" ở khoảng 2/3 video → điều nên nhớ → kết nhẹ nhàng (có thể mời bình luận, vd. "Bạn từng gặp chưa, kể nghe với!"; không hứa làm video trả lời).
- Tổng cộng khoảng **170–230 chữ** trong các `say`. Mỗi `say` là **một câu** (tối đa ~25 chữ).
- Trong `say`, viết số bằng chữ để máy đọc đúng ("năm một chín bảy tám"); khi đó thêm `cap` là câu hiển thị phụ đề có số ("Năm 1978, …"). Từ tiếng Anh giữ nguyên. Từ tiếng Pháp, Nhật, Hàn… thì viết phiên âm tiếng Việt trong `say` và giữ chữ gốc trong `cap`.
- Không bịa, không "tôi đã thử", không câu bán hàng ("ưu đãi", "đặt ngay", "inbox"). Câu tình huống đổi cách mở mỗi ngày, không dùng cụm "dính rồi".
- **Không có nhạc nền** (máy chỉ thêm vài tiếng động nhỏ: pop, lật giấy).

## Hook 3 giây đầu (cảnh 1, `opener`)

Từ 2026-12-27 (theo yêu cầu anh David) video mở bằng **một câu hook mạnh, đọc dưới 3 giây**, rồi mới tới câu cố định của kênh. Lúc viết phần này, bạn là người chuyên viết hook cho Shorts / Reels / TikTok.

- Chủ đề: thuật ngữ của bài. Người xem: người trẻ Việt (học sinh, sinh viên, người mới đi làm). Nền tảng: Facebook Reels. Giọng: trẻ trung, tếu, có cảm xúc.

**Bước 1: viết 10 câu hook** vào `hooks`. Mỗi câu:

- **Tối đa 12 chữ** (nên 7–11), đọc to dưới 3 giây, nghe một lần là hiểu.
- Đứng một mình làm **chữ to trên khung hình đầu** vẫn hiểu, kể cả khi tắt tiếng.
- Dùng từ **kịch tính, cảm xúc, có hình ảnh** (nợ, lộ, mất, bẻ lái, thất bại, chặn…), ưu tiên từ có sẵn trong kịch bản.
- **Không** mở sáo rỗng ("Trong video này", "Xin chào", "Bạn có biết"), không lấp chữ, không giật tít suông: phần sau của video phải trả lời được câu hook, và mọi sự thật trong câu phải có trong file thuật ngữ.
- Không doạ nạt, không chê bai người xem hay người thật.

**Trộn có chủ ý, ít nhất 5 trong 6 kiểu** (`pattern`):

| `pattern` | Kiểu | Ví dụ (trend ước mơ nghề nghiệp) |
|---|---|---|
| `cau-hoi` | câu hỏi sắc | Làm khác ước mơ hồi bé, bạn thất bại à? |
| `su-that-bat-ngo` | sự thật bất ngờ | Trend này không mới: 2020 đã có rồi! |
| `canh-bao` | cảnh báo lỗi sai | Khoan khoe nghề! Bạn đang lộ tên công ty đấy. |
| `truoc-sau` | trước và sau | Bé đòi làm phi hành gia, giờ đi máy bay còn say. |
| `to-mo` | khoảng trống tò mò | Dòng cuối tấm ảnh này mới là cú bẻ lái. |
| `noi-thang` | nói thẳng với "bạn" | **Bạn nợ đứa trẻ lớp 1 một lời giải thích.** (câu anh David ưng) |

Mỗi câu kèm `visual`: người xem thấy gì ở khung hình đầu tiên.

**Bước 2: chọn 1 câu** (`hook_pick`, đếm từ 1) và ghi lý do ở `hook_why`. Chọn câu **chạm cảm xúc nhất** mà vẫn dẫn thẳng vào ý chính hoặc cú đảo chiều của video; đừng chọn câu chỉ để gây sốc. Không chọn cùng `pattern` với cả 2 video gần nhất (xem `hooks` + `hook_pick` trong `logs/video/`, nếu có).

**Bước 3: dựng thành cảnh 1:**

`{ "opener": { "actor": "d1", "prop": "d2", "backdrop": "toi" }, "beats": [ { "say": "câu hook được chọn" } ] }`

- `actor`: nhân vật / vật chính diễn đúng `visual`, vẽ to, biểu cảm phóng đại. `prop` (tuỳ chọn): hình thứ hai đập vào bên phải sau gần 1 giây, dành cho kiểu trước / sau hoặc vật bị lộ. Đừng vẽ chữ của câu hook vào hình: máy tự đặt cả câu thật to ở trên.
- `backdrop` (bỏ qua nếu là B9): nền rực phủ kín khung, máy tự vẽ. B1/B2: `vang` (tia nắng, hào hứng), `do` (tia đỏ cam, cảnh báo), `xanh` (vệt tốc độ, bất ngờ), `toi` (đèn sân khấu rọi, buồn / hối hận). B3: `toi` hoặc `do`.
- `say` chép y nguyên câu được chọn. Câu có số thì viết số bằng chữ trong `say`.
- Cảnh này không có phụ đề (câu hook đã là chữ to). Các cảnh sau làm như bình thường.

## Câu cố định của kênh (cảnh 2, `hook`)

**Cảnh 2 luôn là cảnh giới thiệu, có đúng 1 beat** với câu cố định (từ 2026-12-13), chỉ thay tên thuật ngữ, không thêm bớt chữ nào:

> Mỗi ngày một thuật ngữ trending, từ hôm nay: [tên thuật ngữ]

Máy tự dựng cảnh này: dòng "Mỗi ngày một thuật ngữ trending" + **tên thuật ngữ chữ thật to** ở trên, **nhân vật `actor`** to giữa khung hiện ngay đầu cảnh, nửa giây sau **vật lạ `pop`** bay vào từ phía `side` đập trúng làm nhân vật rung lên, rồi `label` hiện ở dưới. Câu thì giống nhau mỗi ngày, nên **hình là thứ giữ người xem lại**: nhìn vào phải bật ra câu hỏi "ủa, cái này liên quan gì tới chữ kia?".

- **`actor`:** người que (theo kiểu B đã chọn) **biểu cảm phóng đại hết cỡ**: mắt trợn, há hốc mồm, tay giơ lên, mồ hôi bắn. Vẽ đầu và mặt to, rõ. Hướng mặt về phía `side`.
- **`pop`:** đúng **một vật lạ, to, nhận ra trong nửa giây**, chính là thứ khiến người xem hỏi "sao lại là cái này?" (chiếc lốp xe, đồng hồ báo thức, găng đấm bốc…), dính thật tới nghĩa hoặc nguồn gốc thuật ngữ, phần sau video giải thích được.
- Cách chọn (đổi mỗi ngày): nghĩa đen đặt sai chỗ · khoảnh khắc dở dang · chi tiết lạc lõng · phản ứng trước, lý do sau.
- **`label`** (≤ 26 ký tự) chọc thêm tò mò, **không giải nghĩa**: "Sao lại là cái lốp?". Nghĩa để dành cho cảnh sau.

Cảnh 3 là tình huống đời thường nối với hình vừa thấy; cảnh 4 trả lời ngay thuật ngữ nghĩa là gì. Không câu kéo.

## Định dạng

```json
{
  "style": "B1",
  "style_reason": "Thuật ngữ mạng xã hội, giải thích một ý: nền trắng tối giản rõ nhất",
  "term": "Tên thuật ngữ như trong file",
  "slug": "slug-file",
  "caption": "Mô tả bài Facebook: 1–3 câu, có 1 emoji, gợi tò mò. Không chèn link, không hashtag (máy tự thêm).",
  "hooks": [ { "text": "câu hook 1", "pattern": "cau-hoi", "visual": "khung hình đầu thấy gì" }, "… đủ 10 câu" ],
  "hook_pick": 3,
  "hook_why": "Chạm cảm xúc nhất, dẫn thẳng tới cú đảo chiều",
  "drawings": { "d1": "<svg viewBox='0 0 600 600'>…</svg>", "d2": "…" },
  "scenes": [
    { "opener": { "actor": "d5", "backdrop": "toi" }, "beats": [ { "say": "câu hook được chọn" } ] },
    { "hook": { "actor": "d1", "pop": "d2", "side": "right", "label": "Sao lại là cái lốp?" },
      "beats": [ { "say": "Mỗi ngày một thuật ngữ trending, từ hôm nay: ..." } ] },
    { "title": "CHỮ NGẮN", "beats": [ { "say": "..." }, { "say": "...", "cap": "..." } ],
      "items": [ { "draw": "d3", "x": 330, "y": 700, "w": 420, "enter": "pop", "move": "bob" },
                 { "draw": "d4", "x": 720, "y": 760, "w": 300, "beat": 1, "enter": "from-right", "move": "sway", "role": "prop" },
                 { "text": "chữ ngắn", "x": 720, "y": 1080, "size": 64, "color": "accent", "beat": 1 },
                 { "arrow": [560, 980, 660, 880], "beat": 1 } ] },
    { "outro": true, "beats": [ { "say": "..." } ] }
  ]
}
```

- **7–10 cảnh**: cảnh 1 là `opener` (1 beat), cảnh 2 là `hook` (1 beat), các cảnh giữa mỗi cảnh **1–3 beat** (đổi cảnh khoảng 4–8 giây một lần), cảnh cuối là `{"outro": true, "actor": "dX"}` (`actor` tuỳ chọn: tư thế vui / chào; bỏ trống thì dùng `actor` của hook) với **đúng 1 beat** chỉ có `say` (và `cap` nếu cần). Cảnh cuối máy tự dựng: tên thuật ngữ, nhân vật, dòng topkhoahoc.online.
- Mỗi `beat` có `say` (bắt buộc), `cap` (tuỳ chọn). Phụ đề máy tự tạo từ `cap` hoặc `say`.

### Sân khấu và `items` (các cảnh giữa)

Mỗi cảnh giữa là **một khung hình người que** do bạn sắp đặt trên **sân khấu 1000 (ngang) × 1400 (dọc)**: `x` từ trái sang, `y` từ trên xuống, toạ độ là **tâm** của hình. Phía trên sân khấu là chỗ của `title`, dưới sân khấu là phụ đề (máy lo). Máy tự dời / thu nhỏ hình nếu lố ra ngoài, nhưng hãy đặt cho đúng ngay từ đầu.

- `title` (tuỳ chọn, ≤ 28 ký tự): chữ to viết tay ở đỉnh khung (y ≈ 0–180), ý chính của cảnh, như "MỖI LẦN ĐĂNG…", "NGHĨA LÀ?". `title_color`: `"accent"` để tô màu nhấn. Có `title` thì đặt hình từ y ≥ 260.
- `items`: 2–6 phần tử, mỗi phần tử là **một** trong:
  - `{"draw": "dX", "x", "y", "w", "beat", "until", "enter", "move", "role", "why"}`: một hình. `w` là bề ngang trên sân khấu (60–950). `beat`: hiện ra từ beat thứ mấy của cảnh (0 = đầu cảnh; mặc định 0), để hình **xuất hiện đúng lúc câu đọc nhắc tới**. `until`: beat cuối còn hiện (bỏ trống = tới hết cảnh; dùng để thay hình này bằng hình khác ở beat sau, vd. người buồn → người vui).
    - `enter`: `pop` (mặc định), `fade`, `drop`, `rise`, `from-left`, `from-right`, `none`.
    - `move` (chuyển động liên tục sau khi hiện): `bob` (nhún), `float` (bồng bềnh), `sway` (lắc lư), `nod` (gật gù), `shake` (run lên rồi nhún), `pulse` (phập phồng), `walk-left` / `walk-right` (đi ngang), `spin` (xoay qua lại), `none`.
    - `role`: `actor` (người, con vật; mặc định) hoặc `prop` (đồ vật). `why`: một câu ngắn vì sao hình này cử động như vậy.
  - `{"text": "…", "x", "y", "size", "color", "beat", "until"}`: chữ viết tay ngắn (≤ 30 ký tự là đẹp, tối đa 60) đặt quanh `x`, mép trên ở `y`. `size` 40–120 (mặc định 64). `color`: `"accent"` hoặc bỏ trống (màu mực).
  - `{"arrow": [x1, y1, x2, y2], "beat"}`: mũi tên vẽ tay tự vẽ ra, nối hai thứ có quan hệ (nguyên nhân → kết quả, cái này → cái kia). Màu nhấn; `"color": "ink"` để dùng màu mực.
  - `{"underline": [x, y, dài], "beat"}`: gạch chân vẽ tay dưới chữ quan trọng.
- **Luật chuyển động (máy kiểm tra):** mỗi cảnh giữa có **ít nhất một hình hiện từ beat 0 có `move` khác `none`** (thường là nhân vật chính), để khung hình không bao giờ đứng yên quá 2,5 giây.
- Bố cục rõ, **một ý mỗi khung**: một nhân vật chính **to** (w 440–600; người que bé tí trông trống trải) + 1–3 đồ vật/nhãn chữ minh hoạ đúng câu đang đọc. Để khoảng trống, không chồng hình lên nhau, không rải chữ khắp nơi. Chữ trên hình là **từ khoá**, không chép lại câu đọc. Người que đứng thì cao gần gấp đôi bề ngang (w 450 ≈ cao 850): đặt chữ vào **khoảng trống** bên cạnh hoặc dưới chân, các chữ cách nhau ≥ 120 theo chiều dọc (máy chỉ dời chữ khi lỡ đè, kết quả không đẹp bằng tự đặt đúng).
- Cảnh có thể kể bằng **trạng thái trước / sau** (hình A `until: 0`, hình B `beat: 1` cùng chỗ), **so sánh trái / phải**, **chuỗi nguyên nhân → kết quả bằng mũi tên**, **danh sách 2–3 thẻ hiện lần lượt** theo beat, **mốc thời gian** (chữ năm + mũi tên).
- `bg` (chỉ **B2 / B3**, tuỳ chọn): id một hình làm **nền cảnh phủ kín khung** (tường + sàn, phòng ngủ, văn phòng, đường phố đêm…), vẽ khổ `viewBox='0 0 1080 1920'`. Phần dưới cùng (y > 1650) là chỗ phụ đề: vẽ sàn/mặt bàn đơn giản ở đó. Sân khấu 1000×1400 nằm trong khoảng x 105–907, y 200–1356 của nền này. **Dải trên cùng (y < 360) để trơn** (chỉ màu tường / trời), không vẽ cửa sổ, tranh, đèn, kệ ở đó vì tiêu đề nằm đè lên; đồ trang trí đặt ở giữa hoặc hai bên thấp hơn. B2 nên có `bg` ở phần lớn cảnh; B3 dùng `bg` ít thôi (nền tối sẵn rồi). **B1 và B9 không có `bg`.**

### Hình vẽ (`drawings`): tự vẽ bằng SVG

Không tìm ảnh trên mạng. Mỗi hình là **một chuỗi SVG bạn tự vẽ**, viết thẳng vào JSON (thuộc tính dùng nháy đơn `'`).

- Khai báo **7–14 hình** (`d1`, `d2`…; hai hình đầu cho cảnh `hook`, thêm hình cho `opener`). Mỗi hình khai báo phải được dùng ít nhất một lần; một hình có thể dùng lại ở nhiều cảnh (nhân vật chính nên xuất hiện lại nhiều lần với tư thế khác nhau: vẽ **2–4 tư thế** của cùng một người que: buồn, ngạc nhiên, chỉ tay, vui…).
- Hình người / đồ vật: `<svg viewBox='0 0 600 600'>` (hoặc khổ khác hợp với vật, vd. `0 0 600 400`), **nền trong suốt**: không vẽ `<rect>` phủ nền, không mặt đất, không khung. Máy tự cắt sát mép hình, nên vẽ **một khối liền**, chủ thể chiếm gần hết khung.
- **Người que đúng kiểu:**
  - B1: đầu tròn rỗng (fill trắng `#ffffff`, viền `#191916` dày 6–8), thân/tay/chân là **một nét** `#191916` dày 6–8 `stroke-linecap='round'`, mặt: mắt chấm hoặc nét, lông mày + miệng thể hiện cảm xúc rõ, có thể thêm vài nét tóc. Đồ vật tô màu phẳng nhạt kiểu bút sáp, viền đen mảnh, nhấn đỏ `#EC4338` một chi tiết.
  - B2: như B1 nhưng nét `#2b2622` mảnh hơn (4–6), có thể mặc áo màu đất nung / xanh xám đơn giản; đồ vật và cảnh tô màu phẳng tông dịu, có chút bóng đổ nhẹ màu đậm hơn.
  - B3: **người là khối đặc trắng** (đầu tròn đặc `#f2f2f2`, thân là hình viên thuốc / đường dày 26–40 bo tròn), không mặt hoặc mặt cực giản (2 chấm đen); đồ vật là khối trắng / xám có nét chi tiết màu nền tối `#111316`; đỏ `#e0383e` chỉ cho 1 chi tiết đáng sợ / cấm / cảnh báo.
- Tư thế phải **diễn đúng câu đọc**: ôm đầu, chỉ tay, nhún vai, cầm điện thoại, ngồi ghế, chạy… Tay nối với thân, vật nằm trong tay, chân chạm đất. Tính toạ độ cẩn thận.
- Hạn chế chữ trong hình (nếu cần: số hoặc 1–2 từ, `font-family='Arial'`, `font-weight='bold'`). Chữ tiếng Việt thì dùng item `text` thay vì viết trong SVG.
- Mỗi hình tối đa ~10.000 ký tự. Được dùng `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `g`, `text`, `defs`, `clipPath`, `transform`. **Không** dùng `script`, `image`, `use`, `foreignObject`, link hay ảnh ngoài.

### Riêng cho B9 (vẽ bảng trắng)

Dùng chung định dạng ở trên, chỉ khác các điểm sau:

- **Người xem nhìn bút vẽ**, nên thứ tự là câu chuyện: trong mỗi beat, xếp `items` đúng thứ tự muốn vẽ, vật được nhắc trước vẽ trước. Mỗi beat phải có thứ mới để vẽ, đúng với câu đang đọc.
- **Đừng quá nhiều nét:** mỗi beat tối đa 1 hình lớn (hoặc 2 hình nhỏ) + 1–2 chữ ngắn; cảnh `hook` vẽ cả `actor`, `pop` và `label` trong một câu nên hai hình đó phải thật gọn. Câu ngắn thì vẽ ít. Máy báo lỗi nếu quá dày.
- **Hình vẽ tối giản:** nét đơn `stroke='#161616'` dày 7–8, `fill='#ffffff'` cho đầu / vật cần che nét phía sau, đỏ `#B82924` cho **một** chi tiết nhấn, xám `#878A90` cho phần phụ. Không dùng màu khác (máy đổi thành trắng), không mảng đen lớn, không tay chân dày. Mỗi hình khoảng 6–20 phần tử SVG, dưới 3.000 ký tự. Vẽ đường cong mềm, hơi lệch như vẽ tay.
- **Một cảnh là một tấm bảng tích dần:** 2–3 beat cùng xây một sơ đồ (nguyên nhân → mũi tên → kết quả; trước | sau; bước 1, 2, 3). Bố cục dọc, đọc từ trên xuống, chừa chỗ trống cho thứ sẽ vẽ ở beat sau. Giữ hình cũ lại, hạn chế `until` (hình bị chọn rồi xoá).
- **Bắt buộc có ít nhất 1 (tối đa 3) `drag` trong cả video:** thêm vào item hình hoặc chữ `"drag": {"beat": 1, "x": 240, "y": 700}`: tới beat đó, con trỏ chọn hình rồi kéo tâm hình tới (x, y) mới. Kéo phải **có nghĩa** với câu đọc: dời nhân vật từ "trước" sang "sau", xếp thẻ vào đúng cột, đưa vật lại gần người. `beat` phải lớn hơn beat lúc hình hiện ra; chỗ mới phải trống; đừng vẽ mũi tên dính vào hình sắp bị kéo.
- `enter`, `move`, `bg`, `backdrop` không dùng. Nên thêm `"mark"` trong `opener`: cụm 1–3 chữ đắt nhất của câu hook, máy viết màu đỏ (vd. `"mark": "mất tên"`).

## Ví dụ (rút gọn)

```json
{
  "style": "B1",
  "style_reason": "Hiện tượng mạng xã hội, cần giải thích gọn một ý",
  "term": "Gen Z stare",
  "slug": "gen-z-stare",
  "caption": "Hỏi một câu, nhận lại vài giây im lặng nhìn chằm chằm? 😐 Kiểu nhìn này có tên hẳn hoi đó.",
  "drawings": {
    "d1": "<svg viewBox='0 0 600 600'><circle cx='300' cy='170' r='120' fill='#ffffff' stroke='#191916' stroke-width='8'/><circle cx='255' cy='160' r='26' fill='#ffffff' stroke='#191916' stroke-width='6'/><circle cx='345' cy='160' r='26' fill='#ffffff' stroke='#191916' stroke-width='6'/><circle cx='262' cy='162' r='9' fill='#191916'/><circle cx='352' cy='162' r='9' fill='#191916'/><ellipse cx='300' cy='240' rx='30' ry='38' fill='#191916'/><path d='M300 290 L300 450 M300 330 L190 250 M300 330 L410 250 M300 450 L230 580 M300 450 L370 580' fill='none' stroke='#191916' stroke-width='8' stroke-linecap='round'/><path d='M420 120 q14 20 0 34' fill='none' stroke='#EC4338' stroke-width='6' stroke-linecap='round'/></svg>",
    "d2": "<svg viewBox='0 0 600 600'>… cái chuông quầy lễ tân to, đang rung …</svg>",
    "d3": "<svg viewBox='0 0 600 600'>… người que đứng sau quầy, mặt đơ, mắt nhìn thẳng …</svg>",
    "d4": "<svg viewBox='0 0 600 600'>… người que cầm cái áo, tay giơ hỏi …</svg>",
    "d5": "<svg viewBox='0 0 600 400'>… điện thoại có ô video và trái tim đỏ …</svg>",
    "d6": "<svg viewBox='0 0 600 600'>… người que lớn tuổi chống hông, cau mày …</svg>"
  },
  "hooks": [
    {"text": "Bạn hỏi giá, họ trả bạn sự im lặng.", "pattern": "noi-thang", "visual": "Nhân viên đơ mặt nhìn thẳng vào ống kính"},
    {"text": "Vì sao người trẻ nhìn bạn như đứng hình?", "pattern": "cau-hoi", "visual": "Mặt người que phóng to, mắt không chớp"}
  ],
  "hook_pick": 1,
  "hook_why": "Ai đi mua đồ cũng từng gặp, dẫn thẳng vào cảnh ở quầy",
  "scenes": [
    {"opener": {"actor": "d3", "backdrop": "do"}, "beats": [{"say": "Bạn hỏi giá, họ trả bạn sự im lặng."}]},
    {"hook": {"actor": "d1", "pop": "d2", "side": "right", "label": "Sao nhìn dữ vậy?"},
     "beats": [{"say": "Mỗi ngày một thuật ngữ trending, từ hôm nay: Gen Z stare"}]},
    {"title": "CÒN SIZE M KHÔNG?",
     "beats": [{"say": "Bạn hỏi còn size M không, em nhân viên không dạ, không gật."},
               {"say": "Chỉ nhìn bạn đúng năm giây.", "cap": "Chỉ nhìn bạn đúng 5 giây."}],
     "items": [{"draw": "d4", "x": 250, "y": 700, "w": 400, "enter": "from-left", "move": "nod", "why": "Khách hỏi, gật đầu chờ trả lời"},
               {"draw": "d3", "x": 740, "y": 720, "w": 400, "enter": "pop", "move": "bob", "why": "Nhân viên đứng thở, mặt không đổi"},
               {"text": "5 giây…", "x": 740, "y": 1120, "size": 80, "color": "accent", "beat": 1}]},
    {"title": "NGHĨA LÀ?",
     "beats": [{"say": "Ánh nhìn đơ ra thay cho lời chào, chính là Gen Z stare."}],
     "items": [{"draw": "d3", "x": 500, "y": 650, "w": 480, "enter": "pop", "move": "bob"},
               {"text": "nhìn đơ = thay lời chào", "x": 500, "y": 1080, "size": 70},
               {"underline": [260, 1170, 480], "beat": 0}]},
    {"title": "TỪ TIKTOK MÀ RA",
     "beats": [{"say": "Cụm này nổi lên trên TikTok từ mùa hè năm hai không hai tư.", "cap": "Cụm này nổi lên trên TikTok từ mùa hè năm 2024."}],
     "items": [{"draw": "d5", "x": 500, "y": 640, "w": 520, "enter": "pop", "move": "float", "role": "prop"},
               {"text": "hè 2024", "x": 500, "y": 1040, "size": 96, "color": "accent"}]},
    {"title": "NHƯNG KHOAN…", "title_color": "accent",
     "beats": [{"say": "Người lớn bảo tụi trẻ thiếu kỹ năng giao tiếp."},
               {"say": "Nhưng khoan, thời nào thanh thiếu niên chẳng có lúc nhìn đơ như vậy."}],
     "items": [{"draw": "d6", "x": 280, "y": 700, "w": 400, "enter": "pop", "move": "shake"},
               {"draw": "d3", "x": 740, "y": 720, "w": 380, "beat": 1, "enter": "from-right", "move": "bob"},
               {"arrow": [450, 520, 600, 520], "beat": 1}]},
    {"outro": true, "beats": [{"say": "Còn bạn, từng bị stare, hay chính bạn là người stare? Kể nghe với!"}]}
  ]
}
```

(Ví dụ rút gọn; bài thật cần đủ 10 câu `hooks`, 7–10 cảnh, 170–230 chữ, một cú "Nhưng khoan…", và mọi hình vẽ đầy đủ như `d1`.)

Ghi file JSON vào đúng đường dẫn được nêu trong lệnh (UTF-8, JSON hợp lệ), rồi dừng.
