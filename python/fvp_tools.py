#!/usr/bin/env python3
"""FV Pack Studio - Python helpers (original code, standard library only).

Usage:
  python fvp_tools.py dieline --type rsc --L 200 --W 120 --H 150 --out box
  python fvp_tools.py impose --w 200 --h 120 --sheet 700x1000 --gutter 4 --margin 10
  python fvp_tools.py cost --w 200 --h 120 --sheet 700x1000 --qty 5000 --sheet-price 8.5

dieline writes box.svg and box.dxf (CUT layer red, CREASE layer blue).
All sizes in millimetres.
"""
import argparse, math


def flap(x1, x2, y, h, d, cham, slot):
    a, b, e = x1 + slot / 2, x2 - slot / 2, y + d * h
    return [(a, y), (a + cham, e), (b - cham, e), (b, y)]


def build(kind, L, W, H, glue=25, slot=6, tuck=18, thick=0):
    """Same closed-contour geometry as the panel (extension/js/geometry.js)."""
    t = max(0.0, thick)
    L, W, H = max(L, 10) + t, max(W, 10) + t, max(H, 10)
    glue = max(5, min(glue, L, W))
    s = min(max(slot, t), min(L, W) / 2)
    xs = [0, glue, glue + L, glue + L + W, glue + 2 * L + W, glue + 2 * L + 2 * W]
    lid = kind in ("tuck", "rte")
    dust = min(W * .6, W + tuck - 2)
    top = bot = [0, 0, 0, 0]
    if kind in ("rsc", "hsc"):
        top = [W / 2] * 4
        bot = top if kind == "rsc" else [0] * 4
    elif kind == "fol":
        top = bot = [W, W / 2, W, W / 2]
    ltop = lbot = 0
    if lid:
        top = bot = [0, dust, 0, dust]
        ltop, lbot = 3, (1 if kind == "rte" else 3)
    T = max(top + [W + tuck if ltop else 0])
    B = max(bot + [W + tuck if lbot else 0])
    yt, yb = T, T + H
    c = min(10, H / 4)
    rl = min(1.5, c / 2)
    creases = []

    def feat(k, d, h, is_lid, y0):
        a, b = xs[k] + s / 2, xs[k + 1] - s / 2
        if is_lid:
            yl, yk = y0 + d * W, y0 + d * (W + tuck)
            pts = [(a, y0), (a, yl), (a + 4, yk), (b - 4, yk), (b, yl), (b, y0)]
            creases.append([(a, yl), (b, yl)])
        else:
            ch = 0 if kind in ("rsc", "hsc", "fol") else 5
            e = y0 + d * h
            pts = [(a, y0), (a + ch, e), (b - ch, e), (b, y0)]
        creases.append([(a, y0), (b, y0)])
        return pts

    out = [(glue, yt)]
    for k in range(1, 5):
        if ltop == k:
            out += feat(k, -1, 0, True, yt)
        elif top[k - 1] > 0:
            out += feat(k, -1, top[k - 1], False, yt)
    out += [(xs[5], yt), (xs[5], yb)]
    for k in range(4, 0, -1):
        if lbot == k:
            out += feat(k, 1, 0, True, yb)[::-1]
        elif bot[k - 1] > 0:
            out += feat(k, 1, bot[k - 1], False, yb)[::-1]
    out += [(glue, yb), (glue, yb - rl), (0, yb - c), (0, yt + c), (glue, yt + rl), (glue, yt)]
    for i in range(1, 5):
        creases.append([(xs[i], yt + rl if i == 1 else yt), (xs[i], yb - rl if i == 1 else yb)])
    return xs[5], T + H + B, [out], creases


def write_svg(path, w, h, cuts, creases):
    pl = lambda pts, col, dash: '<polyline fill="none" stroke="%s" stroke-width="0.3"%s points="%s"/>' % (
        col, ' stroke-dasharray="4 3"' if dash else "", " ".join("%.3f,%.3f" % p for p in pts))
    body = "".join(pl(c, "#ff00ff", 0) for c in cuts) + "".join(pl(c, "#00ffff", 1) for c in creases)
    open(path, "w").write('<svg xmlns="http://www.w3.org/2000/svg" width="%gmm" height="%gmm" viewBox="0 0 %g %g">%s</svg>' % (w, h, w, h, body))


def write_dxf(path, w, h, cuts, creases):
    o = ["0", "SECTION", "2", "ENTITIES"]
    for lay, col, group in (("CUT", 1, cuts), ("CREASE", 5, creases)):
        for pts in group:
            for p, q in zip(pts, pts[1:]):
                o += ["0", "LINE", "8", lay, "62", str(col), "10", "%.3f" % p[0], "20", "%.3f" % (h - p[1]), "11", "%.3f" % q[0], "21", "%.3f" % (h - q[1])]
    o += ["0", "ENDSEC", "0", "EOF"]
    open(path, "w").write("\n".join(o))


def impose(w, h, sw, sh, gutter, margin, allow_rot=True):
    def fit(a, b):
        return max(0, int((sw - 2 * margin + gutter) // (a + gutter))), max(0, int((sh - 2 * margin + gutter) // (b + gutter)))
    c1, r1 = fit(w, h)
    c2, r2 = fit(h, w)
    rot = allow_rot and c2 * r2 > c1 * r1
    c, r = (c2, r2) if rot else (c1, r1)
    cw, ch = (h, w) if rot else (w, h)
    waste = 100 * (1 - c * r * cw * ch / (sw * sh)) if c * r else 100
    return {"cols": c, "rows": r, "total": c * r, "rotated": rot, "waste_pct": round(waste, 1)}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    d = sub.add_parser("dieline")
    d.add_argument("--type", choices=["rsc", "fol", "hsc", "tuck", "rte", "sleeve"], default="rsc")
    for k, v in (("L", 200), ("W", 120), ("H", 150), ("glue", 25), ("slot", 6), ("tuck", 18), ("thick", 0)):
        d.add_argument("--" + k, type=float, default=v)
    d.add_argument("--out", default="dieline")
    for name in ("impose", "cost"):
        s = sub.add_parser(name)
        s.add_argument("--w", type=float, required=True)
        s.add_argument("--h", type=float, required=True)
        s.add_argument("--sheet", default="700x1000")
        s.add_argument("--gutter", type=float, default=4)
        s.add_argument("--margin", type=float, default=10)
        if name == "cost":
            s.add_argument("--qty", type=int, required=True)
            s.add_argument("--sheet-price", type=float, required=True)
            s.add_argument("--spoilage", type=float, default=5, help="percent extra sheets")
    a = ap.parse_args()
    if a.cmd == "dieline":
        w, h, cuts, cre = build(a.type, a.L, a.W, a.H, a.glue, a.slot, a.tuck, a.thick)
        write_svg(a.out + ".svg", w, h, cuts, cre)
        write_dxf(a.out + ".dxf", w, h, cuts, cre)
        print("Dieline %.1f x %.1f mm -> %s.svg, %s.dxf" % (w, h, a.out, a.out))
        return
    sw, sh = [float(x) for x in a.sheet.lower().split("x")]
    r = impose(a.w, a.h, sw, sh, a.gutter, a.margin)
    print(r)
    if a.cmd == "cost" and r["total"]:
        sheets = math.ceil(a.qty / r["total"] * (1 + a.spoilage / 100))
        print("Sheets: %d  Paper cost: %.2f  Per piece: %.4f" % (sheets, sheets * a.sheet_price, sheets * a.sheet_price / a.qty))


if __name__ == "__main__":
    main()
