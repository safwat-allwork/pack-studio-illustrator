/* FV Pack Studio v1.8 batch 10 - generic window cutout on every style, dieline info (lengths and area), polygonal / triangular prism boxes, sphere net.
   Original code, ES5. Window sizes are taken from the panel the program finds, not from any website. Paper proof first. */
(function (root) {
  var G = root.FVGeo; if (!G || !G._b2) throw new Error('FVGeo/batch2 missing');
  var B = G._b2, prev = G.build, P = B.P, wrap = B.wrap, r1 = B.r1;
  function cl(pts) { var o = pts.slice(); o.push(o[0].slice()); return o; }
  function ell(cx, cy, rx, ry, n) { var pts = [], i; for (i = 0; i < n; i++) { var a = 2 * Math.PI * i / n; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return cl(pts); }
  function heart(cx, cy, w, h) { var pts = [], i, n = 48; for (i = 0; i < n; i++) { var t = 2 * Math.PI * i / n, x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); pts.push([cx + x * w / 34, cy - (y + 3) * h / 30]); } return cl(pts); }
  function star(cx, cy, w, h) { var pts = [], i; for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + Math.PI * i / 5, k = i % 2 ? 0.45 : 1; pts.push([cx + k * Math.cos(a) * w / 2, cy + k * Math.sin(a) * h / 2]); } return cl(pts); }
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); var o = [], k, a, cs = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
    for (k = 0; k < 4; k++) for (a = 0; a <= 4; a++) { var t = (cs[k][2] + 90 * a / 4) * Math.PI / 180; o.push([cs[k][0] + r * Math.cos(t), cs[k][1] + r * Math.sin(t)]); }
    return cl(o);
  }
  /* window outline, centred at cx,cy with size w,h (mm). y down. */
  function winShape(kind, cx, cy, w, h) {
    var x = cx - w / 2, y = cy - h / 2, i, pts;
    switch (kind) {
      case 'rect': return cl([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
      case 'round': return rr(x, y, w, h, Math.min(w, h) * 0.18);
      case 'oval': return ell(cx, cy, w / 2, h / 2, 48);
      case 'circle': { var d = Math.min(w, h); return ell(cx, cy, d / 2, d / 2, 48); }
      case 'arch': { pts = [[x, y + h], [x, y + w / 2]]; for (i = 1; i < 16; i++) { var a = Math.PI + Math.PI * i / 16; pts.push([cx + w / 2 * Math.cos(a), y + w / 2 + w / 2 * Math.sin(a)]); } pts.push([x + w, y + w / 2], [x + w, y + h]); return cl(pts); }
      case 'hex': return cl([[x + w * 0.25, y], [x + w * 0.75, y], [x + w, cy], [x + w * 0.75, y + h], [x + w * 0.25, y + h], [x, cy]]);
      case 'diamond': return cl([[cx, y], [x + w, cy], [cx, y + h], [x, cy]]);
      case 'heart': return heart(cx, cy, w, h);
      case 'star': return star(cx, cy, w, h);
      case 'house': return cl([[cx, y], [x + w, y + h * 0.35], [x + w, y + h], [x, y + h], [x, y + h * 0.35]]);
      case 'cross': { var a2 = w / 3, b2 = h / 3; return cl([[x + a2, y], [x + 2 * a2, y], [x + 2 * a2, y + b2], [x + w, y + b2], [x + w, y + 2 * b2], [x + 2 * a2, y + 2 * b2], [x + 2 * a2, y + h], [x + a2, y + h], [x + a2, y + 2 * b2], [x, y + 2 * b2], [x, y + b2], [x + a2, y + b2]]); }
      default: return null;
    }
  }
  function inside(pt, poly) { var c = false, i, j; for (i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j]; if (((a[1] > pt[1]) !== (b[1] > pt[1])) && (pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0])) c = !c; } return c; }
  function polyBox(poly) { var b = [1e9, 1e9, -1e9, -1e9]; poly.forEach(function (q) { if (q[0] < b[0]) b[0] = q[0]; if (q[1] < b[1]) b[1] = q[1]; if (q[0] > b[2]) b[2] = q[0]; if (q[1] > b[3]) b[3] = q[1]; }); return b; }
  function cluster(v) { v.sort(function (a, b) { return a - b; }); var o = []; v.forEach(function (x) { if (!o.length || x - o[o.length - 1] > 0.8) o.push(x); }); return o; }
  function polyArea(p) { var a = 0, i; for (i = 0; i < p.length - 1; i++) a += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]; return Math.abs(a) / 2; }
  /* find the panel: front L panel of a closure carton, else the biggest crease-bounded cell inside the outline and clear of holes */
  function findPanel(r) {
    var xs = [], ys = [], i, k, main = null, ma = -1, vs = [], hs = [];
    function covers(list, pos, lo, hi) { var iv = [], j, cur = lo; for (j = 0; j < list.length; j++) if (Math.abs(list[j][0] - pos) < 0.8) iv.push([list[j][1], list[j][2]]); iv.sort(function (p, q) { return p[0] - q[0]; }); for (j = 0; j < iv.length; j++) { if (iv[j][0] <= cur + 8) { if (iv[j][1] > cur) cur = iv[j][1]; } } return cur >= hi - 0.8; }
    r.creases.forEach(function (c) { for (i = 0; i < c.length - 1; i++) { var a = c[i], b = c[i + 1]; if (Math.abs(a[0] - b[0]) < 0.01) { xs.push(a[0]); vs.push([a[0], Math.min(a[1], b[1]), Math.max(a[1], b[1])]); } else if (Math.abs(a[1] - b[1]) < 0.01) { ys.push(a[1]); hs.push([a[1], Math.min(a[0], b[0]), Math.max(a[0], b[0])]); } } });
    r.cuts.forEach(function (c) { var ar = polyArea(c); if (ar > ma) { ma = ar; main = c; } });
    if (!main) return null;
    var bb = polyBox(main); xs = cluster(xs); ys = cluster(ys); if (xs.length < 2) xs = cluster(xs.concat([bb[0], bb[2]])); if (ys.length < 2) ys = cluster(ys.concat([bb[1], bb[3]]));
    var best = null, ba = 0;
    for (i = 0; i < xs.length - 1; i++) for (k = 0; k < ys.length - 1; k++) {
      var w = xs[i + 1] - xs[i], h = ys[k + 1] - ys[k], ctr = [(xs[i] + xs[i + 1]) / 2, (ys[k] + ys[k + 1]) / 2];
      if (w < 12 || h < 12 || w * h <= ba) continue;
      if (!inside(ctr, main)) continue;
      if (!(covers(vs, xs[i], ys[k], ys[k + 1]) && covers(vs, xs[i + 1], ys[k], ys[k + 1]) && covers(hs, ys[k], xs[i], xs[i + 1]) && covers(hs, ys[k + 1], xs[i], xs[i + 1]))) continue;
      var hole = false; r.cuts.forEach(function (c) { if (c !== main && inside(ctr, c)) hole = true; });
      if (hole) continue;
      ba = w * h; best = { x0: xs[i], x1: xs[i + 1], y0: ys[k], y1: ys[k + 1], how: 'largest panel' };
    }
    return best;
  }
  G.WINDOWS = ['rect', 'round', 'oval', 'circle', 'arch', 'hex', 'diamond', 'heart', 'star', 'house', 'cross'];
  function addWindow(r, p) {
    var pn = findPanel(r); if (!pn) { r.warnings = (r.warnings || []).concat(['winnone']); return r; }
    var pw = pn.x1 - pn.x0, ph = pn.y1 - pn.y0, mg = 8, wp = Math.max(10, Math.min(90, +p.winW || 60)) / 100, hp = Math.max(10, Math.min(90, +p.winH || 60)) / 100;
    var w = Math.min(pw * wp, pw - 2 * mg), h = Math.min(ph * hp, ph - 2 * mg);
    if (w < 6 || h < 6) { r.warnings = (r.warnings || []).concat(['winnone']); return r; }
    var ox = (+p.winX || 0) / 100 * (pw - w) / 2, oy = (+p.winY || 0) / 100 * (ph - h) / 2;
    var cx = (pn.x0 + pn.x1) / 2 + ox, cy = (pn.y0 + pn.y1) / 2 + oy, s = winShape(p.win, cx, cy, w, h);
    if (!s) return r;
    var o = {}, k; for (k in r) o[k] = r[k];
    o.cuts = r.cuts.concat([s]); o.dims = (r.dims || []).concat([{ a: [cx - w / 2, cy - h / 2 - 4], b: [cx + w / 2, cy - h / 2 - 4], text: 'Win ' + r1(w) + 'x' + r1(h) + ' | film ' + r1(w + 10) + 'x' + r1(h + 10), side: 'h' }]);
    o.winInfo = { w: r1(w), h: r1(h), panel: pn.how };
    return o;
  }
  G.info = function (r) {
    var cut = 0, cr = 0;
    function len(pl) { var s = 0, i; for (i = 0; i < pl.length - 1; i++) s += Math.sqrt(Math.pow(pl[i + 1][0] - pl[i][0], 2) + Math.pow(pl[i + 1][1] - pl[i][1], 2)); return s; }
    r.cuts.forEach(function (c) { cut += len(c); }); r.creases.forEach(function (c) { cr += len(c); });
    return { cut: Math.round(cut * 10) / 10, crease: Math.round(cr * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 };
  };

  /* ---------- regular polygon prism box: n sides of length a (= L), height H, glue flap, polygon caps top and bottom, tuck tab on each cap ---------- */
  function capVerts(n, a, x0) { var v = [[x0, 0]], th = 0, i; for (i = 1; i < n; i++) { var q = v[i - 1]; v.push([q[0] + a * Math.cos(th), q[1] + a * Math.sin(th)]); th -= 2 * Math.PI / n; } return v; }
  function prism(p, n) {
    var q = P(p), a = q.L, H = q.H, g = Math.min(q.g, 20), tk = Math.min(q.tk, a * 0.4), ap = a / (2 * Math.tan(Math.PI / n)), ch = ap + a / (2 * Math.sin(Math.PI / n));
    /* polygon height: from the base edge to the farthest point */
    var vs = capVerts(n, a, g), minY = 0, i; vs.forEach(function (z) { if (z[1] < minY) minY = z[1]; });
    var capH = -minY, yt = capH + tk, yb = yt + H, cx = g + a / 2, ctr = [cx, -ap];
    function path(top) {
      var pts = [vs[0]], k; for (k = n - 1; k >= 1; k--) pts.push(vs[k]); pts.push([g + a, 0]);
      /* pts runs v0, v(n-1) ... v1, v1 duplicate: drop duplicate */
      pts = [vs[0]]; for (k = n - 1; k >= 1; k--) pts.push(vs[k]);
      /* insert tuck tab on edge j of this path (between pts[j] and pts[j+1]) */
      var j = Math.floor((pts.length - 1) / 2), A = pts[j], Bp = pts[j + 1], dx = Bp[0] - A[0], dy = Bp[1] - A[1], L2 = Math.sqrt(dx * dx + dy * dy), nx = dy / L2, ny = -dx / L2;
      var mx = (A[0] + Bp[0]) / 2 - ctr[0], my = (A[1] + Bp[1]) / 2 - ctr[1]; if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; }
      var T1 = [A[0] + dx * 0.1 + nx * tk, A[1] + dy * 0.1 + ny * tk], T2 = [Bp[0] - dx * 0.1 + nx * tk, Bp[1] - dy * 0.1 + ny * tk];
      var out = pts.slice(0, j + 1).concat([T1, T2], pts.slice(j + 1));
      return { pts: out, tab: [A, Bp] };
    }
    var tp = path(true), top = tp.pts.map(function (z) { return [z[0], yt + z[1]]; }), bt = path(false).pts.map(function (z) { return [z[0], yb - z[1]]; });
    var ol = [[g, yt]], k;
    for (k = 1; k < top.length; k++) ol.push(top[k]);
    ol.push([g + a, yt]); /* v1 is the last path point: path ends at v1 = (g+a, 0) */
    ol.pop(); /* remove duplicate, top path already ends at v1 */
    ol.push([g + n * a, yt], [g + n * a, yb]);
    for (k = 1; k < bt.length; k++) ol.push(bt[bt.length - k]);
    /* bottom: from the right, go to v1 then back along reflected path reversed to v0 */
    ol.push([g, yb], [0, yb - 5], [0, yt + 5], [g, yt]);
    var cr = [], i2;
    for (i2 = 0; i2 <= n; i2++) cr.push([[g + i2 * a, yt], [g + i2 * a, yb]]);
    cr.push([[g, yt], [g + n * a, yt]], [[g, yb], [g + n * a, yb]]);
    /* tuck tab creases */
    var ta = tp.tab; cr.push([[ta[0][0], yt + ta[0][1]], [ta[1][0], yt + ta[1][1]]], [[ta[0][0], yb - ta[0][1]], [ta[1][0], yb - ta[1][1]]]);
    var dims = [{ a: [g, yt - capH - tk - 6], b: [g + n * a, yt - capH - tk - 6], text: n + ' x ' + r1(a), side: 'h' }, { a: [g + n * a + 8, yt], b: [g + n * a + 8, yb], text: 'H ' + r1(H), side: 'v' }];
    return wrap([ol], cr, dims, a, a, q.bad);
  }

  /* ---------- sphere net: n petals per hemisphere, diameter = L ---------- */
  function sphere(p) {
    var q = P(p), R = Math.max(q.L, 20) / 2, n = Math.max(6, Math.min(16, Math.round((+p.W || 0) > 5 && (+p.W) <= 16 ? +p.W : 10))), pw = 2 * Math.PI * R / n, ph = Math.PI * R / 2, steps = 14, i, k, g = 0.0548 * R * 2;
    var top = [[0, 0]], bot = [], x, s, ph2;
    /* top row petals rise from the equator line y=0 (upwards, negative y); each petal spans pw */
    var tops = [], bots = [];
    for (i = 0; i < n; i++) {
      var tpts = [], bpts = [];
      for (k = 0; k <= steps; k++) { s = ph * k / steps; ph2 = s / R; var hw = (Math.PI * R * Math.cos(ph2) / n); tpts.push([i * pw + pw / 2 - hw, -s]); }
      for (k = steps; k >= 0; k--) { s = ph * k / steps; ph2 = s / R; var hw2 = (Math.PI * R * Math.cos(ph2) / n); tpts.push([i * pw + pw / 2 + hw2, -s]); }
      tops.push(tpts);
      var b2 = []; tpts.forEach(function (z) { b2.push([z[0], -z[1]]); }); bots.push(b2);
    }
    /* each petal is an individual closed outline; adjacent petals touch at the equator line: tops are glued along their seams, so join into one strip outline */
    var ol = [[0, 0]];
    for (i = 0; i < n; i++) { for (k = 0; k <= steps; k++) ol.push(tops[i][k]); /* left edge up to pole */ for (k = steps + 1; k < tops[i].length; k++) ol.push(tops[i][k]); }
    ol.push([n * pw, 0]);
    for (i = n - 1; i >= 0; i--) { for (k = steps + 1; k < bots[i].length; k++) ol.push(bots[i][k]); for (k = 0; k <= steps; k++) ol.push(bots[i][k]); }
    ol.push([0, 0]);
    /* glue tab on the left end of the equator strip */
    ol.pop(); ol.push([0, g * 0.5], [-g, g * 0.3], [-g, -g * 0.3], [0, -g * 0.5], [0, 0]);
    var cr = [[[0, 0], [n * pw, 0]]];
    for (i = 1; i < n; i++) cr.push([[i * pw, 0], [i * pw, 0.01]]);
    var dims = [{ a: [0, ph + 10], b: [n * pw, ph + 10], text: 'pi x D = ' + r1(n * pw), side: 'h' }];
    return wrap([ol], cr, dims, R * 2, R * 2, q.bad, []);
  }


  /* square/rectangular pyramid net: base L x W, apex height H, 4 triangles, glue tab on one triangle edge */
  function pyramid(p) {
    var q = P(p), L = q.L, W = q.W, H = q.H, sl = Math.sqrt(H * H + (W / 2) * (W / 2)), sw = Math.sqrt(H * H + (L / 2) * (L / 2)), g = Math.min(q.g, 15), tk = Math.min(q.tk, 12);
    var x0 = sw, y0 = sl, x1 = x0 + L, y1 = y0 + W, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    var ol = [[x0, y0], [cx, 0], [x1, y0], [x1 + sw, cy], [x1, y1], [cx, y1 + sl], [x0, y1], [0, cy], [x0, y0]];
    /* glue tab on the upper-left triangle edge (apex side), tuck-free */
    var gt = [[x0, y0], [x0 + (cx - x0) * 0.1 - g * 0.7, (y0) * 0.9 - g * 0.5], [cx - g * 0.7, g * 0.5], [cx, 0]];
    ol = [[x0, y0], gt[1], gt[2], [cx, 0], [x1, y0], [x1 + sw, cy], [x1, y1], [cx, y1 + sl], [x0, y1], [0, cy], [x0, y0]];
    var cr = [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]], [[x0, y0], gt[3]]];
    var dims = [{ a: [x0, y1 + sl + 8], b: [x1, y1 + sl + 8], text: 'L ' + r1(L), side: 'h' }, { a: [x1 + sw + 8, y0], b: [x1 + sw + 8, y1], text: 'W ' + r1(W) + ' | H ' + r1(H), side: 'v' }];
    return wrap([ol], cr, dims, L, W, q.bad);
  }
  var T = [
    ['b10_pyr', 'هرم (قاعدة مستطيلة)', 'Pyramid (rectangular base, estimate)', pyramid],
    ['b10_tri', 'علبة منشور مثلث', 'Triangular prism box', function (p) { return prism(p, 3); }],
    ['b10_pent', 'علبة منشور خماسي', 'Pentagonal prism box', function (p) { return prism(p, 5); }],
    ['b10_hex', 'علبة منشور سداسي', 'Hexagonal prism box', function (p) { return prism(p, 6); }],
    ['b10_hept', 'علبة منشور سباعي', 'Heptagonal prism box', function (p) { return prism(p, 7); }],
    ['b10_oct', 'علبة منشور ثماني', 'Octagonal prism box', function (p) { return prism(p, 8); }],
    ['b10_sphere', 'كرة (قطع بتلات، العرض = عدد البتلات 6-16)', 'Sphere petal net (W = petals 6-16, default 10)', sphere]
  ];
  var X = {}; T.forEach(function (t) { X[t[0]] = t[3]; });
  G.build = function (p) { var f = p && X[p.type], r = f ? f(p) : prev(p); if (p && p.win && p.win !== 'none') r = addWindow(r, p); return r; };
  G.CATALOG.push({ ar: 'أشكال متعددة الأضلاع وكرة (دفعة 10 - تقديري)', en: 'Polygon prism boxes and sphere (batch 10)', items: T.map(function (t) { return [t[0], t[1], t[2]]; }) });
  G.STYLES = G.STYLES.concat(Object.keys(X));
  G._b10 = { winShape: winShape, findPanel: findPanel };
})(this);
