# Viết storyboard video cho thuật ngữ (kiểu Vox)

Bạn viết kịch bản cho một video dọc 55–80 giây giải thích một thuật ngữ, đăng Facebook Reels / TikTok / YouTube Shorts.
Giọng đọc là giọng nam (VieNeu-TTS "Hải Đăng"). Video dựng **kiểu Vox** (từ 2026-12-01): nền giấy nhám, hình minh hoạ vẽ bằng SVG cắt dán có băng keo, mẩu báo và mục từ điển có dải highlight vàng quét qua chữ quan trọng, timeline, con số chạy, khoanh đỏ, mũi tên vẽ tay. Phía trên có thẻ chữ, phía dưới có phụ đề. Máy đọc từng câu `say`, lấy các hình SVG bạn vẽ trong `photos`, rồi dựng cảnh theo từng câu, nên bạn chỉ cần viết **một file JSON** đúng định dạng dưới đây, không làm gì khác.

(Kiểu người que cũ: `scripts/daily-video-prompt-stick.md` + `video/stick.py`, chỉ chạy tay.)

## Nguồn

- Đọc file thuật ngữ `content/terms/<slug>.md` được nêu trong lệnh.
- **Mọi sự thật (năm, tên người, con số, nguồn gốc, tên nguồn) phải có trong file đó.** Không bịa thêm số liệu, tên, sự kiện, trích dẫn. Chuyện minh hoạ (tin nhắn, tình huống đời thường) thì được tự nghĩ, miễn hợp lý và không gắn với người thật.
- Cảnh `clip` (mẩu báo) và `quote` (trích dẫn): `source` / `by` chỉ ghi nguồn có trong file (vd. "Know Your Meme", "Wikipedia") hoặc nhãn chung ("Ghi chép", "Dân mạng"). Chữ trong mẩu báo là **tóm tắt** nội dung file, không giả làm câu trích nguyên văn của một tờ báo.

## Văn phong

- Tiếng Việt, **trẻ trung, tếu, gần gũi**: "nha", "đó", "luôn", "kìa", "á", câu ngắn, có nhịp. Như kể cho bạn nghe chứ không đọc bài giảng. Kiểu Vox là **giải thích có lớp lang**: hook gọi tên → tình huống → nghĩa → nguồn gốc → vì sao → "Nhưng khoan…" → điều nên nhớ.
- Mở bằng câu hook cố định có tên thuật ngữ (xem phần "Câu hook mở đầu"), rồi một tình huống người xem nhận ra ngay. Giải nghĩa ở cảnh 2.
- Kết bằng một câu nhẹ nhàng, có ý nghĩa, không giáo điều.
- Tổng cộng khoảng **170–230 chữ** trong các `say` (video 55–80 giây; dưới 160 chữ là quá ngắn). Mỗi `say` là **một câu** (tối đa ~25 chữ).
- Trong `say`, viết số bằng chữ để máy đọc đúng ("năm một chín bảy tám", "hơn hai mươi lăm nghìn"); khi đó thêm `cap` là câu hiển thị phụ đề có số ("Năm 1978, …"). Từ tiếng Anh giữ nguyên (máy đọc được). Từ tiếng Pháp, Nhật, Hàn… thì viết phiên âm tiếng Việt trong `say` ("đề gia vu") và giữ chữ gốc trong `cap` ("déjà vu").
- **Có lên có xuống**: kể qua "bạn" (người xem) hoặc một người đời thường; có một cú đảo chiều ở khoảng 2/3 video (thẻ `kicker` "Nhưng khoan…"). Không cần nhân vật người que hay `hero`.
- **Không có nhạc nền**: không ghi trường `"music"`.

## Câu hook mở đầu

**Beat đầu tiên của mọi video là câu cố định này** (từ 2026-12-13), chỉ thay tên thuật ngữ, không thêm bớt chữ nào khác:

> Mỗi ngày một thuật ngữ trending, từ hôm nay: [tên thuật ngữ]

Câu thì giống nhau mỗi ngày, nên **hình là thứ giữ người xem lại**: nhìn vào phải bật ra câu hỏi "ủa, cái này liên quan gì tới chữ kia?".

- **`say`:** đúng câu trên. Tên tiếng Pháp, Nhật, Hàn… thì viết phiên âm trong `say` và ghi tên gốc trong `cap` (cũng đủ cả câu).
- **`card`:** chỉ có `title`, dạng `"Từ hôm nay:\nTÊN THUẬT NGỮ"` (tên dài thì chia 2 dòng; vẫn không vừa thì bỏ dòng "Từ hôm nay:"). Không ghi `kicker`: máy tự ghi dòng "Mỗi ngày một thuật ngữ trending". Không dùng `big`.
- **`scene`:** bắt buộc là `{"type": "hook", "photo": "p1", "pop": "p2", "side": "right", "label": "..."}`. Đây là hai hình quan trọng nhất video, vẽ kỹ nhất.

Máy dựng cảnh `hook` như sau: nền đỏ hoặc vàng rực phủ kín màn hình, có tia xoay (máy tự chọn màu ít có trong hình hơn). **Nhân vật `photo`** cắt dán viền trắng, to gần hết màn hình, có mặt ngay từ khung hình đầu. Ở giây 0,5 **vật lạ `pop`** bay vào từ phía `side` (`right` hoặc `left`), đập trúng nhân vật, nổ tia, cả khung hình rung. Rồi `label` dập xuống. Vẽ theo đúng vai đó:

- **`photo`:** một nhân vật (hoặc khuôn mặt cận cảnh, con vật, đồ vật có mặt mũi) **biểu cảm phóng đại hết cỡ**: mắt trợn lồi, há hốc mồm, nghiến răng, mồ hôi bắn, tóc dựng. Vẽ mặt và tay to, thân nhỏ hoặc chỉ từ ngực trở lên. Hướng mặt / mắt về phía `side`. Không vẽ người đứng toàn thân bé xíu, không mặt đơ.
- **`pop`:** đúng **một vật lạ, to, nhận ra trong nửa giây**, chính là thứ khiến người xem hỏi "sao lại là cái này?". Vd. chiếc lốp xe, đồng hồ báo thức đang la, chiếc găng đấm bốc.
- Cả hai là **hình cắt rời, nền trong suốt**: KHÔNG vẽ `<rect>` nền, không cảnh phòng, cửa sổ, mặt đất, chăn gối phủ ngang khung. Chủ thể chiếm **khoảng 90% khung** 600×600, gọn một khối liền, không có mảnh rời rạc xung quanh.
- Nét đen dày 12–16 cho đường bao, mảng lớn, tương phản mạnh (đen đặc, trắng ngà, một màu nhấn). Nhìn ở cỡ ngón tay cái vẫn phải hiểu. Tránh xám nhạt trên diện rộng.
- Màu nhấn của hai hình dùng **một màu chính** (chủ yếu đỏ hoặc chủ yếu vàng) để nền lấy màu còn lại.

Cách chọn hình gợi tò mò (chọn một, đổi cách mỗi ngày; xem hình mở đầu của 7 file mới nhất trong `logs/video/` để khỏi trùng):

1. **Nghĩa đen đặt sai chỗ:** vẽ nghĩa đen của chữ trong một tình huống vô lý. Vd. "Lốp": chàng trai ôm bó hoa mặt mếu, chiếc lốp xe bay vào đập trúng.
2. **Khoảnh khắc dở dang:** ngay trước hoặc ngay sau khi chuyện xảy ra, người xem muốn biết tiếp. Vd. "Thức khuya trả thù": người mắt thâm quầng nghiến răng, đồng hồ báo thức lao vào mặt.
3. **Chi tiết lạc lõng:** người đời thường gặp đúng một thứ sai sai. Vd. "Slopaganda": người há hốc mồm, bàn tay sáu ngón chìa ra.
4. **Phản ứng trước, lý do sau:** khuôn mặt sốc tột độ trước một vật tưởng như vô hại.

- Hình phải dính thật tới nghĩa hoặc nguồn gốc trong file thuật ngữ, và phần sau của video phải giải thích được nó. Không giật gân cho có, không gợi điều video không trả lời.
- `label` chọc thêm tò mò, **không giải nghĩa**: "Sao lại là cái lốp?", "Đếm ngón tay thử?". Nghĩa để dành cho cảnh 2.
- Vật bay vào sẽ che khoảng 1/4 phía dưới bên `side` của nhân vật, và `label` che mép dưới: đặt mặt nhân vật lệch về phía đối diện, ở nửa trên.
- Chủ thể to, rõ, một ý duy nhất, người tắt tiếng nhìn một giây là thấy điểm lạ.

Sau hook, dựng như bình thường:

- Cảnh 1 có ít nhất 2 beat: câu hook, rồi tới tình huống đời thường người xem nhận ra ngay (xưng "bạn"), nối với hình vừa thấy. Câu tình huống đổi cách mở mỗi ngày, không dùng cụm "dính rồi".
- Cảnh 2 trả lời ngay: thuật ngữ nghĩa là gì, và vì sao hình mở đầu lại như vậy. Không câu kéo.
- Không bịa: không số liệu ngoài file, không "tôi đã thử", không hứa hẹn kết quả. Không câu kiểu bán hàng ("ưu đãi", "đặt ngay", "inbox").
- Có thể kết video bằng một lời mời bình luận nhẹ ở beat cuối, ví dụ "Bạn từng gặp chưa, kể nghe với!". Không hứa sẽ làm video trả lời.

## Định dạng

```json
{
  "style": "vox",
  "term": "Tên thuật ngữ như trong file",
  "slug": "slug-file",
  "caption": "Mô tả bài Facebook: 1–3 câu, có 1 emoji, gợi tò mò. Không chèn link, không hashtag (máy tự thêm).",
  "photos": { "p1": "<svg viewBox='0 0 600 600'>…</svg>", "p2": "<svg …>…</svg>" },
  "scenes": [ { "beats": [ { "say": "...", "card": { "...": "..." }, "scene": { "type": "...", "...": "..." } } ] }, { "outro": true, "beats": [ { "say": "..." } ] } ]
}
```

- **5–8 cảnh**, mỗi cảnh 1–4 beat. Cảnh cuối là `{"outro": true}` với **đúng 1 beat** chỉ có `say` (và `cap` nếu cần). Máy tự dựng cảnh cuối: ba hình đầu tiên xếp thành hàng, dòng topkhoahoc.online, con dấu "Mỗi ngày một thuật ngữ", thẻ tên thuật ngữ.
- Mỗi `beat` có `say` (bắt buộc), `cap` (tuỳ chọn), `card` (tuỳ chọn), `scene` (tuỳ chọn).
- **Beat đầu của mỗi cảnh phải có `scene`.** Beat sau có `scene` thì đổi sang cảnh mới; không có thì giữ cảnh cũ. Nên đổi cảnh ở **hầu hết các beat** (khoảng 3–5 giây một lần).
- **Đa dạng:** cả video dùng ít nhất **5 loại `type`** khác nhau; `photo` không quá 45% số cảnh.

### Hình vẽ (`photos`): tự vẽ bằng SVG

Không tìm ảnh trên mạng. Mỗi hình là **một chuỗi SVG bạn tự vẽ**, viết thẳng vào JSON (thuộc tính dùng nháy đơn `'` để khỏi phải escape).

- Khai báo **5–8 hình** (hai hình đầu cho hook) (`p1`, `p2`…). Mỗi hình khai báo phải được dùng ít nhất một lần; cả video có hình ở **ít nhất 4 chỗ** (`photo`, hoặc trường `photo` trong `clip`, `word`, `quote`, `stat`, `versus`, `timeline`, `list`). Một hình có thể dùng lại.
- Mỗi hình vẽ **một chủ thể cụ thể, nhận ra ngay**, đúng thứ câu đọc đang nói: bàn tay cầm điện thoại, cái loa, chồng báo, khuôn mặt nhăn nhó, màn hình đầy bình luận giống nhau, đồng hồ, ví tiền rỗng… Không vẽ khái niệm trừu tượng.
- **Phong cách tranh in tạp chí** (hợp với nền giấy): nét mực đen `#16130f` dày (`stroke-width` 6–12, `stroke-linecap='round'`, `stroke-linejoin='round'`), mảng phẳng; màu chỉ dùng **giấy `#f6f1e3`, xám `#cfc6b4` / `#8a7f6c`, đen `#16130f`, đỏ `#d9321e`, vàng `#ffd23f`**, đỏ và vàng chỉ để nhấn một chi tiết. Có thể thêm đổ bóng xám lệch 8–12px, vài nét gạch chéo/chấm để có chất in. Không gradient màu mè, không giống clipart.
- Người: vẽ đơn giản kiểu tranh minh hoạ (đầu tròn/oval, tóc là một mảng, mắt chấm, lông mày và miệng thể hiện cảm xúc rõ), hoặc chỉ vẽ phần cần thấy (bàn tay, khuôn mặt cận cảnh).
- Thẻ mở: `<svg viewBox='0 0 600 600'>`. Phần tử đầu tiên là nền phủ kín (**trừ hai hình của cảnh `hook`: nền trong suốt**): `<rect width='600' height='600' fill='#f6f1e3'/>` (có thể thêm hoạ tiết nhẹ). Hình dùng trong `clip` bị cắt thành dải ngang, nên vẽ khổ ngang `viewBox='0 0 1200 380'`.
- Hình bị cắt theo khung (vuông, đứng hoặc ngang) và zoom chậm 14%: **đặt chủ thể ở giữa**, chừa lề ~12% bốn phía.
- Hạn chế chữ trong hình (font hệ thống, không đẹp). Nếu cần thì chỉ số hoặc 1–2 từ ngắn, `font-family='Arial'`, `font-weight='bold'`.
- Mỗi hình tối đa ~9.000 ký tự, ít nhất 6 phần tử. Được dùng `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `g`, `text`, `defs`, `pattern`, `clipPath`, `transform`. **Không** dùng `script`, `image`, `use`, `foreignObject`, link hay ảnh ngoài; `url(...)` chỉ trỏ tới `#id` trong cùng hình.
- Vẽ cẩn thận, tính toạ độ cho khớp (tay nối với thân, điện thoại nằm trong bàn tay…). Hình đẹp, rõ quan trọng hơn hình nhiều chi tiết.

### Thẻ chữ (`card`)

Thẻ hiện ở nửa trên màn hình (chữ có chân kiểu tạp chí, dòng cuối có dải highlight vàng) cho tới thẻ sau, hết cảnh thì tắt. Phụ đề đã có ở dưới, nên chữ trên thẻ **ngắn**, chỉ ý chính.

| Trường | Ý nghĩa |
|---|---|
| `kicker` | Dòng nhỏ chữ máy chữ màu đỏ phía trên (≤ 30 ký tự): "Nghĩa là gì?", "Nguồn gốc", "Vì sao vậy?", "Nhưng khoan…", "Lưu ý" |
| `title` | Chữ to, **mỗi dòng ≤ 14 ký tự**, xuống dòng bằng `\n`, tối đa 3 dòng. Dòng cuối được tô highlight vàng (khi có từ 2 dòng) |
| `sub` | Dòng phụ dưới tiêu đề (≤ 44 ký tự) |
| `big` | `true`: tên thuật ngữ chữ đậm cỡ lớn + highlight. **Chỉ dùng cho thẻ giải nghĩa thuật ngữ** (cảnh 2), 1 dòng, ≤ 12 ký tự (tên dài thì bỏ `big`, viết `title` 2 dòng) |
| `keep` | `{"sub": "...", "keep": true}`: không thay thẻ, chỉ thêm một dòng đỏ dưới thẻ đang hiện (≤ 40 ký tự; phải có thẻ khác trước nó trong cùng cảnh) |

Thẻ giải nghĩa: `{"kicker": "Nghĩa là gì?", "title": "TÊN IN HOA", "big": true}`, beat sau dùng `keep` để thêm nghĩa ngắn.

### Cảnh (`scene`)

Sân khấu nằm giữa thẻ chữ và phụ đề. `mark` ở nhiều loại cảnh là **một đoạn chép nguyên văn** từ chữ của cảnh đó (≤ 40 ký tự): máy quét dải highlight vàng qua đoạn đó, nên chọn đúng chữ quan trọng nhất mà câu đọc đang nhấn.

| `type` | Trường | Dùng khi |
|---|---|---|
| `hook` | `photo`, `pop`, `label` (≤ 22) bắt buộc; `side`: `"right"` / `"left"` | **Chỉ và luôn** cho beat đầu tiên của video |
| `photo` | `photo` (bắt buộc), `label` (nhãn dán vàng ≤ 22 ký tự, có mũi tên đỏ chỉ vào ảnh), `circle: true` (khoanh đỏ vào giữa ảnh) | Một khoảnh khắc, một con người, một nơi chốn |
| `clip` | `text` (bắt buộc, ≤ 150 ký tự; ≤ 110 nếu có ảnh), `head` (tít ≤ 40), `source` (≤ 24), `mark`, `photo` | Mẩu báo xé: tóm tắt một sự kiện, nguồn gốc, một nhận định |
| `word` | `word` (≤ 20), `pron` (phiên âm ≤ 28), `kind` (≤ 24: "danh từ", "cụm từ lóng"), `def` (≤ 110), `mark`, `photo` | Mục từ điển: tên + định nghĩa (cảnh 2) |
| `quote` | `text` (≤ 110; ≤ 90 nếu có ảnh), `by` (≤ 30), `mark`, `photo` | Một câu nói / quan điểm tiêu biểu (ghi rõ là ý của ai theo file, không bịa trích dẫn) |
| `stat` | `value` (≤ 9 ký tự: "38", "25.000+", "70%", "1978"), `label` (≤ 44), `mark`, `photo` (làm nền mờ) | Một con số có trong file thuật ngữ (số chạy tăng dần) |
| `timeline` | `items`: 2–4 mốc `{"year": "≤ 9", "label": "≤ 34 (≤ 24 nếu có ảnh)", "mark": "...", "photo": "pX"}` | Nguồn gốc, các mốc lan truyền. Mốc hiện lần lượt theo câu đọc |
| `versus` | `left` / `right`: `{"label": "≤ 16", "photo": "pX"}` hoặc `{"label": "...", "big": "chữ to ≤ 12"}` khi không có ảnh; `win`: `"left"` / `"right"` (tuỳ chọn: tick xanh bên thắng, gạch đỏ bên thua) | So sánh hai phía, đúng/sai, hai thế hệ |
| `chat` | `name` (≤ 20), `msgs`: 2–4 tin `{"text": "≤ 50", "me": true/false}` | Khung chat trên điện thoại, tin hiện lần lượt (me = bên phải, nền vàng). Hợp cho beat tình huống ngay sau hook |
| `search` | `query` (≤ 28), `results`: 1–3 dòng (≤ 50), `mark` (đoạn trong dòng đầu) | Ô tìm kiếm gõ từng chữ rồi hiện kết quả: "ai cũng đang tìm", cách hiểu sai, câu hỏi phổ biến |
| `list` | `items`: 2–4 `{"text": "≤ 30 (≤ 22 nếu có ảnh)", "mark": "...", "photo": "pX"}` | Dấu hiệu, lý do, các bước: thẻ ghi chú đánh số hiện lần lượt |

Gợi ý mạch: hook (cảnh `hook`) → tình huống (`chat`, `photo`) → giải nghĩa (`word`, thẻ `big`) → nguồn gốc (`timeline`, `clip`, `stat`) → vì sao / ví dụ (`list`, `versus`, `quote`, `photo`) → "Nhưng khoan…" đảo chiều (`search`, `clip`, `versus`) → lưu ý (`photo` có `label`, `list`) → `outro`.

## Ví dụ (rút gọn)

```json
{
  "style": "vox",
  "term": "Gen Z stare",
  "slug": "gen-z-stare",
  "caption": "Hỏi một câu, nhận lại vài giây im lặng nhìn chằm chằm? 😐 Kiểu nhìn này có tên hẳn hoi, còn từng làm cả TikTok cãi nhau nữa.",
  "photos": {
    "p1": "<svg viewBox='0 0 600 600'><ellipse cx='312' cy='322' rx='170' ry='200' fill='#cfc6b4'/><ellipse cx='300' cy='310' rx='170' ry='200' fill='#f6f1e3' stroke='#16130f' stroke-width='10'/><path d='M138 250 Q160 100 300 100 Q440 100 462 250 Q400 170 300 175 Q200 170 138 250 Z' fill='#16130f'/><circle cx='240' cy='300' r='14' fill='#16130f'/><circle cx='360' cy='300' r='14' fill='#16130f'/><line x1='210' y1='262' x2='268' y2='262' stroke='#16130f' stroke-width='10' stroke-linecap='round'/><line x1='332' y1='262' x2='390' y2='262' stroke='#16130f' stroke-width='10' stroke-linecap='round'/><line x1='255' y1='415' x2='345' y2='415' stroke='#16130f' stroke-width='10' stroke-linecap='round'/><path d='M300 320 L290 370 L312 370' fill='none' stroke='#16130f' stroke-width='7' stroke-linecap='round' stroke-linejoin='round'/></svg>",
    "p2": "<svg viewBox='0 0 600 600'>… khuôn mặt cận cảnh, mắt nhìn thẳng, miệng mím …</svg>",
    "p3": "<svg viewBox='0 0 600 600'>… bàn tay cầm điện thoại, màn hình có ô video và trái tim đỏ …</svg>",
    "p4": "<svg viewBox='0 0 600 600'>… người đàn ông trung niên cau mày, tay chống hông …</svg>",
    "p5": "<svg viewBox='0 0 600 600'>… cái chuông quầy lễ tân đang rung, không nền …</svg>"
  },
  "scenes": [
    {"beats": [
      {"say": "Mỗi ngày một thuật ngữ trending, từ hôm nay: Gen Z stare",
       "card": {"title": "Từ hôm nay:\nGEN Z STARE"},
       "scene": {"type": "hook", "photo": "p1", "pop": "p5", "side": "right", "label": "Sao nhìn dữ vậy?"}},
      {"say": "Bạn hỏi còn size M không, em nhân viên không dạ, không gật, chỉ nhìn bạn năm giây.",
       "cap": "Bạn hỏi còn size M không, em nhân viên không dạ, không gật, chỉ nhìn bạn 5 giây.",
       "scene": {"type": "chat", "name": "Nhóm bạn thân", "msgs": [{"text": "Hỏi còn size M không mà em ấy nhìn tui 5 giây 😶", "me": true}, {"text": "Gen Z stare đó bà ơi 😂"}]}}
    ]},
    {"beats": [
      {"say": "Đó, ánh nhìn đơ ra thay cho lời chào, chính là Gen Z stare.",
       "card": {"kicker": "Nghĩa là gì?", "title": "GEN Z STARE", "big": true},
       "scene": {"type": "word", "word": "Gen Z stare", "pron": "/dʒɛn ziː stɛər/", "kind": "cụm từ lóng", "def": "Ánh nhìn trống rỗng, im lặng, không biểu cảm, thay cho lời chào hay câu xã giao.", "mark": "im lặng, không biểu cảm", "photo": "p2"}},
      {"say": "Nhìn thẳng, mặt không cảm xúc, chẳng nói gì, thay cho câu chào.",
       "card": {"sub": "nhìn đơ · nhìn vô hồn", "keep": true}}
    ]},
    {"beats": [
      {"say": "Cụm này xuất hiện từ mùa hè năm hai không hai tư, trên TikTok.", "cap": "Cụm này xuất hiện từ mùa hè năm 2024, trên TikTok.",
       "card": {"kicker": "Nguồn gốc", "title": "Từ TikTok\nmà ra"},
       "scene": {"type": "timeline", "items": [{"year": "7/2024", "label": "Bài đăng đầu tiên", "photo": "p3"}, {"year": "7/2025", "label": "Bùng thành tranh cãi lớn", "mark": "tranh cãi"}]}},
      {"say": "Tới tháng bảy năm hai không hai lăm, nó thành cả một cuộc cãi nhau.", "cap": "Tới tháng 7/2025, nó thành cả một cuộc cãi nhau.",
       "scene": {"type": "clip", "source": "Know Your Meme", "head": "Gen Z stare bùng nổ trên TikTok", "text": "Nhiều người kể chuyện nhân viên trẻ chỉ nhìn chằm chằm, không chào khách.", "mark": "chỉ nhìn chằm chằm"}}
    ]},
    {"beats": [
      {"say": "Người lớn hơn thì bảo: tụi trẻ thiếu kỹ năng giao tiếp.",
       "card": {"kicker": "Vì sao viral?", "title": "Cãi nhau\ngiữa hai\nthế hệ"},
       "scene": {"type": "versus", "left": {"label": "Người lớn", "photo": "p4"}, "right": {"label": "Gen Z", "photo": "p2"}}},
      {"say": "Nhưng khoan, thanh thiếu niên thời nào chẳng có lúc nhìn đơ như vậy.",
       "card": {"kicker": "Nhưng khoan…", "title": "Thời nào\ncũng có"},
       "scene": {"type": "search", "query": "gen z stare là gì", "results": ["Thời nào cũng có, giờ mới được đặt tên"], "mark": "giờ mới được đặt tên"}}
    ]},
    {"outro": true, "beats": [
      {"say": "Còn bạn, từng bị stare, hay chính bạn là người stare? Kể nghe với!"}
    ]}
  ]
}
```

(Ví dụ đã rút gọn còn 5 cảnh; bài thật cần 5–8 cảnh, 170–230 chữ, ít nhất 5 loại `type`, hình vẽ ở ít nhất 4 chỗ; ở đây p2–p5 viết tắt, bài thật phải vẽ đầy đủ như p1 và một cú "Nhưng khoan…".)

Ghi file JSON vào đúng đường dẫn được nêu trong lệnh (UTF-8, JSON hợp lệ), rồi dừng.
