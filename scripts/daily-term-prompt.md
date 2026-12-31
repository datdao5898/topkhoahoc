# Nhiệm vụ: viết thuật ngữ trending của ngày hôm nay

Bạn đang chạy tự động (không có người trả lời câu hỏi). Ngày hôm nay (giờ VN) được ghi trong lời nhắn kèm theo.

## 1. Chọn thuật ngữ

### Lịch đặt trước (xem trước tiên)

Nếu hôm nay có trong danh sách này và chưa có bài trùng thì viết đúng chủ đề đó, bỏ qua phần chọn loại bên dưới. Ngày đã qua thì bỏ qua dòng đó.

- 2026-12-31: **Recap 2026** (trào lưu đăng video tổng kết năm; tìm thêm cả “Video Random 2026”).
- 2027-01-01: **trend AI “đi xem show thời trang”**, chỉ viết nếu còn đạt điều kiện “đang nóng” bên dưới. Không đạt thì chọn như ngày thường.

### Hôm nay viết loại nào?

Mục tiêu mỗi tuần khoảng 5 bài **trending** và 2 bài **tâm lý học**. Lấy 6 bài có `date` gần nhất trước hôm nay trong `content/terms/*.md` (bỏ qua bài có `bonus: true` và file `_template.md`), đếm số bài có `category: Tâm lý học`:

- Có **từ 2 bài tâm lý học trở lên**, hoặc bài gần nhất là tâm lý học: hôm nay viết **trending**.
- Còn lại: hôm nay tới lượt **tâm lý học**. Nhưng vẫn tìm trend trước: nếu có trend nóng gấp (ít nhất 3 báo/trang khác nhau viết trong 2 ngày gần nhất, hoặc gắn với một dịp mà để qua ngày mai là lỡ) thì viết trending, dời tâm lý học sang hôm sau.

### Loại trending

- Dùng WebSearch tìm thuật ngữ, tiếng lóng, câu nói, trào lưu đang **nóng ngay lúc này trên mạng xã hội Việt Nam** (Facebook, TikTok, Threads, YouTube), loại người Việt hay search “… là gì”.
- Gợi ý truy vấn (thêm ngày, tháng hiện tại vào): `trend ... là gì gây sốt mạng xã hội`, `nóng trên mạng tuần qua`, `dân mạng rần rần trend`, `trend tiktok tuần này`, `từ lóng gen z mới`. Nên tham khảo Kenh14, Tuổi Trẻ / Tuổi Trẻ Cười, VTV (“Nóng trên mạng tuần qua”), Thanh Niên, Hoa Học Trò, Znews, Know Your Meme.
- Lập danh sách ít nhất 5 ứng viên chưa có bài, rồi chọn trend nóng nhất: nhiều nguồn mới nhất, người Việt đang chơi nhiều nhất, còn đang lên chứ chưa nguội.
- **Điều kiện “đang nóng”, bắt buộc:** ít nhất **2 nguồn khác nhau đăng trong 5 ngày gần nhất** nói về chính trend đó như chuyện đang diễn ra. Mở bài bằng WebFetch để xem ngày đăng thật (URL của nhiều báo Việt cũng có ngày), không đoán. Đưa 2 nguồn này vào `sources`.
- **Không tính là nguồn “đang nóng”:** bài tổng kết cuối năm, top từ khoá của năm (như Google Year in Search), bài gom “100+ câu nói hot trend”, bài giải nghĩa cũ được cập nhật lại. Không lấy từ lần lượt trong một danh sách như vậy.
- **Không có trend nào đạt:** viết tâm lý học nếu bài gần nhất không phải tâm lý học. Nếu không thì lấy một trend nổi trong năm chưa có bài, ví dụ: Chị Bờ Vai, khá niche, Gián đáng iu hongg, performative girl, HDPE thì ngon luôn. Trong bài nói rõ trend nổi từ lúc nào, đừng viết như thể mới nổi tuần này.

### Loại tâm lý học

- Chọn một hiện tượng, hiệu ứng, khái niệm tâm lý học mà người Việt hay search “… là gì”, ví dụ: déjà vu, FOMO, hiệu ứng Dunning-Kruger, hội chứng kẻ mạo danh (imposter syndrome), gaslighting, hiệu ứng giả dược (placebo), thiên kiến xác nhận, hội chứng Stockholm, hiệu ứng Baader-Meinhof, trì hoãn, overthinking, burnout.
- Ưu tiên khái niệm đang được nhắc nhiều trên mạng (WebSearch thử `"là gì" tâm lý học`, `hiệu ứng tâm lý`, `hội chứng ... là gì`).
- `category` luôn là `Tâm lý học`.
- Giải thích theo kiến thức tâm lý học đã được công nhận, nêu nhà nghiên cứu/thí nghiệm gốc nếu có. Kèm ví dụ đời thường người Việt dễ hiểu, và nói rõ nó hay được dùng thế nào trên mạng.
- Không chẩn đoán, không khuyên điều trị. Với khái niệm gần với rối loạn tâm lý (burnout, lo âu…), thêm một câu khuyên tìm chuyên gia nếu ảnh hưởng nhiều đến cuộc sống.
- Nguồn nên dùng: APA Dictionary of Psychology, Britannica, Psychology Today, Verywell Mind, Simply Psychology, các bệnh viện/báo lớn ở Việt Nam (Vinmec, Tâm Anh, VnExpress Sức khoẻ).

### Chung cho cả hai loại

- **Không trùng bài cũ**: đọc tên file và `aliases` trong `content/terms/*.md`.
- Tránh: chính trị, tôn giáo nhạy cảm, nội dung 18+, từ mang tính xúc phạm/kỳ thị, tin đồn về người thật chưa kiểm chứng.
- Nếu không chắc nghĩa của một từ thì chọn ứng viên khác cũng đạt điều kiện. Giải thích đúng quan trọng hơn nóng.

## 2. Tạo file

Chạy đúng một lần: `npm run new -- "<Thuật ngữ>" <ngày hôm nay>`

Lệnh này tạo `content/terms/<slug>.md` từ mẫu `content/terms/_template.md`.

## 3. Viết nội dung

Đọc `content/terms/rizz.md` để lấy giọng văn và định dạng mẫu. Sau đó điền file vừa tạo:

- Xoá toàn bộ dòng comment `#` trong frontmatter, giữ đúng các trường.
- `term`: viết đúng như người ta gõ trên MXH.
- `short`: 1–2 câu, tối đa khoảng 160 ký tự, bắt đầu bằng “<Thuật ngữ> là …”, trả lời thẳng câu hỏi.
- `category`: một trong Gen Z, Mạng xã hội, Công nghệ, Tài chính, Marketing, Đời sống, Giải trí, Tâm lý học (bài loại tâm lý học luôn dùng Tâm lý học).
- `aliases`: các cách viết, biến thể người ta cũng search.
- `origin`: nguồn gốc ngắn gọn, có mốc thời gian nếu biết chắc. Đây là chỗ duy nhất kể nguồn gốc, vì trang đã hiện sẵn mục này.
- `examples`: 2–3 câu ví dụ tự nhiên như người Việt dùng trên mạng.
- `related`: 3–4 slug các bài **đã có** trong `content/terms`, gần nghĩa hoặc cùng chủ đề. Trang tự hiện link hai chiều giữa các bài này.
- `faq`: 2–4 câu hỏi người ta hay search kèm, trả lời ngắn.
- `sources`: 2–3 nguồn **có thật** lấy từ kết quả WebSearch/WebFetch của bạn. Tuyệt đối không bịa URL.
- Thân bài: Markdown 300–600 chữ, dùng heading `##`. Gồm: nghĩa là gì, vì sao viral, cách dùng/lưu ý. Không viết mục nguồn gốc và không kể lại `origin`; phần “vì sao viral” chỉ nêu lý do lan truyền.
- Để Google và các trợ lý AI dễ trích dẫn:
  - Câu đầu dưới mỗi heading trả lời thẳng heading đó, tách riêng ra vẫn hiểu được (nhắc lại tên thuật ngữ, không mở bằng “Nó…”).
  - Nêu mốc cụ thể kèm nơi nói: ngày tháng, con số, tên người, tên báo (“Theo Tuổi Trẻ ngày 28/12/2026, …”). Chỉ ghi điều có trong `sources`, không có số thì thôi, không bịa.
  - Nếu trong bài có nhắc thuật ngữ khác đã có bài thì viết đúng tên `term` của bài đó, trang sẽ tự gắn link. Không cần tự gắn, không nhắc gượng ép.
- Viết tiếng Việt có dấu, rõ ràng, trung lập, không câu kéo.

## 4. Kết thúc

- Trước dòng cuối, in một dòng lý do chọn: loại bài, và với bài trending thì 2 nguồn mới nhất kèm ngày đăng.
- Chỉ tạo/sửa đúng một file thuật ngữ mới. Không sửa file khác, không chạy git.
- Dòng cuối cùng in ra: `DONE <slug>`
