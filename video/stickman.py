"""Video thuật ngữ kiểu người que Code Engine (B1 / B2 / B3, và B9 vẽ bảng trắng) của skill directing-stickman-videos.

Từ 2026-12-22 (theo yêu cầu anh David) đây là kiểu dựng mặc định của video thuật ngữ hằng ngày;
Claude tự chọn B1 / B2 / B3 hợp với từng thuật ngữ (ghi ở "style" trong storyboard).

  python video/stickman.py <storyboard.json> <thư mục ra> [--no-voice] [--lenient] [--peek]

Các bước: kiểm tra storyboard → giọng VieNeu "Hải Đăng" (video/make.py, ngắt theo dấu câu)
→ video/stickman.mjs (vẽ SVG thành PNG, ráp project.json, render bằng renderer của skill) → <thư mục ra>/video.mp4.
Mã thoát 2 = storyboard sai (daily-video.ps1 cho Claude viết lại), 1 = lỗi khác.
Cách viết storyboard: scripts/daily-video-prompt.md.
"""
import json, pathlib, re, subprocess, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import make as M  # noqa: E402

M.VOICE = "Hải Đăng"
HOOK_KICKER = "Mỗi ngày một thuật ngữ trending"
HOOK_SAY = HOOK_KICKER + ", từ hôm nay:"
HOOK_MAX = 5.0
# Hook 3 giây (từ 2026-12-27, theo yêu cầu anh David): cảnh "opener" đứng trước câu cố định.
# Claude viết 10 câu hook trộn nhiều kiểu ("hooks"), chọn 1 ("hook_pick"); chữ to trên khung hình đầu, đọc dưới 3 giây.
OPENER_MAX = 3.0
OPENER_WORDS = 12
PATTERNS = ("cau-hoi", "su-that-bat-ngo", "canh-bao", "truoc-sau", "to-mo", "noi-thang")
BACKDROPS = {"B1": ("vang", "do", "xanh", "toi"), "B2": ("vang", "do", "xanh", "toi"), "B3": ("toi", "do")}
FILLER = ("trong video này", "xin chào", "chào mừng", "chào các bạn", "hôm nay mình sẽ", "bạn có biết")
STYLES = ("B1", "B2", "B3", "B9")  # B9 (từ 2026-12-27): vẽ bảng trắng, dựng bằng video/whiteboard.py + whiteboard.mjs
ENTERS = ("none", "pop", "fade", "drop", "rise", "from-left", "from-right", "draw")
MOVES = ("none", "bob", "float", "sway", "shake", "nod", "pulse", "walk-left", "walk-right", "spin")
HERE = pathlib.Path(__file__).parent


def fail(msg):
    print(f"LỖI storyboard: {msg}", flush=True)
    sys.exit(2)


def check_svg(did, q):
    if not isinstance(q, str) or not q.strip().startswith("<svg") or not q.strip().endswith("</svg>"):
        fail(f"hình {did}: phải là một chuỗi <svg …>…</svg>")
    if len(q) > 12000:
        fail(f"hình {did}: dài quá ({len(q)} ký tự, tối đa 12.000)")
    if re.search(r"<(script|image|use|foreignObject)\b|href|https?:", q):
        fail(f"hình {did}: không dùng script, image, use, foreignObject hay link")
    if "viewBox" not in q:
        fail(f"hình {did}: thiếu viewBox")


def num(where, v, lo, hi):
    if not isinstance(v, (int, float)) or not lo <= v <= hi:
        fail(f"{where} phải là số từ {lo} tới {hi}")


def check_opener(sb, sc, draws):
    """10 câu hook + cảnh opener dựng từ câu được chọn."""
    # --lenient (lần thử cuối của job hằng ngày): lệch quy tắc nhỏ chỉ cảnh báo, để ngày nào cũng có video
    soft = (lambda m: print(f"  (bỏ qua: {m})", flush=True)) if "--lenient" in sys.argv else fail
    hooks = sb.get("hooks")
    if not isinstance(hooks, list) or not hooks:
        fail("thiếu danh sách 'hooks'")
    if len(hooks) != 10:
        soft("'hooks' phải là danh sách đúng 10 câu hook")
    for n, h in enumerate(hooks, 1):
        if not isinstance(h, dict) or not all(isinstance(h.get(k), str) and h[k].strip() for k in ("text", "pattern", "visual")):
            fail(f"hook {n}: cần 'text', 'pattern', 'visual'")
        if len(h["text"].split()) > OPENER_WORDS:
            soft(f"hook {n}: tối đa {OPENER_WORDS} chữ: {h['text']}")
        if h["pattern"] not in PATTERNS:
            soft(f"hook {n}: pattern là một trong {', '.join(PATTERNS)}")
        if any(f in h["text"].lower() for f in FILLER):
            soft(f"hook {n}: câu mở sáo rỗng: {h['text']}")
    if len({h["pattern"] for h in hooks}) < 5:
        soft("10 câu hook phải trộn ít nhất 5 kiểu (pattern) khác nhau")
    pick = sb.get("hook_pick")
    if not isinstance(pick, int) or isinstance(pick, bool) or not 1 <= pick <= len(hooks):
        fail("'hook_pick' là số thứ tự (1–10) của câu hook được chọn")
    o = sc["opener"]
    if not isinstance(o, dict) or o.get("actor") not in draws:
        fail("opener.actor phải là id một hình trong drawings")
    if o.get("prop") is not None and o["prop"] not in draws:
        fail("opener.prop phải là id một hình trong drawings")
    if sb["style"] == "B9":  # bảng trắng: không có nền rực; "mark" là cụm chữ trong câu hook được viết màu đỏ
        if o.get("mark") is not None and (not isinstance(o["mark"], str) or o["mark"].lower() not in hooks[pick - 1]["text"].lower()):
            soft("opener.mark phải là một cụm chữ nằm trong câu hook được chọn")
            o.pop("mark")
    elif o.get("backdrop") not in BACKDROPS[sb["style"]]:
        fail(f"opener.backdrop với {sb['style']} là một trong {', '.join(BACKDROPS[sb['style']])}")
    beats = sc.get("beats") or []
    if len(beats) != 1 or not isinstance(beats[0], dict) or not isinstance(beats[0].get("say"), str):
        fail("cảnh opener có đúng 1 beat với 'say' là câu hook được chọn")
    o["text"] = hooks[pick - 1]["text"].strip()  # chữ trên khung hình luôn là câu được chọn
    if not re.search(r"\d", o["text"]):
        beats[0]["say"] = o["text"]  # có số thì giữ 'say' viết số bằng chữ
    if M.syllables(beats[0]["say"]) > 15:
        fail(f"câu hook dài quá để đọc dưới {OPENER_MAX:g} giây: {beats[0]['say']}")
    beats[0]["pause"] = 0.4


def load(path):
    sb = json.loads(pathlib.Path(path).read_text(encoding="utf-8"))
    for key in ("style", "term", "slug", "caption", "drawings", "scenes"):
        if not sb.get(key):
            fail(f"thiếu '{key}'")
    if sb["style"] not in STYLES:
        fail("'style' phải là B1, B2, B3 hoặc B9")
    draws, scenes = sb["drawings"], sb["scenes"]
    if not isinstance(draws, dict) or not 3 <= len(draws) <= 20:
        fail("'drawings' phải là object 3–20 hình SVG")
    for did, q in draws.items():
        check_svg(did, q)
    if not 5 <= len(scenes) <= 12:
        fail("cần 5–12 cảnh")
    # cảnh 1: hook 3 giây (opener); storyboard cũ chưa có thì chỉ chạy được với --lenient
    op = 1 if "opener" in scenes[0] else 0
    if op:
        check_opener(sb, scenes[0], draws)
    elif "--lenient" not in sys.argv:
        fail("cảnh 1 phải là cảnh hook 3 giây (có object 'opener')")
    # cảnh kế tiếp: đúng 1 beat là câu cố định của kênh
    hook = scenes[op]
    if not isinstance(hook.get("hook"), dict) or len(hook.get("beats") or []) != 1:
        fail("ngay sau opener là cảnh hook: có object 'hook' và đúng 1 beat (câu cố định)")
    h = hook["hook"]
    for k in ("actor", "pop"):
        if h.get(k) not in draws:
            fail(f"hook.{k} phải là id một hình trong drawings")
    if h.get("side", "right") not in ("left", "right"):
        fail("hook.side là 'left' hoặc 'right'")
    if not isinstance(h.get("label"), str) or not 2 <= len(h["label"]) <= 26:
        fail("hook.label là câu chọc tò mò ≤ 26 ký tự")
    b0 = hook["beats"][0]
    said = " ".join(str(b0.get("say", "")).split())
    if not said.lower().startswith(HOOK_SAY.lower()) or not said[len(HOOK_SAY):].strip():
        b0["say"] = f"{HOOK_SAY} {sb['term']}"
        b0.pop("cap", None)
        print(f"  (câu mở đầu sai mẫu, đã thay bằng: {b0['say']})", flush=True)
    last = scenes[-1]
    if not last.get("outro") or len(last.get("beats") or []) != 1:
        fail("cảnh cuối có \"outro\": true và đúng 1 beat")
    if last.get("actor") is not None and last["actor"] not in draws:
        fail("outro.actor phải là id một hình trong drawings")
    words = drags = 0
    for i, sc in enumerate(scenes, 1):
        beats = sc.get("beats") or []
        if not 1 <= len(beats) <= 4:
            fail(f"cảnh {i}: cần 1–4 beat")
        for b in beats:
            if not isinstance(b.get("say"), str) or not b["say"].strip():
                fail(f"cảnh {i}: beat nào cũng cần 'say'")
            if len(b["say"].split()) > 32:
                fail(f"cảnh {i}: câu dài quá (tối đa ~30 chữ): {b['say'][:60]}…")
            words += len(b["say"].split())
        if sc.get("bg") is not None:
            if sb["style"] in ("B1", "B9"):
                fail(f"cảnh {i}: {sb['style']} là nền trắng, không dùng 'bg'")
            if sc["bg"] not in draws:
                fail(f"cảnh {i}: bg phải là id một hình trong drawings")
        if i <= op + 1 or sc.get("outro"):
            continue
        items = sc.get("items")
        if not isinstance(items, list) or not 1 <= len(items) <= 8:
            fail(f"cảnh {i}: cần 1–8 'items'")
        moving = False
        for j, it in enumerate(items, 1):
            where = f"cảnh {i} item {j}"
            kinds = [k for k in ("draw", "text", "arrow", "underline") if k in it]
            if len(kinds) != 1:
                fail(f"{where}: mỗi item có đúng một trong draw / text / arrow / underline")
            beat = it.get("beat", 0)
            if not isinstance(beat, int) or not 0 <= beat < len(beats):
                fail(f"{where}: 'beat' là số thứ tự beat (0–{len(beats) - 1}) lúc item hiện ra")
            if "until" in it and (not isinstance(it["until"], int) or not beat <= it["until"] < len(beats)):
                fail(f"{where}: 'until' là beat cuối còn hiện item (≥ beat)")
            if it.get("drag") is not None and sb["style"] == "B9":
                d = it["drag"]
                if not isinstance(d, dict) or not isinstance(d.get("beat"), int) or not beat < d["beat"] <= it.get("until", len(beats) - 1):
                    fail(f"{where}: drag là {{\"beat\", \"x\", \"y\"}}, beat phải sau lúc item hiện ra")
                num(f"{where}.drag.x", d.get("x"), 0, 1000)
                num(f"{where}.drag.y", d.get("y"), 0, 1400)
                drags += 1
            if "draw" in it:
                if it["draw"] not in draws:
                    fail(f"{where}: draw '{it['draw']}' không có trong drawings")
                num(f"{where}.x", it.get("x"), 0, 1000)
                num(f"{where}.y", it.get("y"), 0, 1400)
                num(f"{where}.w", it.get("w"), 60, 1000)
                if it.get("enter", "pop") not in ENTERS[:-1]:
                    fail(f"{where}: enter là một trong {', '.join(ENTERS[:-1])}")
                if it.get("move", "none") not in MOVES:
                    fail(f"{where}: move là một trong {', '.join(MOVES)}")
                if sb["style"] == "B9" or it.get("move", "none") != "none" and beat == 0:
                    moving = True
            elif "text" in it:
                if not isinstance(it["text"], str) or not 1 <= len(it["text"]) <= 60:
                    fail(f"{where}: text 1–60 ký tự")
                num(f"{where}.x", it.get("x"), 0, 1000)
                num(f"{where}.y", it.get("y"), 0, 1400)
                if "size" in it:
                    num(f"{where}.size", it["size"], 36, 150)
            elif "arrow" in it:
                a = it["arrow"]
                if not (isinstance(a, list) and len(a) == 4 and all(isinstance(v, (int, float)) for v in a)):
                    fail(f"{where}: arrow là [x1, y1, x2, y2]")
            else:
                u = it["underline"]
                if not (isinstance(u, list) and len(u) == 3 and all(isinstance(v, (int, float)) for v in u)):
                    fail(f"{where}: underline là [x, y, độ dài]")
        if not moving:
            fail(f"cảnh {i}: cần ít nhất một hình hiện từ beat 0 có 'move' (người/vật phải luôn chuyển động)")
    if sb["style"] == "B9" and not drags and "--lenient" not in sys.argv:
        fail("B9 cần ít nhất một item có 'drag' (chọn hình đã vẽ rồi kéo sang chỗ mới, có ý nghĩa với câu đọc)")
    if words < 140 and "--lenient" not in sys.argv:
        fail(f"kịch bản ngắn quá ({words} chữ, cần khoảng 170–230)")
    return sb


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    sb = load(sys.argv[1])
    out = pathlib.Path(sys.argv[2])
    (out / "assets").mkdir(parents=True, exist_ok=True)
    (out / ".vo").mkdir(exist_ok=True)
    (out / "storyboard.json").write_text(json.dumps(sb, ensure_ascii=False, indent=1), encoding="utf-8")
    timing = out / ".vo" / "timing.json"
    beats = [(si, b) for si, sc in enumerate(sb["scenes"]) for b in sc["beats"]]
    if "--no-voice" in sys.argv and timing.exists() and (out / "assets" / "vo.mp3").exists():
        data = json.loads(timing.read_text(encoding="utf-8"))
        for (_, b), row in zip(beats, data["beats"]):
            b["_start"], b["_dur"], b["_segs"] = row[0], row[1], row[2]
    else:
        print(f"Tạo giọng đọc ({M.VOICE})…", flush=True)
        beats, speech_end = M.voice(sb, out, lead=0)
        timing.write_text(json.dumps({"beats": [[b["_start"], b["_dur"], b["_segs"]] for _, b in beats], "end": speech_end}, ensure_ascii=False), encoding="utf-8")
    op = 1 if "opener" in sb["scenes"][0] else 0
    if op:
        d = beats[0][1]["_dur"]
        print(f"Hook 3 giây: {M.r(d)} s – {beats[0][1]['say']}", flush=True)
        if d > OPENER_MAX and "--lenient" not in sys.argv:
            fail(f"câu hook đọc mất {M.r(d)} giây, phải dưới {OPENER_MAX:g} giây; chọn hoặc viết câu ngắn hơn: {beats[0][1]['say']}")
    hook_dur = beats[op][1]["_dur"]
    if hook_dur > HOOK_MAX and "--lenient" not in sys.argv:
        fail(f"câu hook đọc mất {M.r(hook_dur)} giây, phải dưới {HOOK_MAX} giây. Rút gọn tên thuật ngữ trong câu: {beats[op][1]['say']}")
    print(f"Dựng hình kiểu {sb['style']}…", flush=True)
    peek = "--peek" in sys.argv
    if sb["style"] == "B9":
        import whiteboard
        end = json.loads(timing.read_text(encoding="utf-8"))["end"]
        code = whiteboard.build(sb, out, beats, end, peek, "--lenient" in sys.argv)
        if code == 0 and not peek:
            print(f"OK: {out / 'video.mp4'}")
        sys.exit(code)
    res = subprocess.run(["node", str(HERE / "stickman.mjs"), str(out)] + (["--peek"] if peek else []))
    if peek:
        sys.exit(res.returncode)
    if res.returncode == 2:
        sys.exit(2)
    if res.returncode != 0 or not (out / "video.mp4").exists():
        print("LỖI: render không thành công", flush=True)
        sys.exit(1)
    print(f"OK: {out / 'video.mp4'}")


if __name__ == "__main__":
    main()
