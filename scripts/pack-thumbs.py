#!/usr/bin/env python3
"""Thumbnails and live previews for the public packs on a LogicPacks space page.

Every picture comes from the pack's own tested output; nothing is invented:
  image  a PNG/JPG the pack produced (outcome/ first, then the pack's out/ folder)
  page   an HTML file in outcome/ (or out/) rendered headless, all non-file:// requests blocked;
         also copied as a live preview when it needs nothing from a third party
  pdf    page 1 of a PDF in outcome/
  data   a card showing a real snippet of a CSV/JSON/JSONL/MD/TXT file in outcome/
  type   a typographic card (title, summary, category) when there is nothing usable
  app    the screenshot of an app pack

Writes only:
  public/space/thumbs/<space>/<pack>.webp
  public/space/live/<space>/<pack>/...
  public/space/thumbs/index.json   (manifest; holds the source hash used to skip unchanged packs)

Usage:
  python3 scripts/pack-thumbs.py            # incremental
  python3 scripts/pack-thumbs.py --force    # rebuild everything
  python3 scripts/pack-thumbs.py --only crm-public/render-a-crm-pipeline-board
Env overrides: LP_SPACE_HANDLE (waleed), LP_SPACE_API, LP_PUBLIC_SRC, LP_APPS_SRC, LP_WORKSPACE_SHOT.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import html
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

from PIL import Image

GEN_VERSION = "8"
W, H = 800, 500
QUALITY = 72

SITE = Path(__file__).resolve().parent.parent
PUB = SITE / "public"
THUMBS = PUB / "space" / "thumbs"
LIVE = PUB / "space" / "live"
FONTS = PUB / "space" / "fonts"
MANIFEST = THUMBS / "index.json"

LP = Path(os.environ.get("LP_ROOT", str(Path.home() / "Desktop/waleed_codes/lp")))
HANDLE = os.environ.get("LP_SPACE_HANDLE", "waleed")
API = os.environ.get("LP_SPACE_API", f"https://api.logicpacks.io/v1/web/space/{HANDLE}")
PUBLIC_SRC = Path(os.environ.get("LP_PUBLIC_SRC", str(LP / "spaces/_public")))
APPS_SRC = Path(os.environ.get("LP_APPS_SRC", str(LP / "logicpacks-waleed-packs-a/packs/waleed-a")))
WORKSPACE_ROOT = LP / "logicpacks-spaces-packs"
WORKSPACE_SHOT = Path(os.environ.get(
    "LP_WORKSPACE_SHOT", str(WORKSPACE_ROOT / "deployd/images/apps-packs/verify/out/logicpacks-code.png")))

PRIVATE_SPACE = "waleed-private"
APP_PACKS = {
    "chat-app": ("Chat app", "basic-templates"),
    "ecommerce-store": ("Ecommerce store", "basic-templates"),
    "pay-anywhere": ("Pay anywhere", "agentic-finance"),
    "agent-pay": ("Agent pay", "agentic-finance"),
    "ai-calling": ("AI calling", "native"),
}

IMG_EXT = {".png", ".jpg", ".jpeg", ".webp"}
DATA_EXT = [".csv", ".tsv", ".json", ".geojson", ".jsonl", ".ndjson", ".md", ".txt", ".db", ".sqlite"]
SENSITIVE_COL = re.compile(r"hash|secret|passw|key|nonce|salt|^prev$|signature|cookie|session", re.I)
# test-harness files: never a thumbnail source
SKIP_NAMES = {"checks.yaml", "checks.yml", "results.json", "EVIDENCE.md", "steps.json", "e2e.json", "flow.json",
              "scroll.json"}
SKIP_EXT = {".soc", ".loc", ".aux", ".log", ".bbl", ".blg", ".out", ".toc"}
STEP_KEYS = {"scroll", "expect", "click", "js", "name", "goto", "wait", "fill", "press", "type", "hover", "key",
             "select", "url", "viewport", "expect_text", "expect_count", "sleep", "screenshot", "assert"}
BAD = {"bad", "invalid", "leaky", "worse", "made", "untagged", "raw", "in", "fallback", "broken",
       "fail", "failed", "stale", "wrong", "expected"}
LIVE_CAP = 2 * 1024 * 1024
IMG_MIN_INK = 0.005   # an image with less than 0.5% non-background pixels is treated as empty
BLANK_INK = 0.0005    # a page/PDF render below this is blank
SPARSE_INK = 0.03     # below this, zoom into the content instead of showing a mostly empty page
BG, PANEL, MINT, LEAF, GREEN = "#05070d", "#0b1220", "#86efac", "#b6ffd0", "#22c55e"


# ---------- helpers ----------

def log(*a):
    print(*a, flush=True)


def sha_file(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def walk(d: Path):
    if not d.is_dir():
        return []
    out = []
    for r, ds, fs in os.walk(d):
        ds[:] = sorted(x for x in ds if not x.startswith(".") and x != "node_modules")
        for f in sorted(fs):
            if not f.startswith("."):
                out.append(Path(r) / f)
    return out


def tokens(rel: str) -> set[str]:
    stem = re.sub(r"\.[a-z0-9]+$", "", rel.lower())
    return {re.sub(r"\d+$", "", t) for t in re.split(r"[-_/.\s]+", stem) if t}


def where_rank(rel: str) -> int:
    if rel.startswith("outcome/out/"):
        return 0
    if rel.startswith("out/"):
        return 1
    if rel.startswith("outcome/fixtures/"):
        return 3
    if rel.startswith("code/") or "/code/" in rel:
        return 2
    return 2


def penalty(rel: str) -> int:
    return 1 if tokens(rel) & BAD else 0


def humanize(name: str) -> str:
    words = name.replace("_", "-").split("-")
    fix = {"ai": "AI", "pdf": "PDF", "csv": "CSV", "crm": "CRM", "erp": "ERP", "llm": "LLM", "rag": "RAG",
           "sso": "SSO", "rbac": "RBAC", "kpi": "KPI", "pnl": "P&L", "api": "API", "xr": "XR", "glb": "GLB",
           "oss": "OSS", "osm": "OSM", "ats": "ATS", "asr": "ASR", "wer": "WER", "sfx": "SFX", "ui": "UI",
           "r3f": "R3F", "pbr": "PBR", "tsp": "TSP", "dxf": "DXF", "bom": "BOM", "ar": "AR", "pypi": "PyPI",
           "webxr": "WebXR", "lora": "LoRA", "sbs": "SBS", "3d": "3D", "gcode": "G-code", "html": "HTML",
           "a11y": "a11y", "docx": "DOCX", "glb-draco": "GLB Draco", "kb": "KB", "dunning": "dunning"}
    out = [fix.get(w, w) for w in words]
    if out and out[0] == out[0].lower():
        out[0] = out[0][:1].upper() + out[0][1:]
    return " ".join(out)


def fit(img: Image.Image, mode: str = "auto") -> Image.Image:
    """16:10 at 800x500. Cover from the top when the shape is close; otherwise contain on navy."""
    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        base = Image.new("RGBA", img.size, PANEL)
        base.alpha_composite(img)
        img = base
    img = img.convert("RGB")
    w, h = img.size
    ar = w / h
    small = max(w, h) <= 512
    resample = Image.NEAREST if small and max(w, h) <= 256 else Image.LANCZOS
    if mode == "cover" or (mode == "auto" and 1.3 <= ar <= 2.0 and w >= 300):
        if ar >= W / H:
            nh = H
            nw = round(w * H / h)
            img = img.resize((nw, nh), resample)
            x = (nw - W) // 2
            return img.crop((x, 0, x + W, H))
        nw = W
        nh = round(h * W / w)
        img = img.resize((nw, nh), resample)
        return img.crop((0, 0, W, H))
    # contain
    pad = 28
    s = min((W - 2 * pad) / w, (H - 2 * pad) / h)
    if small:
        s = max(1, int(s)) if s >= 1 else s
    nw, nh = max(1, round(w * s)), max(1, round(h * s))
    img = img.resize((nw, nh), resample)
    canvas = Image.new("RGB", (W, H), PANEL)
    canvas.paste(img, ((W - nw) // 2, (H - nh) // 2))
    return canvas


def _mask(img: Image.Image):
    """Pixels that differ from the dominant (background) colour."""
    from PIL import ImageChops
    rgb = img.convert("RGB")
    small = rgb.resize((200, max(1, round(200 * rgb.height / rgb.width))))
    bg = max(small.getcolors(small.width * small.height))[1]
    diff = ImageChops.difference(rgb, Image.new("RGB", rgb.size, bg)).convert("L")
    return diff.point(lambda v: 255 if v > 14 else 0), bg


def ink(img: Image.Image) -> float:
    m, _ = _mask(img.resize((200, max(1, round(200 * img.height / img.width)))))
    return m.histogram()[255] / (m.width * m.height)


def zoom_to_content(img: Image.Image) -> Image.Image:
    """For a sparse render (little on a big plain page), crop a 16:10 window around what is there."""
    img = img.convert("RGB")
    m, _ = _mask(img)
    box = m.getbbox()
    if not box:
        return fit(img, "cover")
    x0, y0, x1, y1 = box
    iw, ih = img.size
    mg = round(iw * 0.03)
    cw = max(x1 - x0 + 2 * mg, iw * 0.25, (y1 - y0 + 2 * mg) * W / H)
    if cw <= iw * 0.55:
        ch = cw * H / W
        left = min(max(0, x0 - mg), iw - cw)
        top = min(max(0, y0 - mg), ih - ch)
    else:
        # content is spread out: take the 16:10 window (45% of the width) holding the most of it, topmost on ties
        import numpy as np
        cw = iw * 0.45
        ch = cw * H / W
        if ch > ih:
            return fit(img, "cover")
        sc = 160 / iw
        a = (np.asarray(m.resize((160, max(1, round(ih * sc))))) > 0).astype(np.int32)
        integ = np.pad(a.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
        ww, wh = max(1, round(cw * sc)), max(1, round(ch * sc))
        gh, gw = a.shape
        sums = (integ[wh:gh + 1, ww:gw + 1] - integ[:gh - wh + 1, ww:gw + 1]
                - integ[wh:gh + 1, :gw - ww + 1] + integ[:gh - wh + 1, :gw - ww + 1])
        ty, tx = np.unravel_index(np.argmax(sums), sums.shape)  # argmax returns the first (topmost, leftmost)
        ys, xs = np.nonzero(a[ty:ty + wh, tx:tx + ww])  # recentre on what the window holds
        bx0, bx1, by0, by1 = (tx + xs.min()) / sc, (tx + xs.max() + 1) / sc, (ty + ys.min()) / sc, (ty + ys.max() + 1) / sc
        # widen to the full extent of the lines in that band so no line is cut at the edge
        band = a[ty:ty + wh, :]
        cols = np.nonzero(band.any(0))[0]
        if cols.size:
            bx0, bx1 = min(bx0, cols.min() / sc), max(bx1, (cols.max() + 1) / sc)
            mg = round(iw * 0.03)
            cw2 = min(iw, max(cw, bx1 - bx0 + 2 * mg))
            if cw2 * H / W <= ih:
                cw, ch = cw2, cw2 * H / W
        left = min(max(0, (bx0 + bx1) / 2 - cw / 2), iw - cw)
        top = min(max(0, by0 - round(iw * 0.03)), ih - ch)
    return img.crop((round(left), round(top), round(left + cw), round(top + ch))).resize((W, H), Image.LANCZOS)


def save_webp(img: Image.Image, dest: Path):
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, "WEBP", quality=QUALITY, method=6)


# ---------- registry ----------

def load_registry(src: str | None):
    if src and os.path.exists(src):
        return json.load(open(src))
    req = urllib.request.Request(src or API, headers={"User-Agent": "pack-thumbs/1"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def read_pack_yaml(p: Path) -> dict:
    out = {}
    if not p.exists():
        return out
    for line in p.read_text(errors="replace").splitlines():
        m = re.match(r'^(name|version|category|summary|title):\s*(.*)$', line)
        if m:
            v = m.group(2).strip()
            if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
                v = v[1:-1]
            out[m.group(1)] = v
    return out


def evidence_line(pack: Path) -> str | None:
    ev = pack / "outcome" / "EVIDENCE.md"
    if not ev.exists():
        return None
    m = re.search(r"^## Version ([^:]+): (\d+ of \d+ recorded runs? passed)", ev.read_text(errors="replace"), re.M)
    return f"v{m.group(1)} · {m.group(2)}" if m else None


# ---------- candidate selection ----------

def is_harness(f: Path) -> bool:
    """A file that only holds check steps (click/expect/js lists), not a result."""
    if f.name in SKIP_NAMES or f.suffix.lower() in SKIP_EXT:
        return True
    if "fixtures" in f.parts or "fixture" in f.parts:   # test inputs, not what the pack made
        return True
    if f.suffix.lower() == ".json":
        try:
            d = json.loads(f.read_text(errors="replace"))
        except Exception:
            return False
        if isinstance(d, dict) and isinstance(d.get("steps"), list):
            d = d["steps"]
        if isinstance(d, list) and d and all(isinstance(x, dict) and set(x) <= STEP_KEYS for x in d):
            return True
    return False


def code_pages(pack: Path):
    """Demo HTML the pack builds in code/ (also tools/*/code/)."""
    dirs = [pack / "code"] + sorted((pack / "tools").glob("*/code"))
    out = []
    for d in dirs:
        for f in walk(d):
            if f.suffix.lower() in (".html", ".htm") and "compositions" not in f.parts:
                out.append((f, f.relative_to(pack).as_posix()))
    pref = {"index.html": 0, "demo.html": 1}
    out.sort(key=lambda x: (penalty(x[1]), pref.get(x[0].name, 2), x[1].count("/"), x[1]))
    return out


def db_table(f: Path):
    """The fullest table of a SQLite output: (table, columns, rows), sensitive-looking columns left out."""
    import sqlite3
    try:
        c = sqlite3.connect(f"file:{f}?mode=ro&immutable=1", uri=True)
        best = None
        for (t,) in c.execute("select name from sqlite_master where type='table' and name not like 'sqlite_%' order by rowid"):
            if SENSITIVE_COL.search(t):
                continue
            n = c.execute(f'select count(*) from "{t}"').fetchone()[0]
            if n and (best is None or n > best[1]):
                best = (t, n)
        if not best:
            return None
        cols = [r[1] for r in c.execute(f'pragma table_info("{best[0]}")') if not SENSITIVE_COL.search(r[1])]
        if not cols:
            return None
        qc = ", ".join(f'"{x}"' for x in cols)
        rows = [[("" if v is None else str(v)) for v in r] for r in c.execute(f'select {qc} from "{best[0]}" limit 7')]
        c.close()
        return best[0], cols, rows
    except Exception:
        return None


def candidates(pack: Path):
    files = walk(pack / "outcome") + walk(pack / "out")
    rels = [(f, f.relative_to(pack).as_posix()) for f in files]
    rels = [x for x in rels if not ({"fixtures", "fixture"} & set(x[0].relative_to(pack).parts))]   # test inputs, not what the pack made

    def key(item, extra=0):
        f, rel = item
        return (penalty(rel), where_rank(rel), extra, rel)

    imgs = []
    for f, rel in rels:
        if f.suffix.lower() in IMG_EXT and "/frames/" not in rel:
            try:
                with Image.open(f) as im:
                    w, h = im.size
            except Exception:
                continue
            imgs.append((penalty(rel), where_rank(rel), -min(w, 1600) * (1 if w >= h else 0.5), rel, f))
    imgs.sort()
    pages = sorted([x for x in rels if x[0].suffix.lower() in (".html", ".htm")], key=key)
    # outcome/out and out/ first, then demo HTML from code/, then outcome fixtures
    pages = [x for x in pages if where_rank(x[1]) < 2] + code_pages(pack) + [x for x in pages if where_rank(x[1]) >= 2]
    pdfs = sorted([x for x in rels if x[0].suffix.lower() == ".pdf"], key=key)
    data = []
    for f, rel in rels:
        ext = f.suffix.lower()
        # only what the pack produced as its result; fixtures are test inputs
        if "fixtures" in rel.split("/"):
            continue
        if ext in DATA_EXT and f.stat().st_size >= 20 and not is_harness(f):
            data.append((f, rel))
    data = [x for x in data if x[0].suffix.lower() not in (".db", ".sqlite") or db_table(x[0])]
    data.sort(key=lambda x: (penalty(x[1]), where_rank(x[1]), DATA_EXT.index(x[0].suffix.lower()),
                             -(db_table(x[0]) or ("", [], []))[2].__len__() if x[0].suffix.lower() in (".db", ".sqlite") else 0,
                             x[1]))
    return [(x[4], x[3]) for x in imgs], pages, pdfs, data


def source_hash(pack: Path, entry: dict, extra_files=()) -> str:
    h = hashlib.sha256()
    h.update(f"gen{GEN_VERSION}".encode())
    h.update(json.dumps(entry, sort_keys=True).encode())
    files = ([pack / "pack.yaml"] + walk(pack / "outcome") + walk(pack / "out")
             + [f for d in [pack / "code"] + sorted((pack / "tools").glob("*/code")) for f in walk(d)]
             + list(extra_files))
    for f in files:
        if f.exists() and f.is_file():
            try:
                rel = f.relative_to(pack).as_posix()
            except ValueError:
                rel = str(f)
            h.update(rel.encode() + b"\0" + sha_file(f).encode())
    return h.hexdigest()[:16]


# ---------- rendering ----------

class Renderer:
    def __init__(self):
        from playwright.sync_api import sync_playwright
        self._pw = sync_playwright().start()
        self.browser = self._pw.chromium.launch(args=["--allow-file-access-from-files"])  # ES modules from file://
        self.tmp = Path(tempfile.mkdtemp(prefix="pack-thumbs-"))

    def close(self):
        self.browser.close()
        self._pw.stop()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def shot(self, url: str, vw: int, vh: int, settle_ms: int = 700, scale: int = 1):
        ctx = self.browser.new_context(viewport={"width": vw, "height": vh}, device_scale_factor=scale,
                                       service_workers="block")
        blocked, local = [], []

        def handle(route):
            u = route.request.url
            if u.startswith("file:"):
                local.append(u)
                route.continue_()
            elif u.startswith(("data:", "blob:")):
                route.continue_()
            else:
                blocked.append(u)
                route.abort()

        ctx.route("**/*", handle)
        page = ctx.new_page()
        try:
            page.goto(url, wait_until="load", timeout=20000)
        except Exception as e:  # keep what loaded
            log("   load warning:", str(e).splitlines()[0][:120])
        page.wait_for_timeout(settle_ms)
        png = page.screenshot(type="png")
        ctx.close()
        return Image.open(io.BytesIO(png)), blocked, local

    def card(self, body_html: str, css: str = ""):
        doc = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: "Alexandria"; font-weight: 400 900; src: url("{(FONTS / 'alexandria.woff2').as_uri()}") format("woff2"); }}
@font-face {{ font-family: "IBM Plex Mono"; font-weight: 400; src: url("{(FONTS / 'plexmono-400.woff2').as_uri()}") format("woff2"); }}
@font-face {{ font-family: "IBM Plex Mono"; font-weight: 500; src: url("{(FONTS / 'plexmono-500.woff2').as_uri()}") format("woff2"); }}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: {BG}; color: #fff;
  font-family: "Alexandria", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }}
.mono {{ font-family: "IBM Plex Mono", ui-monospace, monospace; }}
{css}
</style></head><body>{body_html}</body></html>"""
        p = self.tmp / "card.html"
        p.write_text(doc)
        img, _, _ = self.shot(p.as_uri(), W, H, settle_ms=150)
        return img


DATA_CSS = f"""
.wrap {{ position: absolute; inset: 0; padding: 30px 34px 26px; display: flex; flex-direction: column; gap: 16px; }}
.top {{ display: flex; align-items: center; justify-content: space-between; gap: 20px; }}
.label {{ font: 500 17px "IBM Plex Mono", monospace; color: {MINT}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }}
.label::before {{ content: ""; display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: {GREEN}; margin-right: 11px; vertical-align: 2px; }}
.kind {{ font: 500 14px "IBM Plex Mono", monospace; color: rgba(234,243,255,.45); text-transform: uppercase; letter-spacing: .08em; flex: none; }}
.panel {{ flex: 1; min-height: 0; background: {PANEL}; border-radius: 14px; box-shadow: inset 0 0 0 1px rgba(134,239,172,.16); padding: 20px 24px; overflow: hidden; position: relative; }}
.panel::after {{ content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 46px; background: linear-gradient(transparent, {PANEL}); }}
pre {{ margin: 0; font: 400 18.5px/1.5 "IBM Plex Mono", monospace; color: #eaf3ff; white-space: pre; }}
pre .k {{ color: {MINT}; }} pre .s {{ color: #eaf3ff; }} pre .n {{ color: {LEAF}; }} pre .p {{ color: rgba(234,243,255,.4); }}
table {{ width: 100%; border-collapse: collapse; table-layout: fixed; font: 400 17.5px/1.3 "IBM Plex Mono", monospace; }}
th, td {{ text-align: left; padding: 9px 12px 9px 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }}
th {{ color: {MINT}; font-weight: 500; border-bottom: 1px solid rgba(134,239,172,.3); }}
td {{ color: #eaf3ff; border-bottom: 1px solid rgba(234,243,255,.07); }}
td.num {{ color: {LEAF}; }}
.md p {{ margin: 0 0 8px; font: 400 19px/1.45 "Alexandria", sans-serif; color: rgba(234,243,255,.86); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }}
.md p.h {{ font-weight: 700; color: #fff; font-size: 24px; letter-spacing: -.02em; margin: 2px 0 10px; }}
.md p.h2 {{ font-weight: 600; color: {MINT}; font-size: 20px; }}
.md p.li::before {{ content: "–  "; color: {GREEN}; }}
.md p.code {{ font-family: "IBM Plex Mono", monospace; font-size: 17px; color: {LEAF}; }}
.foot {{ font: 500 14px "IBM Plex Mono", monospace; color: rgba(234,243,255,.42); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }}
"""

TYPE_CSS = f"""
.wrap {{ position: absolute; inset: 0; padding: 40px 46px; display: flex; flex-direction: column; justify-content: space-between;
  background: {BG}; box-shadow: inset 0 0 0 1px rgba(134,239,172,.12); }}
.cat {{ font: 500 17px "IBM Plex Mono", monospace; color: {MINT}; letter-spacing: .02em; }}
.cat::before {{ content: ""; display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: {GREEN}; margin-right: 12px; vertical-align: 2px; }}
h1 {{ margin: 0 0 18px; font: 800 58px/1.0 "Alexandria", sans-serif; letter-spacing: -.045em; color: {MINT}; max-width: 15ch; }}
h1.long {{ font-size: 48px; }}
p.sum {{ margin: 0; font: 400 21px/1.42 "Alexandria", sans-serif; color: rgba(234,243,255,.78); max-width: 40ch;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }}
.ev {{ font: 400 15px "IBM Plex Mono", monospace; color: rgba(234,243,255,.5); }}
.ev b {{ color: {LEAF}; font-weight: 500; }}
"""


def esc(s) -> str:
    return html.escape(str(s), quote=False)


def json_highlight(text: str) -> str:
    out = []
    for line in text.splitlines():
        line = esc(line)
        line = re.sub(r'^(\s*)(&quot;|")(.*?)("|&quot;)(\s*:)', lambda m: f'{m.group(1)}<span class="k">"{m.group(3)}"</span><span class="p">:</span>', line)
        line = re.sub(r'(:\s*|^\s*)(-?\d[\d.eE+-]*|true|false|null)(,?)$', lambda m: f'{m.group(1)}<span class="n">{m.group(2)}</span>{m.group(3)}', line)
        out.append(line)
    return "\n".join(out)


def data_card_html(f: Path, rel: str, pack_name: str):
    ext = f.suffix.lower()
    raw = f.read_bytes()[:65536].decode("utf-8", errors="replace")
    kind = ext.lstrip(".")
    label = rel.removeprefix("outcome/")
    if ext in (".db", ".sqlite"):
        t, cols, body = db_table(f)
        label = f"{label} · {t}"
        kind = "sqlite"
        rows = [cols] + body
    elif ext in (".csv", ".tsv"):
        rows = list(csv.reader(io.StringIO(raw), delimiter="\t" if ext == ".tsv" else ","))[:8]
    if ext in (".db", ".sqlite", ".csv", ".tsv"):
        rows = [r for r in rows if any(c.strip() for c in r)]
        ncol = min(5, max(len(r) for r in rows)) if rows else 0
        head, body = rows[0], rows[1:8]
        num = re.compile(r"^-?[\d,.]+%?$")
        inner = "<table><thead><tr>" + "".join(f"<th>{esc(c)}</th>" for c in head[:ncol]) + "</tr></thead><tbody>"
        for r in body:
            inner += "<tr>" + "".join(
                f'<td class="{"num" if num.match(c.strip() or "x") else ""}">{esc(c)}</td>' for c in (r + [""] * ncol)[:ncol]) + "</tr>"
        inner += "</tbody></table>"
    elif ext in (".json", ".geojson"):
        try:
            text = json.dumps(json.loads(f.read_text(errors="replace")), indent=2, ensure_ascii=False)
        except Exception:
            text = raw
        lines = [l[:70] for l in text.splitlines()[:13]]
        inner = f"<pre>{json_highlight(chr(10).join(lines))}</pre>"
    elif ext in (".jsonl", ".ndjson"):
        lines = []
        for l in raw.splitlines():
            if l.strip():
                lines.append(l.strip()[:200])
            if len(lines) >= 9:
                break
        inner = "<pre>" + "\n".join(json_highlight(l) for l in lines) + "</pre>"
        inner = inner.replace("<pre>", '<pre style="font-size:16.5px;line-height:1.75">')
    elif ext == ".md":
        ps, in_code = [], False
        for l in raw.splitlines():
            if l.strip().startswith("```"):
                in_code = not in_code
                continue
            if not l.strip() or l.strip().startswith(("<!--", "---")) or re.match(r"^\s*\|?\s*:?-{3,}", l):
                continue
            if in_code:
                ps.append(f'<p class="code">{esc(l)}</p>')
            elif l.startswith("# "):
                ps.append(f'<p class="h">{esc(l[2:])}</p>')
            elif l.startswith("#"):
                ps.append(f'<p class="h2">{esc(l.lstrip("#").strip())}</p>')
            elif re.match(r"^\s*([-*]|\d+\.)\s", l):
                ps.append(f'<p class="li">{esc(re.sub(r"^\s*([-*]|\d+\.)\s+", "", l))}</p>')
            else:
                ps.append(f"<p>{esc(l.strip())}</p>")
            if len(ps) >= 10:
                break
        inner = '<div class="md">' + "".join(ps) + "</div>"
    else:
        lines = [l.rstrip()[:90] for l in raw.splitlines() if l.strip()][:12]
        inner = "<pre>" + esc("\n".join(lines)) + "</pre>"
    return f"""<div class="wrap"><div class="top"><div class="label">{esc(label)}</div><div class="kind">{esc(kind)}</div></div>
<div class="panel">{inner}</div><div class="foot">{esc(pack_name)} · tested output</div></div>"""


def type_card_html(title: str, summary: str, category: str, ev: str | None):
    cls = "long" if len(title) > 26 else ""
    evh = f'<div class="ev">{esc(ev.split(" · ")[0])} · <b>{esc(ev.split(" · ")[1])}</b></div>' if ev else '<div class="ev"></div>'
    return f"""<div class="wrap"><div class="cat">{esc(category)}</div>
<div><h1 class="{cls}">{esc(title)}</h1><p class="sum">{esc(summary)}</p></div>{evh}</div>"""


# ---------- live preview ----------

EXT_PATTERNS = [
    r"<(?:script|iframe|img|source|video|audio|embed|object|track|frame)\b[^>]*\s(?:src|data|poster)\s*=\s*[\"']?\s*(?:https?:)?//",
    r"<link\b[^>]*\shref\s*=\s*[\"']?\s*(?:https?:)?//",
    r"\ssrcset\s*=\s*[\"'][^\"']*(?:https?:)?//",
    r"url\(\s*[\"']?\s*(?:https?:)?//",
    r"@import\s+(?:url\()?\s*[\"']?(?:https?:)?//",
    r"\bfetch\(\s*[\"'`](?:https?:)?//",
    r"\bimport\s*(?:\(|[^;'\"]*\bfrom)\s*[\"'](?:https?:)?//",
    r"<script\b[^>]*importmap[^>]*>[^<]*(?:https?:)?//",
    r"\bimport\s*[\"'](?:https?:)?//",
    r"new\s+(?:WebSocket|EventSource|Worker)\(\s*[\"'`](?:wss?|https?):",
    r"XMLHttpRequest[\s\S]{0,200}open\(\s*[\"'][A-Z]+[\"']\s*,\s*[\"']https?:",
]


def needs_external(text: str) -> bool:
    return any(re.search(p, text, re.I) for p in EXT_PATTERNS)


def make_live(html_file: Path, local_urls: list[str], blocked: list[str], dest: Path) -> str | None:
    """Copy the page and the relative files it loaded. Returns a reason when no live preview is made."""
    if blocked:
        return f"requests {len(blocked)} external resource(s)"
    root = html_file.parent.resolve()
    files = {html_file.resolve()}
    from urllib.parse import urlparse, unquote
    for u in local_urls:
        p = Path(unquote(urlparse(u).path)).resolve()
        if p == html_file.resolve():
            continue
        if root not in p.parents:
            if str(p).startswith(str(FONTS)):
                continue
            return f"loads a file outside its folder ({p.name})"
        if p.is_file():
            files.add(p)
    total = sum(p.stat().st_size for p in files)
    if total > LIVE_CAP:
        return f"assets {total // 1024} KB over the 2 MB cap"
    for p in files:
        if p.suffix.lower() in (".html", ".htm", ".js", ".mjs", ".css", ".svg"):
            if needs_external(p.read_text(errors="replace")):
                return f"{p.name} references a third-party resource"
    if dest.exists():
        shutil.rmtree(dest)
    for p in files:
        out = dest / ("index.html" if p == html_file.resolve() else p.relative_to(root).as_posix())
        out.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(p, out)
    return None


# ---------- main ----------

def build_public(r: Renderer, space: str, entry: dict, pack: Path, out_webp: Path, live_dir: Path, notes: list):
    imgs, pages, pdfs, data = candidates(pack)
    name = entry["name"]
    for f, rel in imgs:
        im = Image.open(f)
        if ink(im.convert("RGB")) < IMG_MIN_INK:
            notes.append(f"{space}/{name}: {rel} is almost empty, skipped")
            continue
        save_webp(fit(im), out_webp)
        # a tested screenshot is the thumbnail; the pack's own self-contained HTML can still be the live preview
        for pf, prel in pages:
            _, blocked, local = r.shot(pf.resolve().as_uri(), 1280, 800)
            if not blocked and make_live(pf, local, blocked, live_dir) is None:
                return "image", rel, f"/space/live/{space}/{name}/index.html"
        return "image", rel, None
    for f, rel in pages:
        if re.search(r"\{\{\s*[A-Za-z_]", f.read_text(errors="replace")):
            notes.append(f"{space}/{name}: {rel} is an unfilled template, skipped")
            continue
        img, blocked, local = r.shot(f.resolve().as_uri(), 1280, 800, scale=2)
        img = img.convert("RGB")
        k = ink(img)
        if k < BLANK_INK:
            notes.append(f"{space}/{name}: {rel} renders blank, skipped")
            continue
        save_webp(zoom_to_content(img) if k < SPARSE_INK else img.resize((W, H), Image.LANCZOS), out_webp)
        why = make_live(f, local, blocked, live_dir)
        if why:
            notes.append(f"{space}/{name}: no live preview ({why})")
            if live_dir.exists():
                shutil.rmtree(live_dir)
            return "page", rel, None
        return "page", rel, f"/space/live/{space}/{name}/index.html"
    for f, rel in pdfs:  # first PDF that renders
        with tempfile.TemporaryDirectory() as td:
            if not shutil.which("pdftoppm"):
                break
            res = subprocess.run(["pdftoppm", "-f", "1", "-l", "1", "-r", "200", "-png", "-singlefile", str(f),
                                  str(Path(td) / "p")], capture_output=True)
            if res.returncode != 0 or not (Path(td) / "p.png").exists():
                notes.append(f"{space}/{name}: {rel} did not render as a PDF, skipped")
                continue
            im = Image.open(Path(td) / "p.png").convert("RGB")
            k = ink(im)
            if k < BLANK_INK:
                notes.append(f"{space}/{name}: {rel} page 1 is blank, skipped")
                continue
            save_webp(zoom_to_content(im) if k < SPARSE_INK else fit(im, "cover"), out_webp)
        return "pdf", rel, None
    if data:
        f, rel = data[0]
        save_webp(r.card(data_card_html(f, rel, name), DATA_CSS).convert("RGB"), out_webp)
        return "data", rel, None
    title = humanize(name)
    save_webp(r.card(type_card_html(title, entry.get("summary", ""), entry.get("category", ""), evidence_line(pack)),
                     TYPE_CSS).convert("RGB"), out_webp)
    return "type", None, None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--force", action="store_true", help="rebuild every pack")
    ap.add_argument("--only", action="append", default=[], help="key or substring (repeatable)")
    ap.add_argument("--registry", help="space JSON file or URL (default: the live API)")
    a = ap.parse_args()

    reg = load_registry(a.registry)
    jobs = []  # (key, space, entry, pack_dir, kind_hint)
    for sh in reg["shelves"]:
        for p in sh["packs"]:
            jobs.append((f"{sh['id']}/{p['name']}", sh["id"], p, PUBLIC_SRC / sh["id"] / p["name"], "public"))
    for name, (title, cat) in APP_PACKS.items():
        d = APPS_SRC / name
        y = read_pack_yaml(d / "pack.yaml")
        jobs.append((f"{PRIVATE_SPACE}/{name}", PRIVATE_SPACE,
                     {"name": name, "version": y.get("version"), "category": y.get("category", cat),
                      "summary": y.get("summary", "")}, d, "app"))
    jobs.append((f"{PRIVATE_SPACE}/logicpacks-code", PRIVATE_SPACE,
                 {"name": "logicpacks-code", "category": "workspace",
                  "summary": "LogicPacks Workspace: a browser coding workspace (T3 Code) for your agents and projects."},
                 None, "workspace"))

    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    new_manifest, notes, problems = {}, [], []
    r = None
    built = skipped = 0
    try:
        for key, space, entry, pack, hint in jobs:
            name = entry["name"]
            if a.only and not any(o in key for o in a.only):
                if key in manifest:
                    new_manifest[key] = manifest[key]
                continue
            out_webp = THUMBS / space / f"{name}.webp"
            live_dir = LIVE / space / name
            # pick the source
            if hint == "public":
                if not pack.is_dir():
                    problems.append(f"{key}: source folder missing")
                    pack = Path("/nonexistent")
                else:
                    yv = read_pack_yaml(pack / "pack.yaml").get("version")
                    if yv != entry.get("version"):
                        problems.append(f"{key}: pack.yaml version {yv} != registry {entry.get('version')}")
                h = source_hash(pack, entry)
            elif hint == "app":
                shots = [pack / "screenshot.png"] + sorted((pack / "outcome" / "shots").glob("*.png"))
                shots = [s for s in shots if s.exists()]
                h = source_hash(pack, entry, shots[:1])
            else:
                shots = [WORKSPACE_SHOT] if WORKSPACE_SHOT.exists() else []
                h = source_hash(Path("/nonexistent"), entry, shots)
            old = manifest.get(key)
            if (not a.force and old and old.get("hash") == h and out_webp.exists()
                    and (not old.get("live") or (live_dir / "index.html").exists())):
                new_manifest[key] = old
                skipped += 1
                continue
            if r is None:
                r = Renderer()
            log(f"-> {key}")
            if hint == "public":
                try:
                    kind, frm, live = build_public(r, space, entry, pack, out_webp, live_dir, notes)
                except Exception as e:
                    problems.append(f"{key}: failed ({type(e).__name__}: {str(e)[:120]}), kept old entry")
                    if old:
                        new_manifest[key] = old
                    continue
            elif shots:
                save_webp(fit(Image.open(shots[0]), "cover"), out_webp)
                kind, live = "app", None
                frm = (shots[0].relative_to(pack).as_posix() if hint == "app"
                       else shots[0].relative_to(WORKSPACE_ROOT).as_posix())
            else:
                save_webp(r.card(type_card_html(humanize(name), entry.get("summary", ""), entry.get("category", ""),
                                                None), TYPE_CSS).convert("RGB"), out_webp)
                kind, frm, live = "type", None, None
                problems.append(f"{key}: no screenshot found, typographic card")
            if not live and live_dir.exists():
                shutil.rmtree(live_dir)
            new_manifest[key] = {"thumb": f"/space/thumbs/{space}/{name}.webp", "kind": kind, "from": frm,
                                 "live": live, "hash": h}
            built += 1
    finally:
        if r:
            r.close()

    # drop thumbs/live previews of packs that left the space
    if not a.only:
        for key in set(manifest) - set(new_manifest):
            space, name = key.split("/", 1)
            (THUMBS / space / f"{name}.webp").unlink(missing_ok=True)
            shutil.rmtree(LIVE / space / name, ignore_errors=True)
    THUMBS.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(dict(sorted(new_manifest.items())), indent=1) + "\n")

    kinds = {}
    for v in new_manifest.values():
        kinds[v["kind"]] = kinds.get(v["kind"], 0) + 1
    log(f"\nbuilt {built}, unchanged {skipped}, total {len(new_manifest)}")
    log("kinds:", json.dumps(kinds), "| live previews:", sum(1 for v in new_manifest.values() if v["live"]))
    for n in problems + notes:
        log("  note:", n)


if __name__ == "__main__":
    sys.exit(main())
