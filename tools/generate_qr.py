#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Batllava Premium Resort — gjeneruesi i QR kodeve dhe kartelave për printim.

Për çdo vilë (1..20) krijon në "QR kodet/Villa NN/":
  - QR-Villa-NN.png / .svg                  QR i pastër (me logon në mes)
  - Kartela-Tavoline-Villa-NN.pdf / .png    kartelë tavoline A5 (palosje në mes)
  - Stiker-Kuzhine-Villa-NN.pdf / .png      stiker i rrumbullakët 90 mm për kuzhinën
dhe në "QR kodet/Per printim - te gjitha vilat/" dy PDF me të 20 vilat bashkë.

Adresa e faqes ndryshohet te tools/config.json ("base_url"), pastaj ekzekuto përsëri
(RIGJENERO-QR.bat). QR kodi i çdo vile = base_url + ?vila=NUMRI
"""
import base64, functools, http.server, io, json, math, pathlib, shutil, socketserver, subprocess, sys, tempfile, threading

import cv2
import numpy as np
import pymupdf
import segno
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "tools" / "config.json").read_text(encoding="utf-8"))
N_VILLAS = int(CFG.get("villas", 20))
OUT = ROOT / "QR kodet"
PRINT_DIR = ROOT / "tools" / "_print"          # fajllat e përkohshëm HTML
EMBLEM = ROOT / "website" / "assets" / "emblem-color.png"
DARK = "#0c2a33"
DARK_RGB = (12, 42, 51)


# ----------------------------------------------------------------- adresa
def villa_url(n):
    base = CFG["base_url"].strip()
    if "?" in base:
        return f"{base}&vila={n}"
    last = base.rstrip("/").rsplit("/", 1)[-1]
    if not base.endswith("/") and "." not in last:
        base += "/"
    return f"{base}?vila={n}"


# ----------------------------------------------------------------- QR
def qr_version():
    return max(segno.make(villa_url(n), error="q", micro=False).version for n in range(1, N_VILLAS + 1))


def qr_matrix(n, version):
    q = segno.make(villa_url(n), error="q", version=version, micro=False, boost_error=False)
    return [list(row) for row in q.matrix]


def rrect(x, y, w, h, r):
    return (f"M{x+r:g},{y:g}h{w-2*r:g}a{r:g},{r:g} 0 0 1 {r:g},{r:g}v{h-2*r:g}a{r:g},{r:g} 0 0 1 -{r:g},{r:g}"
            f"h-{w-2*r:g}a{r:g},{r:g} 0 0 1 -{r:g},-{r:g}v-{h-2*r:g}a{r:g},{r:g} 0 0 1 {r:g},-{r:g}z")


def in_finder(r, c, n):
    return (r < 8 and c < 8) or (r < 8 and c >= n - 8) or (r >= n - 8 and c < 8)


QUIET = 4
LOGO_R = 0.112      # rrezja e logos si pjesë e gjerësisë së QR-it
# Rrumbullakimi i "syve" të QR-it: i butë, që çdo skaner (iPhone, Android, kamera e vjetër) ta lexojë.
FR_O, FR_I, FR_C = 1.1, 0.55, 0.6


def emblem_data_uri():
    im = Image.open(EMBLEM).convert("RGBA")
    im.thumbnail((320, 320), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()


def qr_inner_svg(matrix, logo_href):
    """Përmbajtja SVG e QR-it në njësi 'module' (koordinata 0..n+2*QUIET)."""
    n = len(matrix); size = n + 2 * QUIET; cx = cy = size / 2
    R = LOGO_R * n
    parts = [f'<rect width="{size}" height="{size}" fill="#fff"/>', f'<g fill="{DARK}">']
    for r in range(n):
        for c in range(n):
            if not matrix[r][c] or in_finder(r, c, n):
                continue
            if math.hypot(c + QUIET + .5 - cx, r + QUIET + .5 - cy) < R + 0.95:
                continue
            parts.append(f'<rect x="{c+QUIET}" y="{r+QUIET}" width="1.02" height="1.02" rx=".34"/>')
    for (fr, fc) in ((0, 0), (0, n - 7), (n - 7, 0)):
        x, y = fc + QUIET, fr + QUIET
        parts.append(f'<path fill-rule="evenodd" d="{rrect(x, y, 7, 7, FR_O)} {rrect(x+1, y+1, 5, 5, FR_I)}"/>')
        parts.append(f'<path d="{rrect(x+2, y+2, 3, 3, FR_C)}"/>')
    parts.append("</g>")
    wi = 2 * R * 1.0; hi = wi * 388 / 510
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="{R+0.45:.3f}" fill="#fff"/>')
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="{R+0.45:.3f}" fill="none" stroke="#d9a35f" stroke-width=".14"/>')
    parts.append(f'<image href="{logo_href}" x="{cx-wi/2:.3f}" y="{cy-hi/2:.3f}" width="{wi:.3f}" height="{hi:.3f}"/>')
    return "".join(parts), size


def qr_svg_file(matrix):
    inner, size = qr_inner_svg(matrix, emblem_data_uri())
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size*10}" height="{size*10}">{inner}</svg>'


def qr_png(matrix, path, px_per_module=44):
    n = len(matrix); S = px_per_module; K = 3; SK = S * K
    size = (n + 2 * QUIET) * S
    mask = Image.new("L", (size * K, size * K), 0)
    d = ImageDraw.Draw(mask)
    cx = cy = (n + 2 * QUIET) / 2; R = LOGO_R * n
    for r in range(n):
        for c in range(n):
            if not matrix[r][c] or in_finder(r, c, n):
                continue
            if math.hypot(c + QUIET + .5 - cx, r + QUIET + .5 - cy) < R + 0.95:
                continue
            x0, y0 = (c + QUIET) * SK, (r + QUIET) * SK
            d.rounded_rectangle([x0, y0, x0 + SK * 1.02, y0 + SK * 1.02], radius=SK * .34, fill=255)
    for (fr, fc) in ((0, 0), (0, n - 7), (n - 7, 0)):
        x, y = (fc + QUIET) * SK, (fr + QUIET) * SK
        d.rounded_rectangle([x, y, x + 7 * SK, y + 7 * SK], radius=FR_O * SK, fill=255)
        d.rounded_rectangle([x + SK, y + SK, x + 6 * SK, y + 6 * SK], radius=FR_I * SK, fill=0)
        d.rounded_rectangle([x + 2 * SK, y + 2 * SK, x + 5 * SK, y + 5 * SK], radius=FR_C * SK, fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    im = Image.composite(Image.new("RGB", (size, size), DARK_RGB), Image.new("RGB", (size, size), "white"), mask)
    # logoja në mes
    em = Image.open(EMBLEM).convert("RGBA")
    wi = int(2 * R * S); hi = int(wi * em.height / em.width)
    em = em.resize((wi, hi), Image.LANCZOS)
    disc = Image.new("L", (size * 2, size * 2), 0)
    rr = (R + 0.45) * S * 2
    ImageDraw.Draw(disc).ellipse([size - rr, size - rr, size + rr, size + rr], fill=255)
    disc = disc.resize((size, size), Image.LANCZOS)
    im.paste((255, 255, 255), (0, 0), disc)
    im.paste(em, (size // 2 - wi // 2, size // 2 - hi // 2), em)
    im.save(path, optimize=True, dpi=(300, 300))


# ----------------------------------------------------------------- HTML për printim
FONTS_CSS = """
@font-face{font-family:'Newsreader';font-style:normal;font-weight:400 700;src:url(/website/assets/fonts/newsreader-normal.woff2) format('woff2')}
@font-face{font-family:'Newsreader';font-style:italic;font-weight:400 700;src:url(/website/assets/fonts/newsreader-italic.woff2) format('woff2')}
@font-face{font-family:'Pinyon Script';font-style:normal;font-weight:400;src:url(/website/assets/fonts/pinyon-script.woff2) format('woff2')}
"""

TENT_CSS = FONTS_CSS + """
@page{size:210mm 148mm;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:'Newsreader',Georgia,serif;color:#14302d;font-variant-numeric:lining-nums}
.page{position:relative;width:210mm;height:148mm;overflow:hidden;break-after:page;page-break-after:always;background:#fff}
.page:last-child{break-after:auto;page-break-after:auto}
.panel{position:absolute;top:0;width:105mm;height:148mm}
.panel.a{left:0;transform:rotate(180deg)}
.panel.b{left:105mm}
.fold{position:absolute;left:104.85mm;top:0;bottom:0;border-left:.25mm dashed #b3c1bc}
.card{position:absolute;left:6mm;top:6mm;width:93mm;height:136mm;border-radius:5mm;background:#fff;overflow:hidden;border:.3mm solid #c6d3ce}
.art{position:absolute;left:0;top:0;width:93mm;height:56mm}
.art svg{display:block;width:100%;height:100%}
.logo{position:absolute;left:50%;top:3.4mm;width:19mm;transform:translateX(-50%);filter:drop-shadow(0 .3mm .8mm rgba(0,0,0,.35))}
.tag{position:absolute;left:50%;top:43mm;width:23.5mm;transform:translateX(-50%)}
.tag svg{display:block;width:100%;height:auto}
.qr{position:absolute;left:50%;top:69.2mm;width:42mm;height:42mm;transform:translateX(-50%)}
.qr svg{display:block;width:100%;height:100%}
.title{position:absolute;left:0;right:0;top:111.4mm;text-align:center;font-family:'Pinyon Script',cursive;font-size:17pt;line-height:1;color:#1d3a6b}
.steps{position:absolute;left:4mm;right:4mm;top:120.6mm;display:flex;justify-content:space-between;gap:1.5mm}
.step{display:flex;align-items:center;gap:1.4mm;width:29mm}
.step i{flex:none;width:4.4mm;height:4.4mm;border-radius:50%;background:#0f2e2a;color:#ffe2ae;font-style:normal;font-weight:700;font-size:7pt;line-height:4.4mm;text-align:center}
.step b{display:block;white-space:nowrap;font-size:7pt;line-height:1.12;font-weight:600;color:#14302d}
.step span{display:block;white-space:nowrap;font-size:6.2pt;line-height:1.1;font-style:italic;color:#56706c}
.foot{position:absolute;left:0;right:0;top:130.4mm;text-align:center;font-size:6.6pt;line-height:1;color:#56706c;letter-spacing:.01em}
.foot b{color:#14302d;font-weight:600}
"""

STICKER_CSS = FONTS_CSS + """
@page{size:100mm 100mm;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{position:relative;width:100mm;height:100mm;overflow:hidden;break-after:page;page-break-after:always;background:#fff}
.page:last-child{break-after:auto;page-break-after:auto}
.page svg{display:block;width:100mm;height:100mm}
"""


def tent_html(rows, site_display, phone):
    panel = lambda n, cls, qr: f"""
  <div class="panel {cls}"><div class="card">
    <div class="art" data-scene="{n}"></div>
    <img class="logo" src="/website/assets/logo-white.png" alt="">
    <div class="tag" data-tag="{n}"></div>
    <div class="qr">{qr}</div>
    <div class="title">Skano dhe porosit</div>
    <div class="steps">
      <div class="step"><i>1</i><div><b>Skano</b><span>Scan</span></div></div>
      <div class="step"><i>2</i><div><b>Zgjidh pjatat</b><span>Choose</span></div></div>
      <div class="step"><i>3</i><div><b>Dërgo porosinë</b><span>WhatsApp · Viber</span></div></div>
    </div>
    <div class="foot"><b>{phone}</b> &nbsp;·&nbsp; {site_display}</div>
  </div></div>"""
    pages = "".join(f'<section class="page" id="v{n}">{panel(n, "a", qr)}{panel(n, "b", qr)}<div class="fold"></div></section>' for n, qr in rows)
    js = """
document.querySelectorAll('[data-scene]').forEach(function(e){var n=+e.dataset.scene;e.innerHTML=BatllavaScene.render(n,{H:241,uid:'a'+Math.random().toString(36).slice(2,7)});});
document.querySelectorAll('[data-tag]').forEach(function(e){var n=+e.dataset.tag;e.innerHTML=BatllavaScene.tag(n,{uid:'t'+Math.random().toString(36).slice(2,7)});});
document.fonts.ready.then(function(){document.body.setAttribute('data-ready','1')});
"""
    return f'<!doctype html><html lang="sq"><head><meta charset="utf-8"><title>Kartela tavoline</title><style>{TENT_CSS}</style></head><body>{pages}<script src="/website/js/scene.js"></script><script>{js}</script></body></html>'


def sticker_svg(n, qr_inner, qr_size, site_display, phone, uid):
    # rrethi 90 mm në faqe 100 mm; qendra (50,50)
    qr_mm = 45.0
    qx = 50 - qr_mm / 2
    top_r, bot_r = 38.9, 41.6
    two = n >= 10
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100mm" height="100mm">
<defs>
  <path id="{uid}t" d="M {50-top_r},50 A {top_r},{top_r} 0 0 1 {50+top_r},50"/>
  <path id="{uid}b" d="M {50-bot_r},50 A {bot_r},{bot_r} 0 0 0 {50+bot_r},50"/>
  <radialGradient id="{uid}g" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#19463f"/><stop offset="1" stop-color="#0a2420"/></radialGradient>
  <linearGradient id="{uid}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2ae"/><stop offset="1" stop-color="#d9a35f"/></linearGradient>
  <clipPath id="{uid}c"><circle cx="50" cy="50" r="33.8"/></clipPath>
</defs>
<circle cx="50" cy="50" r="45" fill="url(#{uid}g)"/>
<circle cx="50" cy="50" r="43.9" fill="none" stroke="url(#{uid}e)" stroke-width=".38"/>
<circle cx="50" cy="50" r="34.9" fill="none" stroke="url(#{uid}e)" stroke-width=".38"/>
<circle cx="50" cy="50" r="33.8" fill="#fff"/>
<g clip-path="url(#{uid}c)"><svg x="{qx}" y="{qx}" width="{qr_mm}" height="{qr_mm}" viewBox="0 0 {qr_size} {qr_size}">{qr_inner}</svg></g>
<text font-family="Newsreader,Georgia,serif" font-style="italic" font-weight="600" font-size="4.5" fill="#ffe2ae" letter-spacing=".25" text-anchor="middle"><textPath href="#{uid}t" startOffset="50%">Batllava Premium Resort</textPath></text>
<text font-family="Newsreader,Georgia,serif" font-weight="600" fill="#fff8ec" text-anchor="middle" style="font-variant-numeric:lining-nums"><textPath href="#{uid}b" startOffset="50%"><tspan font-size="5.6" font-style="italic" fill="#ffe2ae">Villa </tspan><tspan font-size="6.6" font-weight="700">{n}</tspan><tspan font-size="3.7" font-style="italic" font-weight="500" fill="#d8e8e4">  ·  skano dhe porosit</tspan></textPath></text>
<g fill="none" stroke="#ffe2ae" stroke-width=".55" stroke-linejoin="round" stroke-linecap="round">
  <path d="M 5.1,52.2 L 7.3,47.1 L 9.5,52.2 Z"/><path d="M 90.5,52.2 L 92.7,47.1 L 94.9,52.2 Z"/>
</g>
</svg>"""


def sticker_html(rows, site_display, phone, logo_href):
    pages = ""
    for n, matrix in rows:
        inner, size = qr_inner_svg(matrix, logo_href)
        pages += f'<section class="page" id="v{n}">{sticker_svg(n, inner, size, site_display, phone, f"s{n}")}</section>'
    return f'<!doctype html><html lang="sq"><head><meta charset="utf-8"><title>Stiker kuzhine</title><style>{STICKER_CSS}</style></head><body>{pages}<script>document.fonts.ready.then(function(){{document.body.setAttribute("data-ready","1")}})</script></body></html>'


# ----------------------------------------------------------------- Edge / Chrome
def find_browser():
    for p in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"):
        if pathlib.Path(p).exists():
            return p
    sys.exit("Nuk u gjet Microsoft Edge ose Google Chrome (duhet për të krijuar PDF-të).")


def serve_root():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a, **k): pass
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


def print_pdf(browser, url, pdf_path):
    profile = tempfile.mkdtemp(prefix="batllava-pdf-")
    try:
        cmd = [browser, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--hide-scrollbars",
               f"--user-data-dir={profile}", "--virtual-time-budget=20000", f"--print-to-pdf={pdf_path}", url]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=240)
    finally:
        shutil.rmtree(profile, ignore_errors=True)
    if not pathlib.Path(pdf_path).exists():
        sys.exit("Shfletuesi nuk krijoi PDF-në: " + str(pdf_path))


# ----------------------------------------------------------------- kontrolli i QR-ve
try:
    import zxingcpp                      # motori i ngjashëm me skanerët e telefonave
except Exception:                        # pragmatike: opsional
    zxingcpp = None


def decode_all(img_bgr):
    """Kthen {'zxing': tekst, 'opencv': tekst} — dekoduesit e disponueshëm."""
    out = {}
    if zxingcpp is not None:
        gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
        res = zxingcpp.read_barcodes(gray)
        out["zxing"] = res[0].text if res else ""
    det = cv2.QRCodeDetector()
    txt = ""
    for scale in (1.0, 0.7, 1.4):
        im = img_bgr if scale == 1.0 else cv2.resize(img_bgr, None, fx=scale, fy=scale,
                                                     interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
        txt, _, _ = det.detectAndDecode(im)
        if txt:
            break
    out["opencv"] = txt
    return out


def pix_to_bgr(pix):
    a = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, pix.n)
    return cv2.cvtColor(a[:, :, :3].copy(), cv2.COLOR_RGB2BGR)


def main():
    print("Adresa bazë:", CFG["base_url"])
    version = qr_version()
    print(f"QR version {version} ({17 + 4*version} module), korrigjim Q")
    rows = [(n, qr_matrix(n, version)) for n in range(1, N_VILLAS + 1)]

    if OUT.exists():
        for child in OUT.iterdir():
            if child.is_dir() and (child.name.startswith("Villa ") or child.name.startswith("Per printim")):
                shutil.rmtree(child)
    OUT.mkdir(exist_ok=True)
    PRINT_DIR.mkdir(parents=True, exist_ok=True)

    site, phone = CFG["site_display"], CFG["phone_display"]
    qr_only = [(n, qr_inner_svg(m, "/website/assets/emblem-color.png")[0]) for n, m in rows]
    qr_size = len(rows[0][1]) + 2 * QUIET
    (PRINT_DIR / "tent.html").write_text(
        tent_html([(n, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {qr_size} {qr_size}">{inner}</svg>') for n, inner in qr_only], site, phone),
        encoding="utf-8")
    (PRINT_DIR / "sticker.html").write_text(sticker_html(rows, site, phone, "/website/assets/emblem-color.png"), encoding="utf-8")

    browser = find_browser()
    srv, port = serve_root()
    all_dir = OUT / "Per printim - te gjitha vilat"
    all_dir.mkdir(parents=True, exist_ok=True)
    pdf_tent = all_dir / f"Kartela-Tavoline-Villa-01-{N_VILLAS:02d}.pdf"
    pdf_stk = all_dir / f"Stiker-Kuzhine-Villa-01-{N_VILLAS:02d}.pdf"
    print("Po krijoj PDF-të (mund të zgjasë një minutë)…")
    print_pdf(browser, f"http://127.0.0.1:{port}/tools/_print/tent.html", pdf_tent)
    print_pdf(browser, f"http://127.0.0.1:{port}/tools/_print/sticker.html", pdf_stk)
    srv.shutdown()

    tent, stk = pymupdf.open(pdf_tent), pymupdf.open(pdf_stk)
    if len(tent) != N_VILLAS or len(stk) != N_VILLAS:
        sys.exit(f"Numër i gabuar faqesh: tent={len(tent)} stiker={len(stk)} (pritej {N_VILLAS})")

    bad, warn = [], []
    for i, (n, matrix) in enumerate(rows):
        folder = OUT / f"Villa {n:02d}"
        folder.mkdir(parents=True, exist_ok=True)
        qr_png(matrix, folder / f"QR-Villa-{n:02d}.png")
        (folder / f"QR-Villa-{n:02d}.svg").write_text(qr_svg_file(matrix), encoding="utf-8")
        for src, name in ((tent, "Kartela-Tavoline"), (stk, "Stiker-Kuzhine")):
            one = pymupdf.open(); one.insert_pdf(src, from_page=i, to_page=i)
            one.save(folder / f"{name}-Villa-{n:02d}.pdf"); one.close()
            pix = src[i].get_pixmap(dpi=200)
            pix.save(str(folder / f"{name}-Villa-{n:02d}.png"))
        # verifikimi: dekodo QR-të nga printimi përfundimtar
        want = villa_url(n)
        img = pix_to_bgr(tent[i].get_pixmap(dpi=300))
        h, w = img.shape[:2]
        left, right = cv2.rotate(img[:, : w // 2], cv2.ROTATE_180), img[:, w // 2:]
        checks = {"tavoline-A": decode_all(left), "tavoline-B": decode_all(right),
                  "stiker": decode_all(pix_to_bgr(stk[i].get_pixmap(dpi=300))),
                  "png": decode_all(cv2.imread(str(folder / f"QR-Villa-{n:02d}.png")))}
        # ZXing = motori i skanerëve të telefonave (kryesor). OpenCV është më i ngurtë: vetëm paralajmërim.
        strict = "zxing" if zxingcpp is not None else "opencv"
        fails = {k: v for k, v in checks.items() if v.get(strict) != want}
        soft = [k for k, v in checks.items() if v.get("opencv") != want]
        status = "OK   " if not fails else "GABIM"
        if fails:
            bad.append((n, fails))
        if soft and not fails:
            warn.append((n, soft))
        print(f"  Villa {n:02d}  {status}  {want}")
    tent.close(); stk.close()

    shutil.rmtree(PRINT_DIR, ignore_errors=True)
    if bad:
        print("\nKUJDES: këto QR nuk u dekoduan siç duhej:")
        for n, fails in bad:
            print("  Villa", n, fails)
        sys.exit(1)
    dec = "ZXing" if zxingcpp is not None else "OpenCV"
    print(f"\nGATI. {N_VILLAS} vila; çdo QR u dekodua saktë ({dec}) nga PDF-ja e printimit. Dosja: {OUT}")
    if warn:
        print("Shënim (jo gabim): OpenCV, dekodues më i ngurtë, nuk e lexoi:", "; ".join(f"Villa {n} {', '.join(k)}" for n, k in warn))


if __name__ == "__main__":
    main()
