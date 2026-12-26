"""Kiểu B9 "vẽ bảng trắng" (skill directing-stickman-videos) cho video thuật ngữ.

video/stickman.py gọi build() khi storyboard ghi "style": "B9". Dùng chung định dạng storyboard với B1–B3.
Mỗi nét (người, đồ vật, chữ, mũi tên) mọc ra theo đúng đường bút, lần lượt từng nét một trên cả khung (một cây bút),
khớp với câu đang đọc; hình có "drag" được chọn rồi kéo sang chỗ mới, hình có "until" được chọn rồi xoá.
Chữ viết tay: bảng chữ nét đơn của skill (b9_sketch_kit.py) + dấu tiếng Việt, số 6–9, ký hiệu thêm ở đây.
File này lên lịch nét -> <out>/.vo/plan.json; video/whiteboard.mjs vẽ khung hình và ghép tiếng -> <out>/video.mp4.
"""
import json, math, os, pathlib, re, subprocess, sys, unicodedata, wave
import xml.etree.ElementTree as ET
import numpy as np

SKILL = pathlib.Path(os.environ.get("STICKMAN_SKILL") or pathlib.Path.home() / ".claude/skills/directing-stickman-videos")
sys.path.insert(0, str(SKILL / "scripts"))
import b9_sketch_kit as K  # noqa: E402
import b9_check_stroke_schedule as CHECK  # noqa: E402

HERE = pathlib.Path(__file__).resolve().parent
W, H, TAIL = 1080, 1920, 2.2
INK, RED, GRAY, PALE, CAP = "#161616", "#B82924", "#878A90", "#E3E4E6", "#565656"
PEN = 6.5
# sân khấu 1000×1400 của storyboard -> điểm ảnh (giống B1–B3)
SX, SY, OX, OY = 0.8016, 0.8269, 105, 198
BOX = (60, 200, 1020, 1400)  # vùng vẽ; phụ đề ở dưới
CAP_Y, CAP_H, CAP_W = 1474, 46, 920
MAX_SPEED = 7000  # px/giây; nhanh hơn thì mắt không kịp thấy nét vẽ


class StoryError(Exception):
    pass


# ---------- chữ viết tay ----------
A = K.arc_pts
EXTRA = {
    "6": (0.58, [[(0.44, 0.05)] + A(0.42, 0.62, 0.34, 0.52, 250, 190, 8) + A(0.29, 0.72, 0.21, 0.28, 180, -180, 18)]),
    "7": (0.54, [[(0.06, 0.02), (0.48, 0.02), (0.20, 1.0)]]),
    "8": (0.58, [A(0.29, 0.25, 0.19, 0.23, 90, 450, 16), A(0.29, 0.74, 0.22, 0.26, -90, 270, 16)]),
    "9": (0.58, [A(0.28, 0.29, 0.21, 0.27, 0, 360, 18) + [(0.49, 0.40), (0.40, 1.0)]]),
    "%": (0.80, [A(0.18, 0.22, 0.13, 0.18, 0, 360, 12), [(0.64, 0.02), (0.14, 1.0)], A(0.60, 0.80, 0.13, 0.18, 0, 360, 12)]),
    "/": (0.44, [[(0.38, 0.0), (0.06, 1.05)]]),
    "(": (0.32, [A(0.34, 0.52, 0.24, 0.58, 270, 90, 10)]),
    ")": (0.32, [A(-0.02, 0.52, 0.24, 0.58, -90, 90, 10)]),
    "+": (0.54, [[(0.27, 0.34), (0.27, 0.80)], [(0.05, 0.57), (0.49, 0.57)]]),
    "=": (0.54, [[(0.06, 0.45), (0.48, 0.45)], [(0.06, 0.70), (0.48, 0.70)]]),
    '"': (0.32, [[(0.09, 0.02), (0.08, 0.24)], [(0.23, 0.02), (0.22, 0.24)]]),
    "…": (0.98, [A(x, 0.96, 0.03, 0.03, 0, 360, 6) for x in (0.14, 0.47, 0.80)]),
    ";": (0.24, [A(0.12, 0.40, 0.03, 0.03, 0, 360, 6), [(0.14, 0.92), (0.08, 1.14)]]),
    ">": (0.50, [[(0.06, 0.32), (0.44, 0.58), (0.06, 0.84)]]),
    "<": (0.50, [[(0.44, 0.32), (0.06, 0.58), (0.44, 0.84)]]),
    "&": (0.70, [[(0.64, 1.0), (0.20, 0.36)] + A(0.30, 0.20, 0.15, 0.18, 150, 390, 10) + [(0.14, 0.62)] + A(0.28, 0.78, 0.20, 0.22, 200, 20, 10) + [(0.62, 0.52)]]),
    "@": (0.92, [A(0.46, 0.62, 0.15, 0.20, 0, 360, 12), [(0.61, 0.44), (0.61, 0.76)] + A(0.46, 0.60, 0.38, 0.46, 20, -300, 22)]),
    "#": (0.66, [[(0.26, 0.10), (0.16, 0.96)], [(0.50, 0.10), (0.40, 0.96)], [(0.06, 0.38), (0.62, 0.38)], [(0.03, 0.68), (0.59, 0.68)]]),
    "×": (0.46, [[(0.08, 0.42), (0.38, 0.80)], [(0.38, 0.42), (0.08, 0.80)]]),
    "→": (0.86, [[(0.06, 0.58), (0.78, 0.58)], [(0.58, 0.38), (0.80, 0.58), (0.58, 0.78)]]),
}
SAME = {"“": '"', "”": '"', "‘": "'", "’": "'", "–": "-", "—": "-", "−": "-", "?": "?"}
HORN = {"o": [(0.47, 0.44), (0.60, 0.38), (0.60, 0.22)], "u": [(0.52, 0.37), (0.65, 0.34), (0.66, 0.18)],
        "O": [(0.56, 0.17), (0.72, 0.10), (0.73, -0.08)], "U": [(0.60, 0.04), (0.74, 0.0), (0.76, -0.16)]}


def glyph(ch):
    """(bề rộng, các nét) của một ký tự có thể mang dấu tiếng Việt; đơn vị = chiều cao chữ hoa."""
    ch = SAME.get(ch, ch)
    if ch in EXTRA:
        return EXTRA[ch]
    if ch in "đĐ":
        adv, st = K.build_rounded_glyph("d" if ch == "đ" else "D")
        return adv, st + [[(0.34, 0.18), (0.66, 0.18)] if ch == "đ" else [(-0.04, 0.50), (0.28, 0.50)]]
    parts = unicodedata.normalize("NFD", ch)
    base, marks = parts[0], parts[1:]
    adv, st = K.build_rounded_glyph(base)
    st = list(st)
    if not marks:
        return adv, st
    if base == "i" and any(m != "\u0323" for m in marks):
        st = st[:1]
    c = {"i": 0.13, "I": 0.14, "a": 0.30, "e": 0.29, "u": 0.30, "o": 0.30, "y": 0.27}.get(base, adv / 2)
    top = 0.34 if base.islower() else 0.02
    if "\u0302" in marks:
        st.append([(c - 0.15, top - 0.08), (c, top - 0.23), (c + 0.15, top - 0.08)])
    if "\u0306" in marks:
        st.append(A(c, top - 0.22, 0.14, 0.13, 170, 10, 8))
    if "\u031b" in marks:
        st.append(HORN[base])
        adv += 0.08
    y = top - (0.30 if "\u0302" in marks or "\u0306" in marks else 0.09)
    if "\u0301" in marks:
        st.append([(c - 0.03, y), (c + 0.13, y - 0.20)])
    if "\u0300" in marks:
        st.append([(c - 0.13, y - 0.20), (c + 0.03, y)])
    if "\u0309" in marks:
        st.append(A(c, y - 0.17, 0.075, 0.075, 200, 400, 8) + [(c, y - 0.06), (c, y)])
    if "\u0303" in marks:
        st.append([(c - 0.16, y - 0.04), (c - 0.08, y - 0.13), (c + 0.06, y - 0.05), (c + 0.16, y - 0.14)])
    if "\u0323" in marks:
        st.append(A(c, 1.22, 0.04, 0.04, 0, 360, 6))
    return adv, st


GAP = 0.07


def text_w(s, cap):
    return sum(glyph(c)[0] + GAP for c in unicodedata.normalize("NFC", s)) * cap


def text_strokes(s, x, y, cap):
    """Nét của một dòng chữ; y là đỉnh chữ hoa. Trả về [(điểm, thứ tự ký tự)]."""
    out = []
    for i, ch in enumerate(unicodedata.normalize("NFC", s)):
        adv, st = glyph(ch)
        out += [(np.array([(x + px * cap, y + py * cap) for px, py in p], float), i) for p in st if len(p) > 1]
        x += (adv + GAP) * cap
    return out


def wrap(s, cap, width):
    lines, line = [], ""
    for w in s.split():
        nxt = f"{line} {w}".strip()
        if line and text_w(nxt, cap) > width:
            lines.append(line)
            line = w
        else:
            line = nxt
    return lines + [line]


def text_item(s, cx, top, cap, color, max_w=900, max_lines=3, mark=None, weight=0.115):
    """Khối chữ canh giữa quanh cx, tự nhỏ lại cho vừa. top = mép trên khối (kể cả dấu)."""
    while cap > 30:
        lines = wrap(s, cap, max_w)
        if len(lines) <= max_lines and max(text_w(l, cap) for l in lines) <= max_w:
            break
        cap -= 3
    lines = wrap(s, cap, max_w)
    for w in range(int(max_w), 100, -20):  # cân các dòng cho đều, không để một chữ lẻ ở dòng cuối
        even = wrap(s, cap, w)
        if len(even) > len(lines) or max(text_w(l, cap) for l in even) > w:
            break
        lines = even
    if max(text_w(l, cap) for l in lines) > max_w:
        raise StoryError(f"chữ \"{s}\" quá dài so với khung")
    wmax = max(text_w(l, cap) for l in lines)
    cx = min(BOX[2] - wmax / 2, max(BOX[0] + wmax / 2, cx))
    pen, lh, strokes, seen = max(3.2, cap * weight), cap * 1.78, [], 0
    lo, hi = (-1, -1)
    if mark and mark.lower() in s.lower():
        lo = s.lower().index(mark.lower())
        hi = lo + len(mark)
    for n, l in enumerate(lines):
        for pts, i in text_strokes(l, cx - text_w(l, cap) / 2, top + cap * 0.45 + n * lh, cap):
            strokes.append({"pts": pts, "color": RED if lo <= seen + i < hi else color, "width": pen, "wob": 0.35})
        seen += len(l) + 1
    return {"strokes": strokes, "fills": [], "box": (cx - wmax / 2, top, cx + wmax / 2, top + cap * 1.75 + (len(lines) - 1) * lh), "text": True}


# ---------- SVG -> nét bút ----------
def matrix(s):
    m = np.eye(3)
    for name, args in re.findall(r"(\w+)\s*\(([^)]*)\)", s or ""):
        v = [float(x) for x in re.findall(r"-?\d*\.?\d+(?:e-?\d+)?", args)]
        t = np.eye(3)
        if name == "translate":
            t[0, 2], t[1, 2] = v[0], v[1] if len(v) > 1 else 0
        elif name == "scale":
            t[0, 0], t[1, 1] = v[0], v[1] if len(v) > 1 else v[0]
        elif name == "rotate":
            a = math.radians(v[0])
            t[:2, :2] = [[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]]
            if len(v) > 2:
                c = np.array([v[1], v[2]])
                t[:2, 2] = c - t[:2, :2] @ c
        elif name == "matrix":
            t[:2] = [[v[0], v[2], v[4]], [v[1], v[3], v[5]]]
        elif name == "skewX":
            t[0, 1] = math.tan(math.radians(v[0]))
        elif name == "skewY":
            t[1, 0] = math.tan(math.radians(v[0]))
        m = m @ t
    return m


def svg_arc(p0, rx, ry, phi, large, sweep, p1, n=28):
    if p0 == p1 or not rx or not ry:
        return [p1]
    rx, ry, phi = abs(rx), abs(ry), math.radians(phi)
    c, s = math.cos(phi), math.sin(phi)
    dx, dy = (p0[0] - p1[0]) / 2, (p0[1] - p1[1]) / 2
    x, y = c * dx + s * dy, -s * dx + c * dy
    k = x * x / rx ** 2 + y * y / ry ** 2
    if k > 1:
        rx, ry = rx * math.sqrt(k), ry * math.sqrt(k)
    q = max(0, (rx * ry) ** 2 - (rx * y) ** 2 - (ry * x) ** 2) / ((rx * y) ** 2 + (ry * x) ** 2)
    f = math.sqrt(q) * (-1 if large == sweep else 1)
    ux, uy = f * rx * y / ry, -f * ry * x / rx
    mx, my = c * ux - s * uy + (p0[0] + p1[0]) / 2, s * ux + c * uy + (p0[1] + p1[1]) / 2
    a0 = math.atan2((y - uy) / ry, (x - ux) / rx)
    da = math.atan2((-y - uy) / ry, (-x - ux) / rx) - a0
    if sweep and da < 0:
        da += 2 * math.pi
    if not sweep and da > 0:
        da -= 2 * math.pi
    return [(mx + rx * math.cos(a0 + da * i / n) * c - ry * math.sin(a0 + da * i / n) * s,
             my + rx * math.cos(a0 + da * i / n) * s + ry * math.sin(a0 + da * i / n) * c) for i in range(1, n + 1)]


ARGS = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "T": 2, "A": 7, "Z": 0}


def path_subs(d):
    """[(điểm, đóng kín?)] cho từng đoạn M… của thuộc tính d."""
    tok = re.findall(r"[MLHVCSQTAZmlhvcsqtaz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?", d)
    # cờ của cung tròn có thể viết dính ("0 01 5 5"): tách khi gặp
    subs, cur, p, start, last, i, cmd = [], [], (0.0, 0.0), (0.0, 0.0), None, 0, None
    while i < len(tok):
        if tok[i].isalpha():
            cmd = tok[i]
            i += 1
        if cmd is None:
            break
        up, rel = cmd.upper(), cmd.islower()
        v = []
        while len(v) < ARGS[up]:
            if i >= len(tok) or tok[i].isalpha():
                raise StoryError(f"path SVG thiếu số: {d[:50]}")
            if up == "A" and len(v) in (3, 4) and len(tok[i]) > 1 and tok[i][0] in "01":
                v.append(float(tok[i][0]))
                tok[i] = tok[i][1:]
                continue
            v.append(float(tok[i]))
            i += 1
        o = p if rel else (0.0, 0.0)
        if up == "Z":
            if cur:
                cur.append(start)
                subs.append((cur, True))
            cur, p, last = [], start, None
            cmd = None if i < len(tok) and not tok[i].isalpha() else cmd
            continue
        if up == "M":
            if len(cur) > 1:
                subs.append((cur, False))
            p = start = (v[0] + o[0], v[1] + o[1])
            cur, cmd, last = [p], "l" if rel else "L", None
            continue
        if not cur:
            cur = [p]
        if up in "LHV":
            p = (v[0] + o[0], v[1] + o[1]) if up == "L" else (v[0] + o[0], p[1]) if up == "H" else (p[0], v[0] + o[1])
            cur.append(p)
            last = None
        elif up == "A":
            e = (v[5] + o[0], v[6] + o[1])
            cur += svg_arc(p, v[0], v[1], v[2], int(v[3]), int(v[4]), e)
            p, last = e, None
        else:
            q = [(v[j] + o[0], v[j + 1] + o[1]) for j in range(0, len(v), 2)]
            fam = "C" if up in "CS" else "Q"
            refl = (2 * p[0] - last[1][0], 2 * p[1] - last[1][1]) if last and last[0] == fam else p
            if up in "ST":
                q = [refl] + q
            c = np.array([p] + q)
            t = np.linspace(0, 1, 21)[1:, None]
            if fam == "C":
                b = (1 - t) ** 3 * c[0] + 3 * (1 - t) ** 2 * t * c[1] + 3 * (1 - t) * t * t * c[2] + t ** 3 * c[3]
            else:
                b = (1 - t) ** 2 * c[0] + 2 * (1 - t) * t * c[1] + t * t * c[2]
            cur += [tuple(x) for x in b]
            p, last = q[-1], (fam, q[-2])
    if len(cur) > 1:
        subs.append((cur, False))
    return subs


NAMED = {"black": "#000000", "white": "#ffffff", "red": "#ff0000", "gray": "#808080", "grey": "#808080"}


def tone(c):
    """Quy mọi màu về bảng màu B9: 'ink' / 'red' / 'gray' / 'pale' / 'white' / None."""
    c = NAMED.get((c or "").strip().lower(), (c or "").strip().lower())
    if not c or c in ("none", "transparent"):
        return None
    m = re.fullmatch(r"#([0-9a-f]{3}|[0-9a-f]{6})", c)
    if not m:
        return "ink"
    h = m[1] if len(m[1]) == 6 else "".join(x * 2 for x in m[1])
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    lum, sat = 0.3 * r + 0.59 * g + 0.11 * b, max(r, g, b) - min(r, g, b)
    if r > 140 and r - g > 80 and r - b > 70 and abs(g - b) < 60:
        return "red"
    if lum < 95:
        return "ink"
    if sat > 40:
        return "white"  # màu khác không có trong B9: chỉ giữ vai trò che nét phía sau
    return "gray" if lum < 190 else "pale" if lum < 236 else "white"


STROKE = {"ink": INK, "red": RED, "gray": GRAY, "pale": GRAY, "white": GRAY}
FILL = {"ink": INK, "red": RED, "gray": PALE, "pale": PALE}


def shapes(svg):
    """Phẳng hoá SVG: danh sách phần tử theo thứ tự tài liệu (sau đè lên trước)."""
    try:
        root = ET.fromstring(re.sub(r"\sxmlns(:\w+)?=(['\"]).*?\2", "", svg))
    except ET.ParseError as e:
        raise StoryError(f"SVG lỗi: {e}")
    out = []

    def f(e, k, d=0.0):
        return float(re.sub(r"[^\d.eE+-]", "", e.get(k) or "") or d)

    def walk(e, m, st):
        tag = e.tag.split("}")[-1]
        if tag in ("defs", "clipPath", "mask", "title", "desc", "style"):
            return
        st = dict(st)
        for k in ("fill", "stroke", "stroke-width", "font-size", "text-anchor"):
            if e.get(k) is not None:
                st[k] = e.get(k)
        for k, v in re.findall(r"([\w-]+)\s*:\s*([^;]+)", e.get("style") or ""):
            st[k] = v.strip()
        m = m @ matrix(e.get("transform"))
        subs = []
        if tag == "path":
            subs = path_subs(e.get("d") or "")
        elif tag == "line":
            subs = [([(f(e, "x1"), f(e, "y1")), (f(e, "x2"), f(e, "y2"))], False)]
        elif tag in ("polyline", "polygon"):
            v = [float(x) for x in re.findall(r"-?\d*\.?\d+", e.get("points") or "")]
            p = list(zip(v[::2], v[1::2]))
            subs = [(p + p[:1], True)] if tag == "polygon" else [(p, False)]
        elif tag in ("circle", "ellipse"):
            rx, ry = (f(e, "r"),) * 2 if tag == "circle" else (f(e, "rx"), f(e, "ry"))
            subs = [(A(f(e, "cx"), f(e, "cy"), rx, ry, -100, 262, 48), True)]
        elif tag == "rect":
            x, y, w, h = (f(e, k) for k in ("x", "y", "width", "height"))
            r = min(f(e, "rx", f(e, "ry")), w / 2, h / 2)
            p = [(x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y)]
            if r > 0:
                p = [(x + r, y)] + A(x + w - r, y + r, r, r, -90, 0, 8) + A(x + w - r, y + h - r, r, r, 0, 90, 8) + A(x + r, y + h - r, r, r, 90, 180, 8) + A(x + r, y + r, r, r, 180, 270, 8)
            subs = [(p, True)]
        elif tag == "text":
            s, cap = " ".join("".join(e.itertext()).split()), float(re.sub(r"[^\d.]", "", st.get("font-size", "40")) or 40) * 0.72
            if s:
                w = text_w(s, cap)
                x = f(e, "x") - {"middle": w / 2, "end": w}.get(st.get("text-anchor"), 0)
                col = tone(st.get("fill", "#000")) or "ink"
                subs = [([tuple(q) for q in p], False) for p, _ in text_strokes(s, x, f(e, "y") - cap, cap)]
                st = {"fill": "none", "stroke": "#ffffff" if col == "white" else {"ink": "#000", "red": "#d03030"}.get(col, "#888"), "stroke-width": cap * 0.13, "knock": col == "white"}
        if subs:
            t = lambda p: (np.c_[np.array(p, float), np.ones(len(p))] @ m.T)[:, :2]
            closed_only = [(t(p), c) for p, c in subs if len(p) > 1]
            scale = math.sqrt(abs(np.linalg.det(m[:2, :2])))
            fill = None if tag == "line" else tone(st.get("fill", "#000"))
            stroke = tone(st.get("stroke"))
            if closed_only and (fill or stroke):
                out.append({"subs": closed_only, "fill": fill, "stroke": stroke, "sw": float(re.sub(r"[^\d.]", "", str(st.get("stroke-width", 1))) or 1) * scale, "knock": st.get("knock")})
        for c in e:
            walk(c, m, st)

    walk(root, np.eye(3), {})
    if not out:
        raise StoryError("SVG không có nét nào")
    return out


def inside(pts, poly):
    x, y = pts[:, 0][:, None], pts[:, 1][:, None]
    a, b = poly, np.roll(poly, -1, 0)
    with np.errstate(divide="ignore", invalid="ignore"):
        hit = ((a[:, 1] > y) != (b[:, 1] > y)) & (x < (b[:, 0] - a[:, 0]) * (y - a[:, 1]) / (b[:, 1] - a[:, 1]) + a[:, 0])
    return hit.sum(1) % 2 == 1


def resample(p, step=3.0):
    p = p[np.r_[True, np.hypot(*np.diff(p, axis=0).T) > 1e-6]]
    if len(p) < 2:
        return p
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    n = max(2, int(s[-1] / step) + 1)
    # giữ đúng các góc nhọn: trộn điểm đều với điểm gốc
    q = np.unique(np.r_[np.linspace(0, s[-1], n), s])
    return np.c_[np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])]


def length(p):
    return float(np.hypot(*np.diff(p, axis=0).T).sum()) if len(p) > 1 else 0.0


def drawing(svg, cx, cy, w, box):
    """Hình -> các nét theo thứ tự bút vẽ, đặt tâm ở (cx, cy), rộng w, nằm gọn trong box."""
    els = shapes(svg)
    allp = np.vstack([p for e in els for p, _ in e["subs"]])
    lo, hi = allp.min(0), allp.max(0)
    size = np.maximum(hi - lo, 1)
    k = min(w / size[0], (box[2] - box[0]) / size[0], (box[3] - box[1]) / size[1])
    half = size * k / 2
    c = np.array([min(box[2] - half[0], max(box[0] + half[0], cx)), min(box[3] - half[1], max(box[1] + half[1], cy))])
    mid = (lo + hi) / 2
    for e in els:
        e["subs"] = [((p - mid) * k + c, cl) for p, cl in e["subs"]]
        q = np.vstack([p for p, _ in e["subs"]])
        e["lo"], e["hi"] = q.min(0), q.max(0)
    total = float(np.prod(size * k))
    for i, e in enumerate(els):  # phần bị hình vẽ sau (có tô nền) che thì bút không vẽ tới
        cover = [p for o in els[i + 1:] if o["fill"] for p, _ in o["subs"] if len(p) > 2]
        runs = []
        col = STROKE.get(e["stroke"]) if e["stroke"] else FILL.get(e["fill"]) if e["fill"] in ("ink", "red") else None
        width = e["sw"] * k if e["sw"] * k > 11 else PEN if e["stroke"] else 4
        if e["stroke"] in ("white", "pale") and e["sw"] * k > 11:  # nét dày màu nhạt = ruột của tay chân dày
            col = "#FEFEFC" if e["stroke"] == "white" else PALE
        if e["knock"]:
            col, width = "#FEFEFC", max(4, e["sw"] * k)
        if col:
            for p, _ in e["subs"]:
                p = resample(p)
                vis = np.ones(len(p), bool)
                for o in cover:
                    vis &= ~inside(p, o)
                cut = np.flatnonzero(np.diff(vis.astype(int))) + 1
                for a, b in zip(np.r_[0, cut], np.r_[cut, len(p)]):
                    if vis[a] and (b - a > 2 or len(p) <= 3) and length(p[a:b]) > 1.5:
                        runs.append({"pts": p[a:b], "color": col, "width": width, "wob": 1.1})
        e["runs"] = runs
        e["paint"] = {"polys": [p for p, _ in e["subs"]], "holes": cover, "color": FILL[e["fill"]]} if e["fill"] in FILL else None
        e["area"] = float(np.prod(e["hi"] - e["lo"]))
    # thứ tự bút: khối lớn từ trên xuống, xong khối nào vẽ chi tiết bên trong khối đó, cuối cùng mới tới nét rời
    main = sorted([e for e in els if e["fill"] and e["area"] > 0.08 * total], key=lambda e: (e["lo"][1], -e["area"]))
    kids = {id(m): [] for m in main}
    rest = []
    for e in els:
        if any(e is m for m in main):
            continue
        mid_e = (e["lo"] + e["hi"]) / 2
        own = [m for m in main if (mid_e >= m["lo"]).all() and (mid_e <= m["hi"]).all() and e["area"] < m["area"]]
        (kids[id(min(own, key=lambda m: m["area"]))] if own else rest).append(e)
    order = []
    for m in main:
        order += [m] + sorted(kids[id(m)], key=lambda e: e["lo"][1])
    order += sorted(rest, key=lambda e: e["lo"][1])
    strokes, fills = [], []
    for e in order:
        strokes += e["runs"]
        if e["paint"]:
            fills.append({**e["paint"], "after": len(strokes)})
    return {"strokes": strokes, "fills": fills, "box": (*(c - half), *(c + half))}


def arrow(x1, y1, x2, y2, color):
    a, b = np.array([x1, y1], float), np.array([x2, y2], float)
    d = b - a
    n = np.array([-d[1], d[0]]) * min(0.14, 36 / max(1, np.hypot(*d)))  # mũi tên dài gần như thẳng
    t = np.linspace(0, 1, 24)[:, None]
    body = (1 - t) ** 2 * a + 2 * (1 - t) * t * ((a + b) / 2 + n) + t * t * b
    u = body[-1] - body[-5]
    u = u / max(1e-6, np.hypot(*u)) * 30
    rot = lambda g: b - np.array([u[0] * math.cos(g) - u[1] * math.sin(g), u[0] * math.sin(g) + u[1] * math.cos(g)])
    q = np.vstack([body, rot(0.55), rot(-0.55)])
    return {"strokes": [{"pts": body, "color": color, "width": PEN, "wob": 1}, {"pts": np.array([rot(0.55), b, rot(-0.55)]), "color": color, "width": PEN, "wob": 0.4}],
            "fills": [], "box": (*q.min(0), *q.max(0))}


def underline(x, y, n, color):
    t = np.linspace(0, 1, 16)
    return {"strokes": [{"pts": np.c_[x + n * t, y + 5 * np.sin(t * 3.4)], "color": color, "width": PEN + 1, "wob": 0.8}], "fills": [], "box": (x, y - 6, x + n, y + 8)}


def shaky(p, seed, amp):
    p = resample(p)
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    n = np.c_[np.sin(s / 41 + seed * 1.7) + 0.5 * np.sin(s / 17 + seed), np.cos(s / 37 + seed * 2.3) + 0.5 * np.cos(s / 19 + seed * 0.7)]
    return p + n * amp * min(1, s[-1] / 60)


# ---------- phụ đề ----------
def captions(beats, scenes, total):
    out = []
    for si, b in beats:
        if "opener" in scenes[si]:
            continue
        words = (b.get("cap") or b["say"]).split()
        segs = b["_segs"]
        tot = sum(len(s[0].split()) for s in segs)

        def clock(fr):
            x = fr * tot
            for txt, st, du in segs:
                n = len(txt.split())
                if x <= n:
                    return st + du * x / n
                x -= n
            return segs[-1][1] + segs[-1][2]
        rows, g = [], []
        for i, w in enumerate(words):
            if g and (text_w(" ".join(words[j] for j in g + [i]), CAP_H) > CAP_W or len(g) >= 8):
                rows.append(g)
                g = []
            g.append(i)
            if re.search(r"[,.;:!?…]$", w) and len(g) >= 3 and len(words) - i > 2:
                rows.append(g)
                g = []
        if g:
            if len(g) == 1 and rows and len(rows[-1]) > 2 and not re.search(r"[,.;:!?…]$", words[rows[-1][-1]]):
                g.insert(0, rows[-1].pop())  # không để một chữ lẻ loi ở dòng cuối
            rows.append(g)
        out += [{"start": clock(r[0] / len(words)), "end": clock((r[-1] + 1) / len(words)), "text": " ".join(words[j] for j in r)} for r in rows]
    for i, c in enumerate(out):
        nxt = out[i + 1]["start"] if i + 1 < len(out) else total
        c["end"] = min(nxt, max(c["end"] + 0.25, c["start"] + 0.5))
        x = W / 2 - text_w(c["text"], CAP_H) / 2
        c["strokes"] = [np.round(p, 1).tolist() for p, _ in text_strokes(c["text"], x, CAP_Y, CAP_H)]
    return out


# ---------- lên lịch ----------
def over(a, b):
    w, h = min(a[2], b[2]) - max(a[0], b[0]), min(a[3], b[3]) - max(a[1], b[1])
    return max(0, w) * max(0, h) / max(1, (a[2] - a[0]) * (a[3] - a[1]))


def shift(it, dy):
    for s in it["strokes"]:
        s["pts"] = s["pts"] + [0, dy]
    b = it["box"]
    it["box"] = (b[0], b[1] + dy, b[2], b[3] + dy)


def scene_items(sb, si, sc, nb):
    """(chữ có sẵn từ khung hình đầu, [mục cần vẽ kèm beat])"""
    D, still, todo = sb["drawings"], [], []
    if "opener" in sc:
        o = sc["opener"]
        t = text_item(o["text"], W / 2, 210, 92, INK, 900, 3, o.get("mark"), 0.14)
        box = (BOX[0], t["box"][3] + 20, BOX[2], BOX[3])
        cy = (box[1] + box[3]) / 2
        todo.append((0, drawing(D[o["actor"]], 540 if not o.get("prop") else 320, cy, 640 if not o.get("prop") else 470, box)))
        if o.get("prop"):
            todo.append((0, drawing(D[o["prop"]], 790, cy, 400, (570, box[1], BOX[2], box[3]))))
        return [t], todo
    if "hook" in sc or sc.get("outro"):
        kick = text_item("Mỗi ngày một thuật ngữ trending", W / 2, 196, 40, RED, 900, 1)
        name = text_item(sb["term"].upper(), W / 2, kick["box"][3] + 14, 84, INK, 900, 2, weight=0.14)
        top = name["box"][3] + 16
        hook = next(s["hook"] for s in sb["scenes"] if "hook" in s)
        if "hook" in sc:
            lab = text_item(hook["label"], W / 2, 1290, 56, RED, 900, 1)
            side = 1 if hook.get("side", "right") == "right" else -1
            todo = [(0, drawing(D[hook["actor"]], 540 - side * 150, 850, 480, (BOX[0], top, BOX[2], 1275))),
                    (0, drawing(D[hook["pop"]], 540 + side * 270, 1010, 360, (BOX[0], top, BOX[2], 1275))), (0, lab)]
            a, p = todo[0][1]["box"], todo[1][1]["box"]
            if over(p, a) > 0.12:  # vật lạ không được vẽ đè lên nhân vật
                lim = (a[2] + 8, top, BOX[2], 1275) if side > 0 else (BOX[0], top, a[0] - 8, 1275)
                if lim[2] - lim[0] > 150:
                    todo[1] = (0, drawing(D[hook["pop"]], (lim[0] + lim[2]) / 2, 1010, 360, lim))
        else:
            site = text_item("topkhoahoc.online", W / 2, 1250, 66, RED, 900, 1)
            b = site["box"]
            todo = [(0, drawing(D[sc.get("actor") or hook["actor"]], 540, 800, 470, (BOX[0], top, BOX[2], 1225))), (0, site), (0, underline(b[0], b[3] - 4, b[2] - b[0], RED))]
        return [kick, name], todo
    top = BOX[1]
    if sc.get("title"):
        t = text_item(sc["title"], W / 2, 196, 58, RED if sc.get("title_color") == "accent" else INK, 900, 2, weight=0.14)
        todo.append((0, t))
        top = t["box"][3] + 14
    placed = []
    for pas in (False, True):  # hình trước, chữ sau: chữ né hình
        for n, it in enumerate(sc["items"]):
            if ("text" in it) != pas:
                continue
            col = RED if it.get("color") == "accent" or (it.get("color") is None and ("arrow" in it or "underline" in it)) else INK
            if "draw" in it:
                r = drawing(D[it["draw"]], OX + it["x"] * SX, OY + it["y"] * SY, it["w"] * SX, (BOX[0], top, BOX[2], BOX[3]))
            elif "text" in it:
                r = text_item(it["text"], OX + it["x"] * SX, max(top, OY + it["y"] * SY - 14), it.get("size", 64) * 0.74, col, 860, 3)
                live = [p for p in placed if not (p["to"] < it.get("beat", 0) or p["from"] > it.get("until", 99))]
                def spot(p):  # hình sẽ bị kéo đi: chữ hiện sau lúc kéo thì né chỗ mới
                    d = p["src"].get("drag")
                    if not d or d["beat"] > it.get("beat", 0):
                        return p["box"]
                    w, h = (p["box"][2] - p["box"][0]) / 2, (p["box"][3] - p["box"][1]) / 2
                    x, y = OX + d["x"] * SX, OY + d["y"] * SY
                    return (x - w, y - h, x + w, y + h)
                bad = lambda b: sum(over(b, spot(p)) * (4 if p.get("text") else 1) for p in live if "draw" in p["src"] or p.get("text"))
                if bad(r["box"]) > 0.06:
                    h, y0, best = r["box"][3] - r["box"][1], r["box"][1], (bad(r["box"]), 0)
                    for d in range(20, 760, 20):
                        for dy in (d, -d):
                            if y0 + dy < top or y0 + dy + h > BOX[3]:
                                continue
                            b = (r["box"][0], y0 + dy, r["box"][2], y0 + dy + h)
                            best = min(best, (bad(b), dy), key=lambda q: (round(q[0], 2), abs(q[1])))
                        if best[0] < 0.02:
                            break
                    shift(r, best[1])
            elif "arrow" in it:
                x1, y1, x2, y2 = it["arrow"]
                r = arrow(OX + x1 * SX, OY + y1 * SY, OX + x2 * SX, OY + y2 * SY, col)
            else:
                x, y, ln = it["underline"]
                r = underline(OX + x * SX, OY + y * SY, ln * SX, col)
            r.update(src=it, n=n, to=it.get("until", 99))
            r["from"] = it.get("beat", 0)
            placed.append(r)
    # gạch chân đi theo chữ gần nhất ngay phía trên nó (chữ có thể đã được dời)
    for r in placed:
        if "underline" in r["src"]:
            near = [p for p in placed if p.get("text") and p["box"][0] < r["box"][2] and p["box"][2] > r["box"][0]]
            if near:
                p = min(near, key=lambda p: abs(p["box"][3] - r["box"][1]))
                b = p["box"]
                r.update(underline(b[0], b[3] + 2, b[2] - b[0], r["strokes"][0]["color"]))
    todo += [(min(r["from"], nb - 1), r) for r in sorted(placed, key=lambda r: (r["from"], r["n"]))]
    return still, todo


def plan(sb, beats, speech_end):
    total = speech_end + TAIL
    scenes = sb["scenes"]
    first = {}
    for si, b in beats:
        first.setdefault(si, b["_start"])
    starts = [0 if si == 0 else first[si] - 0.12 for si in range(len(scenes))]
    ledger, out, sfx, notes = [], [], [], []
    for si, sc in enumerate(scenes):
        t0, t1 = starts[si], starts[si + 1] if si + 1 < len(scenes) else total
        bs = [b for s, b in beats if s == si]
        try:
            still, todo = scene_items(sb, si, sc, len(bs))
        except StoryError as e:
            raise StoryError(f"cảnh {si + 1}: {e}")
        S = {"start": t0, "end": t1, "still": [], "strokes": [], "fills": [], "ops": []}
        dump = lambda s, seed: np.round(shaky(s["pts"], seed, s["wob"]), 1).tolist()
        for it in still:
            S["still"] += [{"pts": dump(s, i), "color": s["color"], "width": s["width"]} for i, s in enumerate(it["strokes"])]
        layer = 0
        for _, it in todo:
            src = it.get("src") or {}
            if src.get("drag") or src.get("until", 99) < len(bs) - 1:
                layer += 1
                it["layer"] = layer
        for bi, b in enumerate(bs):
            a = t0 + (0.02 if "opener" in sc else 0.1) if bi == 0 else b["_start"] - 0.05
            z = (bs[bi + 1]["_start"] - 0.08) if bi + 1 < len(bs) else t1 - (0.12 if si + 1 < len(scenes) else TAIL - 0.3)
            for _, it in todo:  # thao tác biên tập trước, bút dừng
                src, box = it.get("src") or {}, it["box"]
                pad = (box[0] - 14, box[1] - 14, box[2] + 14, box[3] + 14)
                if src.get("until", 99) == bi - 1:
                    S["ops"].append({"kind": "delete", "layer": it["layer"], "t": [a, a + 0.3], "box": pad})
                    sfx.append((a + 0.28, "tap", 0.10))
                    a += 0.36
                dr = src.get("drag")
                if dr and dr["beat"] == bi:
                    w, h = box[2] - box[0], box[3] - box[1]
                    cx = min(BOX[2] - w / 2, max(BOX[0] + w / 2, OX + dr["x"] * SX))
                    cy = min(BOX[3] - h / 2, max(BOX[1] + h / 2, OY + dr["y"] * SY))
                    d = [cx - (box[0] + box[2]) / 2, cy - (box[1] + box[3]) / 2]
                    mv = min(1.0, max(0.55, math.hypot(*d) / 700))
                    S["ops"].append({"kind": "drag", "layer": it["layer"], "t": [a, a + 0.28, a + 0.28 + mv, a + 0.5 + mv], "box": pad, "d": d})
                    sfx += [(a + 0.05, "tap", 0.10), (a + 0.28 + mv, "tap", 0.16)]
                    a += 0.56 + mv
            now = [it for k, it in todo if k == bi]
            if not now:
                continue
            L = [max(6, length(s["pts"])) for it in now for s in it["strokes"]]
            n, win = len(L), max(0.3, z - a)
            lift = min(0.035, win * 0.18 / max(1, n))
            speed = max(sum(L) / max(0.2, win * 0.86 - lift * n), 620)
            if speed > MAX_SPEED:
                notes.append(f"cảnh {si + 1} beat {bi + 1}: quá nhiều nét so với câu đọc ({round(speed)} px/giây); bớt hình hoặc chữ, hoặc chuyển sang beat khác")
            t = a
            for it in now:
                sfx.append((t, "tap", 0.05 if it.get("text") else 0.08))
                fills = list(it["fills"])
                for i, s in enumerate(it["strokes"]):
                    du = max(0.008, max(6, length(s["pts"])) / speed)
                    S["strokes"].append({"t": [round(t, 4), round(t + du, 4)], "pts": dump(s, len(ledger)), "color": s["color"], "width": round(s["width"], 1), "layer": it.get("layer", 0)})
                    ledger.append({"scene": si, "gid": f"c{si + 1}b{bi + 1}", "start": round(t, 4), "end": round(t + du, 4)})
                    t += du + lift
                    while fills and fills[0]["after"] <= i + 1:
                        q = fills.pop(0)
                        S["fills"].append({"t": round(t, 4), "polys": [np.round(p, 1).tolist() for p in q["polys"]], "holes": [np.round(p, 1).tolist() for p in q["holes"]], "color": q["color"], "layer": it.get("layer", 0)})
        out.append(S)
    rep = CHECK.check_schedule(ledger)
    if rep["status"] != "pass":
        raise RuntimeError(f"lịch nét chồng nhau: {rep['overlap_intervals'][:2]}")
    print(f"Lịch nét B9: {len(ledger)} nét, mỗi lúc một nét, {sum(len(s['ops']) for s in out)} thao tác kéo/xoá", flush=True)
    return {"w": W, "h": H, "fps": 30, "total": total, "bg": "#FEFEFC", "cap": {"color": CAP, "width": 4}, "scenes": out, "captions": captions(beats, scenes, total)}, sfx, notes


def write_sfx(path, cues, total, rate=48000):
    """Tiếng gõ nhẹ khi đặt bút / thả vật; không có nhạc nền (theo yêu cầu anh David)."""
    x, rng = np.zeros(int(total * rate) + rate), np.random.default_rng(9)
    t = np.arange(int(0.12 * rate)) / rate
    for at, _, gain in cues:
        i = int(at * rate)
        x[i:i + len(t)] += gain * np.exp(-t * 45) * (0.45 * rng.uniform(-1, 1, len(t)) + 0.55 * np.sin(2 * np.pi * 190 * t))
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(rate)
        w.writeframes((np.clip(x[:int(total * rate)], -1, 1) * 32767).astype("<i2").tobytes())


def build(sb, out, beats, speech_end, peek=False, lenient=False):
    """Trả về mã thoát: 0 xong, 2 storyboard sai, 1 lỗi khác."""
    try:
        p, sfx, notes = plan(sb, beats, speech_end)
    except StoryError as e:
        print(f"LỖI storyboard: {e}", flush=True)
        return 2
    for n in notes:
        print(f"{'  (bỏ qua: ' if lenient or peek else 'LỖI storyboard: '}{n}", flush=True)
    if notes and not lenient and not peek:
        return 2
    (out / ".vo" / "plan.json").write_text(json.dumps(p), encoding="utf-8")
    write_sfx(out / ".vo" / "sfx.wav", sfx, p["total"])
    return subprocess.run(["node", str(HERE / "whiteboard.mjs"), str(out)] + (["--peek"] if peek else [])).returncode
