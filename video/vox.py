# Dựng video thuật ngữ kiểu "Vox" (mặc định từ 2026-12-01): giấy nhám, hình cắt dán có băng keo,
# mẩu báo / mục từ điển với dải highlight vàng quét qua, timeline, con số chạy, khoanh đỏ, mũi tên vẽ tay.
# Thẻ chữ phía trên, giọng VieNeu "Hải Đăng", phụ đề hộp đen chữ đang đọc tô vàng. Định dạng storyboard: scripts/daily-video-prompt.md.
# Phần vẽ nằm ở video/vox.js (chèn nguyên vào compositions/vox.html); file này kiểm tra storyboard, tải + chọn ảnh,
# tạo giọng, tính thời gian từng cảnh và ráp project HyperFrames.
#   <venv>/Scripts/python -X utf8 video/vox.py logs/video/2026-12-01-x.json C:/Users/datda/Videos/topkhoahoc/2026-12-01-x [--pick] [--no-voice] [--lenient]
# Hình: từ 2026-12-02 mỗi mục trong "photos" là một hình vẽ SVG viết thẳng trong storyboard (không tìm ảnh nữa).
# Mục ghi từ khoá tiếng Anh thì vẫn tìm ảnh thật như cũ (chạy tay).
# --pick: Claude xem ảnh ứng viên rồi chọn (chỉ cho mục từ khoá). Lỗi storyboard → exit 2 (daily-video.ps1 cho Claude viết lại).
import json, math, pathlib, re, shutil, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import make as M  # noqa: E402
import photo as P  # noqa: E402
import stick as ST  # noqa: E402

M.VOICE = "Hải Đăng"
r, esc, fail = M.r, M.esc, M.fail
W, H = 1080, 1920
# Hook cố định từ 2026-12-13 (theo yêu cầu anh David): "Mỗi ngày một thuật ngữ trending, từ hôm nay: <thuật ngữ>".
HOOK_KICKER = "Mỗi ngày một thuật ngữ trending"
HOOK_SAY = HOOK_KICKER + ", từ hôm nay:"
HOOK_MAX = 5.0  # giây; tên thuật ngữ dài thì câu hook dài theo
TYPES = ["hook", "photo", "clip", "word", "quote", "stat", "timeline", "versus", "chat", "search", "list"]
SVG_MAX = 9000  # ký tự mỗi hình vẽ
SVG_BAD = re.compile(r"<\s*(script|image|foreignObject|iframe|use)\b|\bon[a-z]+\s*=|(?:href|src)\s*=\s*[\"'](?!#)|url\(\s*[\"']?(?!#)", re.I)
PHOTO_PX = 1400  # ảnh tải về cắt vuông 1400×1400, khung nào cũng cắt tiếp được (object-fit: cover)


def check_len(where, val, n):
    if val is not None and len(str(val)) > n:
        fail(f"{where}: '{val}' dài quá {n} ký tự")


def check_mark(where, text, mark):
    if mark is None:
        return
    check_len(where, mark, 40)
    if str(mark).lower() not in str(text or "").lower():
        fail(f"{where}: 'mark' ('{mark}') phải là một đoạn nằm nguyên văn trong chữ của cảnh")


def photos_of(sc):
    """Các id ảnh một cảnh dùng."""
    out = [sc.get("photo"), sc.get("pop")] + [(sc.get(k) or {}).get("photo") for k in ("left", "right")] + \
          [it.get("photo") for it in sc.get("items") or [] if isinstance(it, dict)]
    return [p for p in out if p]


def check_scene(where, sc, photos):
    if not isinstance(sc, dict):
        fail(f"{where}: 'scene' phải là object")
    t = sc.get("type")
    if t not in TYPES:
        fail(f"{where}: loại cảnh '{t}' không có. Dùng: {', '.join(TYPES)}")
    for pid in photos_of(sc):
        if pid not in photos:
            fail(f"{where}: ảnh '{pid}' không có trong 'photos'")
    if t == "hook":
        if not sc.get("photo") or not sc.get("pop") or sc["photo"] == sc["pop"]:
            fail(f"{where}: hook cần 'photo' (nhân vật) và 'pop' (vật bay vào), là hai hình khác nhau")
        if sc.get("side") not in (None, "left", "right"):
            fail(f"{where}: 'side' chỉ là 'left' hoặc 'right'")
        if not sc.get("label"):
            fail(f"{where}: hook cần 'label'")
        check_len(where, sc["label"], 22)
    elif t == "photo":
        if not sc.get("photo"):
            fail(f"{where}: cảnh photo cần 'photo'")
        check_len(where, sc.get("label"), 22)
    elif t == "clip":
        if not sc.get("text"):
            fail(f"{where}: clip cần 'text'")
        check_len(where, sc["text"], 110 if sc.get("photo") else 150)
        check_len(where, sc.get("head"), 40); check_len(where, sc.get("source"), 24)
        check_mark(where, sc["text"], sc.get("mark"))
    elif t == "word":
        if not sc.get("word") or not sc.get("def"):
            fail(f"{where}: word cần 'word' và 'def'")
        check_len(where, sc["word"], 20); check_len(where, sc.get("pron"), 28); check_len(where, sc.get("kind"), 24)
        check_len(where, sc["def"], 110); check_mark(where, sc["def"], sc.get("mark"))
    elif t == "quote":
        if not sc.get("text"):
            fail(f"{where}: quote cần 'text'")
        check_len(where, sc["text"], 90 if sc.get("photo") else 110); check_len(where, sc.get("by"), 30)
        check_mark(where, sc["text"], sc.get("mark"))
    elif t == "stat":
        if not sc.get("value"):
            fail(f"{where}: stat cần 'value'")
        check_len(where, sc["value"], 9); check_len(where, sc.get("label"), 44)
        check_mark(where, sc.get("label"), sc.get("mark"))
    elif t == "timeline":
        items = sc.get("items") or []
        if not 2 <= len(items) <= 4:
            fail(f"{where}: timeline cần 2–4 mốc")
        for it in items:
            if not isinstance(it, dict) or not it.get("year") or not it.get("label"):
                fail(f"{where}: mỗi mốc timeline cần 'year' và 'label'")
            check_len(where, it["year"], 9); check_len(where, it["label"], 24 if it.get("photo") else 34)
            check_mark(where, it["label"], it.get("mark"))
    elif t == "versus":
        for side in ("left", "right"):
            o = sc.get(side) or {}
            if not o.get("label"):
                fail(f"{where}: versus cần 'label' cho cả left và right")
            check_len(where, o["label"], 16); check_len(where, o.get("big"), 12)
        if sc.get("win") not in (None, "left", "right"):
            fail(f"{where}: 'win' chỉ là 'left' hoặc 'right'")
    elif t == "chat":
        msgs = sc.get("msgs") or []
        if not 2 <= len(msgs) <= 4:
            fail(f"{where}: chat cần 2–4 tin nhắn")
        for m in msgs:
            check_len(where, m.get("text") if isinstance(m, dict) else m, 50)
        check_len(where, sc.get("name"), 20)
    elif t == "search":
        if not sc.get("query"):
            fail(f"{where}: search cần 'query'")
        check_len(where, sc["query"], 28)
        res = sc.get("results") or []
        if not 1 <= len(res) <= 3:
            fail(f"{where}: search cần 1–3 dòng 'results'")
        for x in res:
            check_len(where, x, 50)
        if sc.get("mark"):
            check_mark(where, res[0], sc["mark"])
    elif t == "list":
        items = sc.get("items") or []
        if not 2 <= len(items) <= 4:
            fail(f"{where}: list cần 2–4 mục")
        for it in items:
            text = it.get("text") if isinstance(it, dict) else it
            if not text:
                fail(f"{where}: mỗi mục list cần 'text'")
            check_len(where, text, 22 if isinstance(it, dict) and it.get("photo") else 30)
            if isinstance(it, dict):
                check_mark(where, text, it.get("mark"))


def is_svg(q):
    return isinstance(q, str) and q.lstrip().lower().startswith("<svg")


def check_svg(pid, q):
    q = q.strip()
    if len(q) > SVG_MAX:
        fail(f"hình {pid}: SVG dài quá {SVG_MAX} ký tự, vẽ gọn lại")
    if not q.endswith("</svg>"):
        fail(f"hình {pid}: SVG phải kết thúc bằng </svg>")
    if not re.search(r"viewBox\s*=", q[:300]):
        fail(f"hình {pid}: thẻ <svg> cần viewBox, vd viewBox='0 0 600 600'")
    m = SVG_BAD.search(q)
    if m:
        fail(f"hình {pid}: SVG không được có '{m.group(0)}' (không script, ảnh ngoài, link ngoài; gradient/filter thì dùng url(#id))")
    if len(re.findall(r"<\s*[a-zA-Z]", q)) < 6:
        fail(f"hình {pid}: SVG sơ sài quá, vẽ thêm chi tiết cho nhận ra chủ thể")


BG_RECT = re.compile(r"(<svg[^>]*>\s*)<rect\b(?=[^>]*\bwidth\s*=\s*['\"](?:[5-9]\d\d|1\d{3}|100%)['\"])(?=[^>]*\bheight\s*=\s*['\"](?:[5-9]\d\d|1\d{3}|100%)['\"])[^>]*?(?:/>|>\s*</rect>)", re.I)


def hook_color(sb, sc):
    """Nền hook đỏ hay vàng: chọn màu ít có trong hai hình hơn để hình nổi lên."""
    both = " ".join(str(sb["photos"][p]) for p in photos_of(sc)).lower()
    return "red" if both.count("#d9321e") < both.count("#ffd23f") else "yellow"


def write_svgs(sb, out):
    hook = sb["scenes"][0]["beats"][0]["scene"]
    for pid in photos_of(hook) if hook["type"] == "hook" else []:
        if is_svg(sb["photos"][pid]):  # hình hook là hình cắt rời: bỏ nền phủ kín nếu lỡ vẽ
            sb["photos"][pid] = BG_RECT.sub(r"\1", sb["photos"][pid].strip(), count=1)
    folder = out / "assets" / "photos"
    folder.mkdir(parents=True, exist_ok=True)
    for pid, q in sb["photos"].items():
        if is_svg(q):
            q = q.strip()
            if "xmlns=" not in q[:300]:  # <img> chỉ hiện SVG có xmlns
                q = q.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"', 1)
            (folder / f"{pid}.svg").write_text(q, encoding="utf-8")
            (folder / f"{pid}.jpg").unlink(missing_ok=True)


def load(path):
    sb = json.loads(pathlib.Path(path).read_text(encoding="utf-8"))
    for key in ("term", "slug", "caption", "photos", "scenes"):
        if not sb.get(key):
            fail(f"thiếu '{key}'")
    photos, scenes = sb["photos"], sb["scenes"]
    if not isinstance(photos, dict) or not 3 <= len(photos) <= 10:
        fail("'photos' phải là object 3–10 hình, dạng {\"p1\": \"<svg viewBox='0 0 600 600'>…</svg>\"}")
    for pid, q in photos.items():
        if is_svg(q):
            check_svg(pid, q)
            continue
        if not (isinstance(q, str) and q.strip()) and not (isinstance(q, list) and q and all(isinstance(x, str) and x.strip() for x in q)):
            fail(f"ảnh {pid}: từ khoá phải là chuỗi hoặc danh sách chuỗi tiếng Anh")
    if not 5 <= len(scenes) <= 9:
        fail("cần 5–9 cảnh")
    if not scenes[-1].get("outro"):
        fail("cảnh cuối phải có \"outro\": true")
    opening = scenes[0].get("beats") or []
    if len(opening) < 2:
        fail("cảnh 1 cần ít nhất 2 beat: câu hook rồi tới tình huống")
    hook = opening[0]
    said = " ".join(str(hook.get("say", "")).split())
    if not said.lower().startswith(HOOK_SAY.lower()) or not said[len(HOOK_SAY):].strip():
        hook["say"] = f"{HOOK_SAY} {sb['term']}"
        hook.pop("cap", None)
        print(f"  (câu mở đầu sai mẫu, đã thay bằng: {hook['say']})", flush=True)
    hc = hook.get("card") or {}
    if not hc.get("title") or hc.get("keep"):
        fail("beat đầu tiên phải có thẻ chữ với 'title' (không dùng keep), để người tắt tiếng vẫn đọc được hook")
    hc.pop("kicker", None)  # dòng này máy tự ghi, xem cuối hàm
    if "--lenient" not in sys.argv:
        flat = lambda x: " ".join(str(x).lower().split())  # noqa: E731
        if len(sb["term"]) <= 26 and flat(sb["term"]) not in flat(hc["title"]):
            fail(f"thẻ chữ của hook phải ghi tên thuật ngữ, vd. \"Từ hôm nay:\\n{sb['term'].upper()}\"")
        if (hook.get("scene") or {}).get("type") != "hook":
            fail("cảnh của beat đầu tiên phải là 'hook' (photo + pop + label)")
    types, used = [], []
    for i, sc in enumerate(scenes, 1):
        beats = sc.get("beats") or []
        if not 1 <= len(beats) <= 4:
            fail(f"cảnh {i}: cần 1–4 beat")
        if sc.get("outro"):
            if i != len(scenes) or len(beats) != 1:
                fail("cảnh outro là cảnh cuối và chỉ có 1 beat")
            if beats[0].get("card") or beats[0].get("scene"):
                fail("beat outro không có 'card' hay 'scene' (máy tự dựng cảnh cuối)")
        elif not beats[0].get("scene"):
            fail(f"cảnh {i}: beat đầu phải có 'scene'")
        has_card = False
        for j, b in enumerate(beats, 1):
            where = f"cảnh {i} beat {j}"
            if not str(b.get("say", "")).strip():
                fail(f"{where}: thiếu 'say'")
            if len(b["say"]) > 240:
                fail(f"{where}: câu quá dài (>240 ký tự)")
            if b.get("scene"):
                check_scene(where, b["scene"], photos)
                if b["scene"]["type"] != "hook":
                    types.append(b["scene"]["type"])
                elif (i, j) != (1, 1):
                    fail(f"{where}: cảnh 'hook' chỉ dùng cho beat đầu tiên của video")
                used += photos_of(b["scene"])
            c = b.get("card")
            if not c:
                continue
            if c.get("keep"):
                if not has_card or not c.get("sub") or len(c) > 2:
                    fail(f"{where}: card 'keep' chỉ có 'sub', và phải đứng sau một card khác trong cùng cảnh")
                check_len(where, c["sub"], 40)
                continue
            has_card = True
            if not c.get("title"):
                fail(f"{where}: card thiếu 'title'")
            rows = c["title"].split("\n")
            if len(rows) > 3:
                fail(f"{where}: tiêu đề tối đa 3 dòng")
            for line in rows:
                if len(line) > 14:
                    fail(f"{where}: dòng tiêu đề '{line}' dài quá 14 ký tự, xuống dòng bằng \\n hoặc rút gọn")
            if c.get("big") and (len(rows) > 1 or len(c["title"]) > 12):
                fail(f"{where}: card 'big' chỉ 1 dòng, tối đa 12 ký tự")
            check_len(where, c.get("kicker"), 30); check_len(where, c.get("sub"), 44)
    missing = set(photos) - set(used)
    if missing:
        fail(f"ảnh khai báo mà không dùng: {', '.join(sorted(missing))}")
    if len(used) < 4:
        fail(f"video Vox cần hình ở ít nhất 4 chỗ (mới có {len(used)}): thêm 'photo' vào clip, stat, quote, versus, timeline, list…")
    if len(set(types)) < 5:
        fail(f"cần ít nhất 5 loại cảnh khác nhau (mới có: {', '.join(sorted(set(types)))})")
    plain = sum(1 for t in types if t == "photo")
    if len(types) >= 6 and plain > len(types) * 0.45:
        fail(f"quá nhiều cảnh 'photo' ({plain}/{len(types)}): dùng thêm clip, word, stat, timeline, list…")
    hc["kicker"] = HOOK_KICKER
    return sb


# ---------- ảnh ----------

def scene_text(sb, pid):
    lines = []
    for sc in sb["scenes"]:
        on = False
        for b in sc["beats"]:
            if b.get("scene"):
                on = pid in photos_of(b["scene"])
                if on:
                    v = b["scene"]
                    lines.append(f"- cảnh `{v['type']}`" + (f" (chữ trên hình: {v.get('label') or v.get('text') or ''})" if v.get("label") or v.get("text") else ""))
            if on:
                lines.append(f"  - đọc: \"{b.get('cap') or b['say']}\"")
    return "\n".join(lines)


def claude_pick(sb, out, pending):
    exe = shutil.which("claude")
    cand = out / ".cand"
    if not exe:
        print("  (không thấy lệnh claude, lấy ảnh ứng viên đầu tiên)", flush=True)
        return {pid: 1 for pid in pending}
    first = photos_of(sb["scenes"][0]["beats"][0]["scene"])
    parts = [f"# Chọn ảnh cho video \"{sb['term']}\"\n",
             "Video dọc giải thích thuật ngữ kiểu Vox: ảnh thật in đen trắng, cắt dán lên nền giấy như tạp chí. "
             "Mỗi file `.cand/<id>.jpg` là một dải ảnh ứng viên xếp ngang, đánh số 1, 2, 3… từ trái sang phải, đã cắt khung vuông.\n",
             "Đọc (Read) từng file ảnh dưới đây, chọn ảnh **hợp ý câu đọc nhất**. Ưu tiên: đúng chủ thể/hành động/cảm xúc của câu, "
             "chủ thể rõ ở giữa khung (vẫn đẹp khi in đen trắng), không có chữ to, logo, watermark, không phản cảm, không phải tranh vẽ. "
             "Ảnh chỉ hợp mơ hồ hoặc lạc đề thì ghi 0.\n"]
    for pid, n in pending.items():
        parts.append(f"\n## {pid}: `.cand/{pid}.jpg` ({n} ảnh)\n{scene_text(sb, pid)}\n")
        if pid in first:
            parts.append("Đây là ảnh mở đầu (hook 3 giây): ưu tiên ảnh nhìn là thấy ngay người hoặc khoảnh khắc đúng câu hook.\n")
    parts.append("\nGhi kết quả vào `.cand/picks.json` (UTF-8), dạng `{\"p1\": 2, \"p2\": 0, ...}` (số thứ tự ảnh, 0 = không ảnh nào hợp), "
                 "kèm khoá `\"why\"` là object ghi lý do ngắn cho mỗi ảnh chọn 0. Rồi dừng.\n")
    (cand / "PICK.md").write_text("".join(parts), encoding="utf-8")
    picks = cand / "picks.json"
    picks.unlink(missing_ok=True)
    print("  Claude đang xem ảnh ứng viên…", flush=True)
    subprocess.run([exe, "-p", "Doc file .cand/PICK.md va lam dung huong dan.", "--permission-mode", "acceptEdits",
                    "--allowedTools", "Read", "Write"], cwd=str(out), timeout=900, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if not picks.exists():
        print("  (Claude không ghi picks.json, lấy ảnh ứng viên đầu tiên)", flush=True)
        return {pid: 1 for pid in pending}
    return json.loads(picks.read_text(encoding="utf-8"))


def download(c, dst):
    if "commons" in c:
        ii = c["commons"]
        w = min(ii["width"], 2000)
        d = P.api(titles=c["title"], prop="imageinfo", iiprop="url", iiurlwidth=w)
        url = next(iter(d["query"]["pages"].values()))["imageinfo"][0].get("thumburl") or ii["url"]
    else:
        url = c["full"]
    raw = dst.with_suffix(".src")
    P.get(url, raw)
    P.cover(raw, dst, PHOTO_PX, PHOTO_PX)
    raw.unlink()


def fetch_photos(sb, out, pick=False):
    folder = out / "assets" / "photos"
    folder.mkdir(parents=True, exist_ok=True)
    cred_file = folder / "CREDITS.json"
    credits = json.loads(cred_file.read_text(encoding="utf-8")) if cred_file.exists() else []
    known = {c["id"]: c for c in credits}
    taken = {c["title"] for c in credits}
    save = lambda: cred_file.write_text(json.dumps(list(known.values()), ensure_ascii=False, indent=1), encoding="utf-8")  # noqa: E731
    todo = {}
    for pid, q in sb["photos"].items():
        if is_svg(q):
            continue
        dst = folder / f"{pid}.jpg"
        if dst.exists() and pid in known and known[pid].get("query") != q:
            dst.unlink()
            taken.discard(known.pop(pid)["title"])
        if dst.exists():
            continue
        cs = P.candidates([q] if isinstance(q, str) else list(q), taken | {c["title"] for v in todo.values() for c in v}, 5 if pick else 1)
        if not cs:
            fail(f"không tìm được ảnh cho {pid} ({q}), đổi từ khoá tiếng Anh đơn giản hơn")
        todo[pid] = cs
    if not todo:
        return
    choice = {pid: 1 for pid in todo}
    if pick:
        cand = out / ".cand"
        cand.mkdir(exist_ok=True)
        for pid, cs in todo.items():
            thumbs = []
            for k, c in enumerate(cs, 1):
                t, src = cand / f"{pid}-{k}.jpg", cand / f"{pid}-{k}.src"
                try:
                    P.get(c["thumb"], src)
                    P.cover(src, t, 400, 400, 4)
                    thumbs.append(t)
                finally:
                    src.unlink(missing_ok=True)
            pad = "".join(f"[{i}]pad=412:400:6:0:white[t{i}];" for i in range(len(thumbs)))
            subprocess.run(["ffmpeg", "-y", "-v", "error", *sum((["-i", str(t)] for t in thumbs), []), "-filter_complex",
                            pad + "".join(f"[t{i}]" for i in range(len(thumbs))) + f"hstack=inputs={len(thumbs)}" if len(thumbs) > 1
                            else "[0]copy", str(cand / f"{pid}.jpg")], check=True)
        picks = claude_pick(sb, out, {pid: len(cs) for pid, cs in todo.items()})
        bad = [pid for pid in todo if not isinstance(picks.get(pid), int) or not 0 <= picks[pid] <= len(todo[pid])]
        zero = [pid for pid in todo if picks.get(pid) == 0]
        if zero and "--lenient" in sys.argv:
            print("  (không ảnh nào thật hợp cho " + ", ".join(zero) + ", tạm lấy ảnh ứng viên đầu)", flush=True)
            picks.update({pid: 1 for pid in zero})
            zero = []
        if zero:
            why = picks.get("why") or {}
            fail("ảnh không hợp cho " + ", ".join(f"{pid} ({sb['photos'][pid]}: {why.get(pid, 'lạc đề')})" for pid in zero)
                 + ". Đổi từ khoá cụ thể hơn, đúng cảnh trong câu đọc")
        choice.update({pid: picks[pid] for pid in todo if pid not in bad})
    for pid, cs in todo.items():
        c = cs[choice[pid] - 1]
        download(c, folder / f"{pid}.jpg")
        taken.add(c["title"])
        known[pid] = {"id": pid, "query": sb["photos"][pid], "title": c["title"], "license": c["license"], "source": c["source"]}
        print(f"  ảnh {pid}: {c['title']} ({c['license']})" + (f" [chọn {choice[pid]}/{len(cs)}]" if pick else ""), flush=True)
        save()
    save()


# ---------- ráp HyperFrames ----------

GRAIN = ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'>"
         "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/>"
         "<feColorMatrix values='0 0 0 0 0.12 0 0 0 0 0.09 0 0 0 0 0.05 0 0 0 0.9 -0.3'/></filter>"
         "<rect width='400' height='400' filter='url(%23n)'/></svg>\")")
FIBER = ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1920'>"
         "<filter id='f'><feTurbulence type='fractalNoise' baseFrequency='0.004 0.02' numOctaves='4' seed='3'/>"
         "<feColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.36 0 0 0 0 0.2 0 0 0 0.5 -0.12'/></filter>"
         "<rect width='1080' height='1920' filter='url(%23f)'/></svg>\")")

FONTS = M.FONTS + """
    @font-face { font-family: "PF"; font-weight: 400 900; src: url("assets/fonts/PlayfairDisplay-Var.ttf"); }
    @font-face { font-family: "PF"; font-style: italic; font-weight: 400 900; src: url("assets/fonts/PlayfairDisplay-Italic-Var.ttf"); }
    @font-face { font-family: "Mono"; font-weight: 700; src: url("assets/fonts/IBMPlexMono-Bold.ttf"); }"""

CSS = f"""
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #ece3cf; }}
    #fiber {{ position: absolute; inset: 0; background-image: {FIBER}; opacity: .55; }}
    #vig {{ position: absolute; inset: 0; background: radial-gradient(ellipse 75% 60% at 50% 45%, transparent 55%, rgba(70,45,15,.30) 100%); z-index: 20; pointer-events: none; }}
    #grain {{ position: absolute; inset: -20px; background-image: {GRAIN}; opacity: .30; z-index: 21; mix-blend-mode: multiply; pointer-events: none; }}
    #stage {{ position: absolute; left: 0; top: 560px; width: 1080px; height: 860px; }}
    #txt {{ position: absolute; inset: 0; z-index: 10; }}
    .sc, .sci {{ position: absolute; inset: 0; }}
    .sc {{ opacity: 0; }}
    .sci {{ transform-origin: 50% 45%; }}
    .mk {{ background-image: linear-gradient(180deg, transparent 10%, #ffd23f 10%, #ffd23f 94%, transparent 94%); background-repeat: no-repeat; background-size: 0% 100%; padding: 0 .06em; margin: 0 -.06em; }}
    .hd {{ position: absolute; left: 86px; top: 140px; width: 910px; opacity: 0; color: #16130f; }}
    .hd .k {{ font-family: Mono; font-weight: 700; font-size: 34px; letter-spacing: .14em; color: #b0220f; }}
    .hd .k i {{ display: inline-block; width: 22px; height: 22px; background: #d9321e; margin-right: 16px; vertical-align: 1px; }}
    .hd .t {{ margin-top: 10px; font-family: PF; font-weight: 800; line-height: 1.08; letter-spacing: -0.01em; }}
    .hd .t.big {{ font-weight: 900; }}
    .hd .t .mk {{ background-image: linear-gradient(180deg, transparent 50%, #ffd23f 50%, #ffd23f 90%, transparent 90%); }}
    .hd .tl {{ overflow: hidden; padding: .24em 0 .08em; margin-top: -.24em; }} .hd .tl.hi {{ margin-top: -.06em; }}
    .hd .tli {{ display: block; white-space: nowrap; }}
    .hd .s {{ margin-top: 14px; font-family: BVP; font-weight: 500; font-size: 42px; line-height: 1.25; color: #4a443b; }}
    .hd .s2 {{ margin-top: 8px; font-family: BVP; font-weight: 800; font-size: 42px; line-height: 1.25; color: #b0220f; opacity: 0; }}
    .ph {{ position: absolute; background: #fbf9f3; box-shadow: 0 18px 34px rgba(40,25,5,.32), 0 2px 5px rgba(0,0,0,.18); }}
    .ph .fr {{ position: absolute; inset: 16px; overflow: hidden; background: #2a2722; }}
    .ph.plain {{ background: none; }}
    .ph.plain .fr {{ inset: 0; }}
    .ph.dim {{ box-shadow: none; }}
    .ph.dim .fr {{ opacity: .28; }}
    .im {{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) contrast(1.22) brightness(1.04); }}
    .im.svg {{ object-fit: cover; filter: none; background: #f6f1e3; }}
    .ht {{ position: absolute; inset: 0; mix-blend-mode: multiply; background-color: rgba(236,214,170,.28);
      background-image: radial-gradient(rgba(0,0,0,.30) 1.1px, transparent 1.7px); background-size: 6px 6px; }}
    .tape {{ position: absolute; width: 150px; height: 46px; background: rgba(240,230,196,.82); box-shadow: 0 1px 3px rgba(0,0,0,.15); z-index: 2; }}
    .stk {{ position: absolute; z-index: 4; background: #ffd23f; color: #16130f; font-family: BVP; font-weight: 800; font-size: 46px; padding: 12px 28px 14px; box-shadow: 6px 8px 0 rgba(30,20,5,.22); white-space: nowrap; }}
    .stk.red {{ background: #d9321e; color: #fff; }}
    .stamp {{ position: absolute; z-index: 6; font-family: Mono; font-weight: 700; font-size: 50px; line-height: 1.15; border: 7px solid; border-radius: 10px; padding: 10px 26px; white-space: pre; text-align: center; mix-blend-mode: multiply; }}
    .clip {{ position: absolute; left: 75px; top: 20px; width: 930px; filter: drop-shadow(0 16px 22px rgba(40,25,5,.32)); }}
    .cin {{ background: #f6f1e3; padding: 48px 54px 54px; }}
    .src {{ font-family: Mono; font-weight: 700; font-size: 28px; letter-spacing: .16em; color: #8a7f6c; }}
    .src b {{ display: inline-block; width: 44px; height: 7px; background: #d9321e; margin-right: 16px; vertical-align: 7px; }}
    .cimg {{ position: relative; height: 250px; overflow: hidden; margin-top: 22px; }}
    .chd {{ margin-top: 16px; font-family: PF; font-weight: 800; font-size: 54px; line-height: 1.12; color: #16130f; }}
    .cb {{ margin-top: 18px; padding-top: 18px; border-top: 3px solid #16130f; font-family: PF; font-weight: 500; font-size: 44px; line-height: 1.5; color: #27221b; }}
    .dict {{ position: absolute; left: 70px; top: 90px; width: 940px; background: #fffdf6; padding: 50px 56px 56px; border-left: 16px solid #d9321e; box-shadow: 0 18px 34px rgba(40,25,5,.3); }}
    .dw {{ font-family: PF; font-weight: 900; line-height: 1.05; color: #16130f; }}
    .dp {{ margin-top: 14px; }}
    .pr {{ font-family: Mono; font-weight: 700; font-size: 34px; color: #6b6253; margin-right: 22px; }}
    .kd {{ font-family: PF; font-style: italic; font-weight: 600; font-size: 38px; color: #d9321e; }}
    .dr {{ height: 3px; background: #16130f; margin: 26px 0 24px; }}
    .dd {{ font-family: BVP; font-weight: 500; font-size: 46px; line-height: 1.42; color: #27221b; }}
    .dd b {{ color: #d9321e; font-weight: 900; }}
    .quote {{ position: absolute; left: 80px; width: 920px; }}
    .qm {{ font-family: PF; font-weight: 900; font-size: 320px; line-height: .8; height: 170px; color: #d9321e; }}
    .qt {{ font-family: PF; font-style: italic; font-weight: 600; font-size: 62px; line-height: 1.3; color: #16130f; }}
    .qb {{ margin-top: 30px; font-family: Mono; font-weight: 700; font-size: 34px; color: #6b6253; }}
    .num {{ position: absolute; left: 0; right: 0; top: 150px; text-align: center; isolation: isolate; }}
    .nv {{ position: relative; z-index: 1; font-family: PF; font-weight: 900; line-height: 1; color: #16130f; }}
    .nb {{ position: absolute; left: 18%; right: 18%; bottom: 6%; height: 30%; background: #ffd23f; transform-origin: 0 50%; z-index: 0; }}
    .nlab {{ position: absolute; left: 90px; right: 90px; top: 540px; text-align: center; font-family: BVP; font-weight: 800; font-size: 50px; line-height: 1.3; color: #16130f; }}
    .tln {{ position: absolute; left: 170px; width: 8px; background: #16130f; transform-origin: 50% 0; }}
    .tlr {{ position: absolute; left: 130px; padding-left: 96px; }}
    .tld {{ position: absolute; left: 20px; top: 22px; width: 48px; height: 48px; border-radius: 50%; background: #d9321e; border: 7px solid #ece3cf; }}
    .tly {{ font-family: PF; font-weight: 900; font-size: 84px; line-height: 1; color: #16130f; }}
    .tll {{ margin-top: 8px; font-family: BVP; font-weight: 700; font-size: 42px; line-height: 1.25; color: #27221b; }}
    .vcard {{ position: absolute; width: 440px; height: 600px; background: #fbf9f3; box-shadow: 0 18px 34px rgba(40,25,5,.32); }}
    .vcard .ph {{ box-shadow: none; }}
    .vtxt {{ position: absolute; left: 0; top: 0; width: 440px; height: 500px; display: flex; align-items: center; justify-content: center; text-align: center; padding: 30px; background: #16130f; color: #ffd23f; font-family: PF; font-weight: 900; font-size: 76px; line-height: 1.1; }}
    .vlab {{ position: absolute; left: 0; right: 0; top: 512px; text-align: center; font-family: BVP; font-weight: 800; font-size: 46px; color: #16130f; }}
    .vs {{ position: absolute; left: 470px; top: 290px; width: 140px; height: 140px; border-radius: 50%; background: #d9321e; color: #fff; border: 7px solid #ece3cf; display: flex; align-items: center; justify-content: center; font-family: Mono; font-weight: 700; font-size: 54px; z-index: 5; }}
    .phone {{ position: absolute; left: 230px; top: 10px; width: 620px; height: 830px; background: #fff; border: 16px solid #16130f; border-radius: 60px; overflow: hidden; box-shadow: 0 20px 36px rgba(40,25,5,.32); }}
    .pn {{ height: 104px; display: flex; align-items: center; padding: 0 30px; border-bottom: 3px solid #e6e0d4; font-family: BVP; font-weight: 800; font-size: 40px; color: #16130f; }}
    .pn i {{ width: 58px; height: 58px; border-radius: 50%; background: #ffd23f; margin-right: 18px; border: 4px solid #16130f; }}
    .pm {{ padding: 26px; display: flex; flex-direction: column; gap: 18px; }}
    .bub {{ max-width: 450px; align-self: flex-start; background: #ece7dc; border-radius: 30px; padding: 16px 26px 18px; font-family: BVP; font-weight: 500; font-size: 38px; line-height: 1.3; color: #16130f; }}
    .bub.me {{ align-self: flex-end; background: #ffd23f; }}
    .sbar {{ position: absolute; left: 70px; top: 50px; width: 940px; height: 130px; background: #fff; border-radius: 65px; border: 5px solid #16130f; display: flex; align-items: center; gap: 22px; padding: 0 40px; box-shadow: 8px 10px 0 rgba(30,20,5,.18); }}
    .sq {{ font-family: BVP; font-weight: 700; font-size: 50px; color: #16130f; white-space: nowrap; }}
    .caret {{ width: 5px; height: 62px; background: #16130f; margin-left: -18px; }}
    .sres {{ position: absolute; left: 70px; width: 940px; background: #fffdf6; padding: 30px 36px 34px; box-shadow: 0 12px 24px rgba(40,25,5,.22); }}
    .sl {{ width: 300px; height: 16px; background: #d8d0bf; border-radius: 8px; margin-bottom: 18px; }}
    .st {{ font-family: BVP; font-weight: 700; font-size: 42px; line-height: 1.3; color: #16130f; }}
    .note {{ position: absolute; left: 90px; width: 900px; background: #fffdf6; box-shadow: 0 12px 24px rgba(40,25,5,.24); display: flex; align-items: center; gap: 30px; padding-left: 36px; }}
    .nn {{ flex: 0 0 84px; height: 84px; border-radius: 50%; background: #d9321e; color: #fff; font-family: Mono; font-weight: 700; font-size: 46px; display: flex; align-items: center; justify-content: center; }}
    .nt {{ font-family: BVP; font-weight: 800; font-size: 48px; line-height: 1.2; color: #16130f; }}
    .hkbg {{ position: absolute; left: -60px; top: -620px; width: 1200px; height: 2040px; overflow: hidden; }}
    .hkbg.yellow {{ background: #ffd23f; }} .hkbg.red {{ background: #d9321e; }}
    .ray {{ position: absolute; left: -900px; top: -440px; width: 3000px; height: 3000px; border-radius: 50%; }}
    .yellow .ray {{ background: repeating-conic-gradient(#f5b800 0deg 9deg, transparent 9deg 18deg); }}
    .red .ray {{ background: repeating-conic-gradient(#b81f0f 0deg 9deg, transparent 9deg 18deg); }}
    .hkdot {{ position: absolute; inset: 0; background-image: radial-gradient(rgba(22,19,15,.20) 3px, transparent 4px); background-size: 20px 20px; }}
    .cut {{ position: absolute; }}
    .cut img {{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain;
      filter: drop-shadow(9px 0 0 #fff) drop-shadow(-9px 0 0 #fff) drop-shadow(0 9px 0 #fff) drop-shadow(0 -9px 0 #fff) drop-shadow(14px 18px 0 rgba(22,19,15,.45)); }}
    .hklab {{ position: absolute; z-index: 6; background: #16130f; color: #fff; font-family: BVP; font-weight: 800; font-size: 62px; padding: 14px 34px 20px; white-space: nowrap; border: 6px solid #fff; box-shadow: 10px 12px 0 rgba(22,19,15,.35); }}
    .hd.hk {{ left: 60px; top: 110px; width: 960px; text-align: center; }}
    .hd.hk .k {{ letter-spacing: .06em; font-size: 38px; color: #fff; background: #16130f; display: inline-block; padding: 8px 24px 10px; }}
    .hd.hk .k i {{ display: none; }}
    .hk .pre {{ margin-top: 10px; font-family: BVP; font-weight: 800; font-size: 54px; line-height: 1.25; color: #16130f; }}
    .hk .tm {{ font-family: Anton; font-weight: 400; line-height: 1.26; padding-top: .06em; color: #16130f; white-space: nowrap; transform-origin: 50% 60%; }}
    .hk.red .pre, .hk.red .tm {{ color: #fff; }} .hk.red .tm {{ text-shadow: 7px 8px 0 #16130f; }} .hk.yellow .tm {{ text-shadow: 6px 7px 0 #fff; }}
    .osite {{ position: absolute; left: 0; right: 0; top: 430px; text-align: center; font-family: Mono; font-weight: 700; font-size: 66px; color: #16130f; z-index: 5; }}
"""


def vox_html(spec):
    lib = (HERE / "vox.js").read_text(encoding="utf-8")
    data = json.dumps(spec, ensure_ascii=False).replace("</", "<\\/")
    return f'''<template>
  <style>
{FONTS}
{CSS}
  </style>
  <div id="root" data-composition-id="vox" data-width="{W}" data-height="{H}">
    <div id="fiber"></div>
    <div id="stage"></div>
    <div id="txt"></div>
    <div id="vig"></div>
    <div id="grain"></div>
  </div>
  <script>
{lib}
    (function () {{
      const tl = gsap.timeline({{ paused: true }});
      window.VOX.build(tl, {data});
      window.__timelines["vox"] = tl;
    }})();
  </script>
</template>
'''


def main():
    if len(sys.argv) < 3:
        print("vox.py <storyboard.json> <out_dir> [--pick] [--no-voice] [--lenient]")
        sys.exit(1)
    sb = load(sys.argv[1])
    out = pathlib.Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    M.scaffold(out, out.name)
    (out / "storyboard.json").write_text(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"), encoding="utf-8")
    write_svgs(sb, out)
    if not all(is_svg(q) for q in sb["photos"].values()):
        print("Tải ảnh…", flush=True)
        fetch_photos(sb, out, pick="--pick" in sys.argv)
    timing = out / ".vo" / "timing.json"
    beats = [(si, b) for si, sc in enumerate(sb["scenes"]) for b in sc["beats"]]
    if "--no-voice" in sys.argv and timing.exists():
        data = json.loads(timing.read_text(encoding="utf-8"))
        for (_, b), row in zip(beats, data["beats"]):
            b["_start"], b["_dur"] = row[0], row[1]
            if len(row) > 2:
                b["_segs"] = row[2]
        speech_end = data["end"]
    else:
        print(f"Tạo giọng đọc ({M.VOICE})…", flush=True)
        beats, speech_end = M.voice(sb, out, lead=0)
        timing.write_text(json.dumps({"beats": [[b["_start"], b["_dur"], b["_segs"]] for _, b in beats], "end": speech_end}, ensure_ascii=False), encoding="utf-8")
    hook_dur = beats[0][1]["_dur"]
    if hook_dur > HOOK_MAX:
        if "--lenient" not in sys.argv:
            fail(f"câu hook đọc mất {r(hook_dur)} giây, phải dưới {HOOK_MAX} giây. Rút gọn tên thuật ngữ trong câu: {beats[0][1]['say']}")
        print(f"  (câu hook đọc mất {r(hook_dur)} giây, hơi dài)", flush=True)
    total = round(speech_end + M.END_HOLD + 0.5, 2)
    visuals, cards, sfx = ST.plan(sb, total)
    for c in cards:
        if c.get("big"):  # Playfair Black rộng hơn Anton: tính lại cỡ chữ cho vừa 910px
            # chữ hoa Playfair Black rộng ~0.7 cỡ chữ (SLOPAGANDA từng bị cụt khi tính 0.62 cho mọi chữ)
            em = sum(0.78 if ch.isupper() or ch.isdigit() else 0.58 if ch.isalpha() else 0.36 for ch in c["title"])
            c["size"] = min(200, int(900 / max(1, em)))
        else:
            c["size"] = int(c["size"] * 0.96)
        if c.get("kicker") == "Mỗi ngày một thuật ngữ":
            c.pop("sub", None)  # cảnh cuối đã có dòng topkhoahoc.online to
    first = visuals[0]["scene"]
    if first.get("type") == "hook":
        # thời điểm đọc tới tên thuật ngữ (10 chữ đầu là câu cố định): tên nảy lên đúng lúc đó
        n = len(beats[0][1]["say"].split())
        cards[0]["hit"] = round(hook_dur * 10 / max(11, n), 2)
        cards[0]["color"] = first["color"] = hook_color(sb, first)
        names = [x for x in cards[0]["title"].split("\n") if not x.strip().lower().startswith("từ hôm nay")]
        first["rows"] = min(3, max(1, len(names)))
        sfx += [("whoosh.mp3", 0.2, 0.3), ("impact-bass-1.mp3", 0.5, 0.45), ("pop.mp3", 1.0, 0.35)]
    used = []
    for v in visuals:
        for pid in photos_of(v["scene"]):
            if pid not in used:
                used.append(pid)
    files = {pid: f"assets/photos/{pid}." + ("svg" if is_svg(q) else "jpg") for pid, q in sb["photos"].items()}
    spec = {"total": total, "visuals": visuals, "cards": cards, "photos": used, "files": files, "seed": len(sb["slug"])}
    comp = out / "compositions"
    comp.mkdir(exist_ok=True)
    for old in comp.glob("*.html"):
        if old.name not in ("vox.html", "captions.html"):
            old.unlink()
    (comp / "vox.html").write_text(vox_html(spec), encoding="utf-8")
    cap = M.captions_html(beats, "tabloid").replace("top: 1150px", "top: 1450px").replace("box-shadow: 10px 10px 0 #e10600", "box-shadow: 0 10px 24px rgba(0,0,0,.25)")
    (comp / "captions.html").write_text(cap, encoding="utf-8")
    audio = ['      <audio id="vo" class="clip" src="assets/vo.mp3" data-start="0" data-track-index="3" data-volume="1"></audio>']
    bgm = ST.music_bed(sb, out, total)
    if bgm:
        audio.append(f'      <audio id="bgm" class="clip" src="{bgm}" data-start="0" data-track-index="90" data-volume="1"></audio>')
    for j, (name, at, vol) in enumerate(sfx):
        audio.append(f'      <audio id="sfx-{j}" class="clip" src="assets/sfx/{name}" data-start="{r(max(0, at))}" data-track-index="{4 + j}" data-volume="{vol}"></audio>')
    (out / "index.html").write_text(f'''<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: #ece3cf; }}
      #root {{ width: 100%; height: 100%; position: relative; background: #ece3cf; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{r(total)}" data-width="{W}" data-height="{H}">
      <div id="vox" data-composition-id="vox" data-composition-src="compositions/vox.html" data-start="0" data-duration="{r(total)}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:1"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{r(total)}" data-track-index="2" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index: 30"></div>
{chr(10).join(audio)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''', encoding="utf-8")
    print(f"OK: {out} ({r(total)} s, {len(visuals)} cảnh)")


if __name__ == "__main__":
    main()
