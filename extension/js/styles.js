/* FV Pack Studio v1.3 - extra dieline styles. Original code, ES5. Every shape is generated from the
   user's dimensions with our own geometry (general FEFCO/ECMA style families, not copied templates).
   Result shape matches FVGeo.build: {width,height,cuts,creases,regions,xs,top,body,Lp,Wp,warnings,dims}.
   Units mm, y grows downward. */
(function (root) {
  var G = root.FVGeo; if (!G) throw new Error('FVGeo missing');
  var baseBuild = G.build;
  function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]; }
  function circle(cx, cy, r) { var a = [], i; for (i = 0; i < 24; i++) a.push([cx + r * Math.cos(i * Math.PI / 12), cy + r * Math.sin(i * Math.PI / 12)]); a.push(a[0].slice()); return a; }
  function num(v, d) { v = +v; return isFinite(v) && v > 0 ? v : d; }
  function prm(p) {
    var t = Math.max(0, +p.thick || 0);
    return { L: Math.max(+p.L || 0, 10) + t, W: Math.max(+p.W || 0, 10) + t, H: Math.max(+p.H || 0, 10), g: Math.max(+p.glue || 0, 5), tk: num(p.tuck, 15), t: t, bad: !(p.L > 5 && p.W > 5 && p.H > 5) };
  }
  /* shift everything so the bounding box starts at 0,0 and wrap into the standard result */
  function finish(cuts, creases, dims, L, W, bad, extraWarn, regs) {
    var minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9, i, j;
    function scan(a) { for (i = 0; i < a.length; i++) for (j = 0; j < a[i].length; j++) { var q = a[i][j]; if (q[0] < minx) minx = q[0]; if (q[0] > maxx) maxx = q[0]; if (q[1] < miny) miny = q[1]; if (q[1] > maxy) maxy = q[1]; } }
    scan(cuts);
    function mv(a) { return a.map(function (l) { return l.map(function (q) { return [q[0] - minx, q[1] - miny]; }); }); }
    var w = maxx - minx, h = maxy - miny, wn = []; if (bad) wn.push('dims'); if (extraWarn) wn.push(extraWarn);
    var d2 = (dims || []).map(function (d) { return { a: [d.a[0] - minx, d.a[1] - miny], b: [d.b[0] - minx, d.b[1] - miny], text: d.text, side: d.side }; });
    var rg = regs ? regs.map(function (r) { return { id: r.id, x: r.x - minx, y: r.y - miny, w: r.w, h: r.h, parent: r.parent, hinge: r.hinge, fa: r.fa, poly: r.poly }; }) : [{ id: 'P1', x: 0, y: 0, w: w, h: h, parent: null, hinge: 'right' }];
    return { width: w, height: h, cuts: mv(cuts), creases: mv(creases), regions: rg, xs: [0], top: 0, body: h, Lp: L, Wp: W, warnings: wn, dims: d2, flat3d: !regs };
  }
  function hd2(x1, x2, y, text) { return { a: [x1, y], b: [x2, y], text: text, side: 'h' }; }
  function vd(y1, y2, x, text) { return { a: [x, y1], b: [x, y2], text: text, side: 'v' }; }
  function r1(v) { return Math.round(v * 10) / 10; }

  /* open tray: base L x W, walls: back ht, front hb, sides hs, glued corner tabs. Optional lid/skirt on top, front lock flap. */
  function trayPath(L, W, ht, hb, hs, opt) {
    opt = opt || {};
    var ox = hs, oy = ht, tw = 0.9 * hs, sl = 0.3 * tw, x2 = ox + L, y2 = oy + W, y3 = y2 + hb, pts = [], creases = [];
    pts.push([ox, 0]);
    if (opt.topSplice) { opt.topSplice.forEach(function (q) { pts.push(q); }); }
    pts.push([x2, 0]);
    pts.push([x2 + tw, sl], [x2 + tw, oy - 1], [x2, oy - 1], [x2, oy], [x2 + hs, oy], [x2 + hs, y2], [x2, y2], [x2, y2 + 1], [x2 + tw, y2 + 1], [x2 + tw, y3 - sl], [x2, y3]);
    if (opt.frontFlap) { var f = opt.frontFlap; pts.push([x2 - 4, y3 + f], [ox + 4, y3 + f]); }
    pts.push([ox, y3], [ox - tw, y3 - sl], [ox - tw, y2 + 1], [ox, y2 + 1], [ox, y2], [0, y2], [0, oy], [ox, oy], [ox, oy - 1], [ox - tw, oy - 1], [ox - tw, sl], [ox, 0]);
    creases.push([[ox, oy], [x2, oy]], [[ox, y2], [x2, y2]], [[ox, oy], [ox, y2]], [[x2, oy], [x2, y2]],
      [[x2, 0], [x2, oy - 1]], [[ox, 0], [ox, oy - 1]], [[x2, y2 + 1], [x2, y3]], [[ox, y2 + 1], [ox, y3]]);
    if (opt.frontFlap) creases.push([[ox, y3], [x2, y3]]);
    creases.push([[ox, 0], [x2, 0]]);
    return { pts: pts, creases: creases, ox: ox, oy: oy, x2: x2, y2: y2, y3: y3 };
  }
  function trayOnly(L, W, ht, hb, hs) {
    var tp = trayPath(L, W, ht, hb, hs), cr = tp.creases.slice(0, 8); /* top edge is a cut here */
    return { cuts: [tp.pts], creases: cr, tp: tp };
  }
  function trayRegs(L, W, ht, hb, hs) {
    var ox = hs, oy = ht, x2 = ox + L, y2 = oy + W;
    return [{ id: 'P1', x: ox, y: oy, w: L, h: W, parent: null, hinge: 'right' }, { id: 'T', x: ox, y: 0, w: L, h: ht, parent: 'P1', hinge: 'top' }, { id: 'B', x: ox, y: y2, w: L, h: hb, parent: 'P1', hinge: 'bottom' },
      { id: 'Lf', x: 0, y: oy, w: hs, h: W, parent: 'P1', hinge: 'left' }, { id: 'Rt', x: x2, y: oy, w: hs, h: W, parent: 'P1', hinge: 'right' }];
  }
  function buildTray(p, low) {
    var q = prm(p), hf = low ? Math.max(q.H * 0.45, 12) : q.H, o = trayOnly(q.L, q.W, q.H, hf, q.H), tp = o.tp;
    return finish(o.cuts, o.creases, [hd2(tp.ox, tp.x2, tp.y3 + 8, 'L ' + r1(q.L)), vd(tp.oy, tp.y2, tp.x2 + q.H + 8, 'W ' + r1(q.W)), vd(0, tp.oy, -8, 'H ' + r1(q.H))], q.L, q.W, q.bad, null, trayRegs(q.L, q.W, q.H, hf, q.H));
  }
  function buildGift(p) {
    var q = prm(p), hl = Math.max(q.H * 0.35, 15), cl = 1 + q.t, a = trayOnly(q.L, q.W, q.H, q.H, q.H), b = trayOnly(q.L + 2 * cl, q.W + 2 * cl, hl, hl, hl);
    var dx = a.tp.x2 + q.H + q.H * 0.9 + 12 + hl * 0.9, cuts = [a.cuts[0]], creases = a.creases.slice();
    cuts.push(b.cuts[0].map(function (z) { return [z[0] + dx, z[1]]; }));
    b.creases.forEach(function (c) { creases.push(c.map(function (z) { return [z[0] + dx, z[1]]; })); });
    return finish(cuts, creases, [hd2(a.tp.ox, a.tp.x2, a.tp.y3 + 8, 'L ' + r1(q.L)), vd(a.tp.oy, a.tp.y2, -q.H * 0.9 - 8, 'W ' + r1(q.W)), hd2(b.tp.ox + dx, b.tp.x2 + dx, b.tp.y3 + 8, 'Lid ' + r1(q.L + 2 * cl))], q.L, q.W, q.bad, null, trayRegs(q.L, q.W, q.H, q.H, q.H));
  }
  /* one-piece folder: base+walls, lid hinged on back wall, lid skirt with tuck. kind: pizza | mailer */
  function buildFolder(p, kind) {
    var q = prm(p), H = q.H, L = q.L, W = q.W, hl = kind === 'mailer' ? Math.min(H, W * 0.5) : Math.max(H * 0.8, 10), fw = Math.min(0.9 * H, 0.9 * hl + 2), sp = [];
    var ox = H, s = 0.25 * fw, tk = q.tk, x2 = ox + L;
    sp.push([ox, -1], [ox - fw, -1 - s], [ox - fw, -W + 1 + s], [ox, -W + 1], [ox, -W], [ox, -W - hl], [ox + 4, -W - hl - tk], [x2 - 4, -W - hl - tk], [x2, -W - hl], [x2, -W], [x2, -W + 1], [x2 + fw, -W + 1 + s], [x2 + fw, -1 - s], [x2, -1]);
    var ff = kind === 'mailer' ? Math.min(H * 0.9, q.tk + 15) : Math.min(tk, H * 0.6);
    var tp = trayPath(L, W, H, H, H, { topSplice: sp, frontFlap: ff }), cr = tp.creases.slice();
    cr.push([[ox, -1], [ox, -W + 1]], [[x2, -1], [x2, -W + 1]], [[ox, -W], [x2, -W]], [[ox, -W - hl], [x2, -W - hl]]);
    var dm = [hd2(ox, x2, tp.y3 + ff + 8, 'L ' + r1(L)), vd(tp.oy, tp.y2, x2 + H + 8, 'W ' + r1(W)), vd(0, tp.oy, -8 - H * 0.9, 'H ' + r1(H))];
    var rg = trayRegs(L, W, H, H, H);
    rg.push({ id: 'LID', x: ox, y: -W, w: L, h: W, parent: 'T', hinge: 'top' }, { id: 'SK', x: ox, y: -W - hl, w: L, h: hl, parent: 'LID', hinge: 'top' }, { id: 'LFL', x: ox - fw, y: -W, w: fw, h: W, parent: 'LID', hinge: 'left' }, { id: 'LFR', x: x2, y: -W, w: fw, h: W, parent: 'LID', hinge: 'right' });
    return finish([tp.pts], cr, dm, L, W, q.bad, null, rg);
  }
  /* paper shopping/gift bag: glue | L | W | L | W, hem on top, square bottom flaps, gusset folds, handle holes */
  function buildBag(p) {
    var q = prm(p), L = q.L, W = q.W, H = q.H, g = q.g, hem = Math.min(25, H / 3), fl = W / 2, cw = [L, W, L, W], xs = [0, g], i, cuts = [], creases = [], hole = Math.min(4, hem / 3);
    for (i = 0; i < 4; i++) xs.push(xs[i + 1] + cw[i]);
    var yb = hem + H, yt = 0;
    return (function () {
      var out = [[g, yt], [xs[5], yt], [xs[5], yb]], k;
      for (k = 4; k >= 1; k--) { var xa = xs[k], xb = xs[k + 1], dep = (k % 2 === 1) ? fl : fl; out.push([xb, yb], [xb - 3, yb + dep], [xa + 3, yb + dep], [xa, yb]); }
      out.push([g, yb], [g, yb - 1.5], [0, yb - 10], [0, yt + 10], [g, yt + 1.5], [g, yt]);
      cuts.push(out);
      for (k = 1; k <= 4; k++) creases.push([[xs[k], yt], [xs[k], yb]]);
      for (k = 1; k <= 4; k++) creases.push([[xs[k], yb], [xs[k + 1], yb]]);
      creases.push([[g, hem], [xs[5], hem]]);
      creases.push([[xs[2] + W / 2, hem], [xs[2] + W / 2, yb]], [[xs[4] + W / 2, hem], [xs[4] + W / 2, yb]]);
      [1, 3].forEach(function (pn) { var cx = xs[pn] + cw[pn - 1] / 2, dxh = Math.min(40, cw[pn - 1] * 0.25); cuts.push(circle(cx - dxh, hem / 2, hole), circle(cx + dxh, hem / 2, hole)); });
      return finish(cuts, creases, [hd2(xs[1], xs[2], -8, 'L ' + r1(L)), hd2(xs[2], xs[3], -8, 'W ' + r1(W)), vd(hem, yb, xs[5] + 8, 'H ' + r1(H))], L, W, q.bad, null, [1, 2, 3, 4].map(function (k) { return { id: 'P' + k, x: xs[k], y: 0, w: cw[k - 1], h: yb, parent: k > 1 ? 'P' + (k - 1) : null, hinge: 'right' }; }));
    })();
  }
  function buildPillow(p) {
    var q = prm(p), L = q.L, H = q.H, fin = q.g, seal = 10, cuts = [rect(0, 0, fin + 2 * L, H + 2 * seal)], cr = [[[fin, 0], [fin, H + 2 * seal]], [[fin + L, 0], [fin + L, H + 2 * seal]], [[0, seal], [fin + 2 * L, seal]], [[0, seal + H], [fin + 2 * L, seal + H]]];
    return finish(cuts, cr, [hd2(fin, fin + L, -8, 'L ' + r1(L)), vd(seal, seal + H, fin + 2 * L + 8, 'H ' + r1(H))], L, L, q.bad);
  }
  function buildEnvelope(p) {
    var q = prm(p), L = q.L, H = q.H, sf = 0.25 * L, bf = 0.4 * H, tf = 0.5 * H, sx = 0.15 * H, sy = 0.15 * L, x0 = sf, y0 = tf;
    var o = [[x0, y0], [x0 + L / 2, y0 - tf], [x0 + L, y0], [x0 + L, y0 + sx], [x0 + L + sf, y0 + 0.3 * H], [x0 + L + sf, y0 + 0.7 * H], [x0 + L, y0 + H - sx], [x0 + L, y0 + H], [x0 + L - sy, y0 + H + bf], [x0 + sy, y0 + H + bf], [x0, y0 + H], [x0, y0 + H - sx], [x0 - sf, y0 + 0.7 * H], [x0 - sf, y0 + 0.3 * H], [x0, y0 + sx], [x0, y0]];
    var cr = [[[x0, y0], [x0 + L, y0]], [[x0, y0 + H], [x0 + L, y0 + H]], [[x0, y0 + sx], [x0, y0 + H - sx]], [[x0 + L, y0 + sx], [x0 + L, y0 + H - sx]]];
    return finish([o], cr, [hd2(x0, x0 + L, y0 + H + bf + 8, 'L ' + r1(L)), vd(y0, y0 + H, x0 + L + sf + 8, 'H ' + r1(H))], L, H, q.bad, null, envelopeRegs(L, H, sf, bf, tf, x0, y0));
  }
  /* n-sided tube (side = L): n panels + glue flap, one closing flap top and bottom on panel 1 */
  function buildTube(p, n) {
    var q = prm(p), a = q.L, H = q.H, g = q.g, fd = Math.max(a * 0.8, q.tk), yt = fd, yb = fd + H, xs = [g], i, o = [[g, yt], [g + 4, 0], [g + a - 4, 0], [g + a, yt]];
    for (i = 0; i < n; i++) xs.push(xs[i] + a);
    o.push([xs[n], yt], [xs[n], yb], [g + a, yb], [g + a - 4, yb + fd], [g + 4, yb + fd], [g, yb], [g, yb - 1.5], [0, yb - 10], [0, yt + 10], [g, yt + 1.5], [g, yt]);
    var cr = [[[g, yt], [g + a, yt]], [[g, yb], [g + a, yb]]];
    for (i = 0; i <= n; i++) if (i > 0 || true) cr.push([[xs[i], yt], [xs[i], yb]]);
    return finish([o], cr, [hd2(xs[0], xs[1], -8, 'S ' + r1(a)), vd(yt, yb, xs[n] + 8, 'H ' + r1(H))], a, a, q.bad, null, (function () { var rr = [], k; for (k = 1; k <= n; k++) rr.push({ id: 'P' + k, x: xs[k - 1], y: yt, w: a, h: H, parent: k > 1 ? 'P' + (k - 1) : null, hinge: 'right', fa: 360 / n }); return rr; })());
  }
  /* tapered cup/cone sleeve: L = top diameter, W = bottom diameter, H = height */
  function buildCone(p) {
    var q = prm(p), D1 = Math.max(q.L, q.W), D2 = Math.min(q.L, q.W), H = q.H, g = q.g, d = (D1 - D2) / 2, pts = [], cr = [], i, n = 48, warn = null;
    if (d < 0.5) { return finish([rect(0, 0, Math.PI * D1 + g, H)], [[[Math.PI * D1, 0], [Math.PI * D1, H]]], [hd2(0, Math.PI * D1, -8, 'C ' + r1(Math.PI * D1)), vd(0, H, Math.PI * D1 + g + 8, 'H ' + r1(H))], D1, D1, q.bad, 'taper'); }
    var s = Math.sqrt(H * H + d * d), R2 = s * (D2 / 2) / d, R1 = R2 + s, th = Math.PI * D1 / R1, ag = g / R1, a0 = Math.PI / 2 - th / 2, a1 = Math.PI / 2 + th / 2;
    function P(R, a) { return [R * Math.cos(a), R * Math.sin(a)]; }
    for (i = 0; i <= n; i++) pts.push(P(R1, a0 + th * i / n));
    pts.push(P(R1, a1 + ag), P(R2, a1 + ag));
    for (i = n; i >= 0; i--) pts.push(P(R2, a0 + th * i / n));
    pts.push(P(R1, a0));
    cr.push([P(R2, a1), P(R1, a1)]);
    return finish([pts], cr, [], D1, D2, q.bad, null);
  }
  /* heavy-duty: same families with double-wall board allowance (min 7 mm if user left thickness lower) */
  function hdb(p, type) { var c = {}, k; for (k in p) c[k] = p[k]; c.type = type; c.thick = Math.max(+p.thick || 0, 7); c.slot = Math.max(+p.slot || 0, 8); return baseBuild(c); }
  function buildTele(p) {
    var q = prm(p), t2 = Math.max(q.t, 7), a = trayOnly(q.L, q.W, q.H, q.H, q.H), bl = q.L + 2 * t2, bw = q.W + 2 * t2, b = trayOnly(bl, bw, q.H, q.H, q.H);
    var dx = a.tp.x2 + q.H + q.H * 0.9 + 14 + q.H * 0.9, cuts = [a.cuts[0]], creases = a.creases.slice();
    cuts.push(b.cuts[0].map(function (z) { return [z[0] + dx, z[1]]; }));
    b.creases.forEach(function (c) { creases.push(c.map(function (z) { return [z[0] + dx, z[1]]; })); });
    return finish(cuts, creases, [hd2(a.tp.ox, a.tp.x2, a.tp.y3 + 8, 'L ' + r1(q.L)), hd2(b.tp.ox + dx, b.tp.x2 + dx, b.tp.y3 + 8, 'Cap ' + r1(bl))], q.L, q.W, q.bad, null, trayRegs(q.L, q.W, q.H, q.H, q.H));
  }

  /* crash-lock (quick) bottom carton, tuck top. Diagonals are my own construction: verify with a paper mock-up. */
  function buildLock(p) {
    var q = prm(p), L = q.L, W = q.W, H = q.H, g = q.g, tk = q.tk, cw = [L, W, L, W], xs = [g], i, k;
    for (i = 0; i < 4; i++) xs.push(xs[i] + cw[i]);
    var dust = Math.min(W * 0.6, W + tk - 2), yt = W + tk, yb = yt + H, f1 = W * 0.5 + 2, f2 = Math.max(W * 0.9, W / 2 + 4), ch = 5, o = [[g, yt], [xs[1], yt]], cr = [];
    var a = xs[1] + 1, b = xs[2] - 1; o.push([a, yt], [a + ch, yt - dust], [b - ch, yt - dust], [b, yt]);
    a = xs[2] + 1; b = xs[3] - 1; o.push([a, yt], [a, yt - W], [a + 4, yt - W - tk], [b - 4, yt - W - tk], [b, yt - W], [b, yt]);
    a = xs[3] + 1; b = xs[4] - 1; o.push([a, yt], [a + ch, yt - dust], [b - ch, yt - dust], [b, yt]);
    o.push([xs[4], yt], [xs[4], yb]);
    for (k = 4; k >= 1; k--) { var d = (k % 2 === 1) ? f1 : f2; a = xs[k - 1] + 1; b = xs[k] - 1; o.push([b, yb], [b - ch, yb + d], [a + ch, yb + d], [a, yb]); }
    o.push([g, yb], [g, yb - 1.5], [0, yb - 10], [0, yt + 10], [g, yt + 1.5], [g, yt]);
    for (k = 1; k <= 3; k++) cr.push([[xs[k], yt], [xs[k], yb]]);
    cr.push([[xs[4], yt], [xs[4], yb]], [[g, yt], [xs[4], yt]], [[g, yb], [xs[4], yb]], [[xs[2], yt - W], [xs[3], yt - W]]);
    [2, 4].forEach(function (pn) { var xa = xs[pn - 1], xb = xs[pn]; cr.push([[xa, yb], [xa + W / 2, yb + W / 2]], [[xb, yb], [xb - W / 2, yb + W / 2]], [[xa + W / 2, yb + W / 2], [xb - W / 2, yb + W / 2]]); });
    return finish([o], cr, [hd2(xs[1], xs[2], yt - W - tk - 8, 'W ' + r1(W)), vd(yt, yb, xs[4] + 8, 'H ' + r1(H))], L, W, q.bad, null,
      [1, 2, 3, 4].map(function (kk) { return { id: 'P' + kk, x: xs[kk - 1], y: yt, w: cw[kk - 1], h: H, parent: kk > 1 ? 'P' + (kk - 1) : null, hinge: 'right' }; }));
  }
  /* gable carry box: roofs with handle strips on panels 1 and 3, gussets on 2 and 4, half-slotted bottom */
  function buildGable(p) {
    var q = prm(p), L = q.L, W = q.W, H = q.H, g = q.g, cw = [L, W, L, W], xs = [g], i, k, cuts = [], cr = [];
    for (i = 0; i < 4; i++) xs.push(xs[i] + cw[i]);
    var rh = W * 0.45, rs = Math.sqrt(rh * rh + (W / 2) * (W / 2)), hh = 25, hw = L * 0.6, yt = rs + hh, yb = yt + H, fl = W / 2, o = [[g, yt]];
    function roof(pn) { var a = xs[pn - 1] + 1, b = xs[pn] - 1, c = (a + b) / 2; o.push([a, yt], [a, yt - rs], [c - hw / 2, yt - rs], [c - hw / 2 + 3, yt - rs - hh], [c + hw / 2 - 3, yt - rs - hh], [c + hw / 2, yt - rs], [b, yt - rs], [b, yt]);
      var sl = Math.min(40, hw * 0.6), pts = [], j; for (j = 0; j < 24; j++) pts.push([c + sl / 2 * Math.cos(j * Math.PI / 12), yt - rs - hh / 2 + 4 * Math.sin(j * Math.PI / 12)]); pts.push(pts[0].slice()); cuts.push(pts);
      cr.push([[a, yt], [b, yt]], [[c - hw / 2, yt - rs], [c + hw / 2, yt - rs]]); }
    function gus(pn) { var a = xs[pn - 1] + 1, b = xs[pn] - 1, c = (a + b) / 2; o.push([a, yt], [c, yt - rh], [b, yt]); cr.push([[a, yt], [b, yt]], [[c, yt], [c, yt - rh]]); }
    o.push([xs[0] + 0, yt]); roof(1); gus(2); roof(3); gus(4);
    o.push([xs[4], yt], [xs[4], yb]);
    for (k = 4; k >= 1; k--) { var a = xs[k - 1] + 1, b = xs[k] - 1; o.push([b, yb], [b - 3, yb + fl], [a + 3, yb + fl], [a, yb]); cr.push([[a, yb], [b, yb]]); }
    o.push([g, yb], [g, yb - 1.5], [0, yb - 10], [0, yt + 10], [g, yt + 1.5], [g, yt]);
    cuts.unshift(o);
    for (k = 1; k <= 4; k++) cr.push([[xs[k], yt], [xs[k], yb]]);
    return finish(cuts, cr, [vd(yt, yb, xs[4] + 8, 'H ' + r1(H)), hd2(xs[0], xs[1], yb + fl + 8, 'L ' + r1(L))], L, W, q.bad, null,
      [1, 2, 3, 4].map(function (kk) { return { id: 'P' + kk, x: xs[kk - 1], y: yt, w: cw[kk - 1], h: H, parent: kk > 1 ? 'P' + (kk - 1) : null, hinge: 'right' }; }));
  }
  /* envelope with folding flaps (flap shapes use clip polygons in the 3D preview) */
  function envelopeRegs(L, H, sf, bf, tf, x0, y0) {
    return [{ id: 'P1', x: x0, y: y0, w: L, h: H, parent: null, hinge: 'right' },
      { id: 'T', x: x0, y: y0 - tf, w: L, h: tf, parent: 'P1', hinge: 'top', poly: [[0, 100], [50, 0], [100, 100]] },
      { id: 'B', x: x0, y: y0 + H, w: L, h: bf, parent: 'P1', hinge: 'bottom', poly: [[0, 0], [15, 100], [85, 100], [100, 0]] },
      { id: 'Lf', x: x0 - sf, y: y0, w: sf, h: H, parent: 'P1', hinge: 'left', poly: [[100, 15], [0, 30], [0, 70], [100, 85]] },
      { id: 'Rt', x: x0 + L, y: y0, w: sf, h: H, parent: 'P1', hinge: 'right', poly: [[0, 15], [100, 30], [100, 70], [0, 85]] }];
  }
  var X = {
    lock: buildLock, gable: buildGable, hd_hsc: function (p) { return hdb(p, 'hsc'); }, hd_tray: function (p) { var c = {}, kk; for (kk in p) c[kk] = p[kk]; c.thick = Math.max(+p.thick || 0, 7); return buildTray(c, false); },
    hd_rsc: function (p) { return hdb(p, 'rsc'); }, hd_fol: function (p) { return hdb(p, 'fol'); }, hd_tele: buildTele,
    tray: function (p) { return buildTray(p, false); }, tray_low: function (p) { return buildTray(p, true); }, gift_set: buildGift,
    pizza: function (p) { return buildFolder(p, 'pizza'); }, mailer: function (p) { return buildFolder(p, 'mailer'); },
    bag: buildBag, pillow: buildPillow, envelope: buildEnvelope, cone: buildCone,
    tube3: function (p) { return buildTube(p, 3); }, tube5: function (p) { return buildTube(p, 5); }, tube6: function (p) { return buildTube(p, 6); }, tube8: function (p) { return buildTube(p, 8); }
  };
  G.build = function (p) { var f = X[p && p.type]; return f ? f(p) : baseBuild(p); };
  /* catalogue: category -> items; ar/en names */
  G.CATALOG = [
    { ar: 'كرتون مموج (FEFCO)', en: 'Corrugated (FEFCO)', items: [['rsc', 'FEFCO 0201 RSC (مغلقة)', 'FEFCO 0201 RSC'], ['fol', 'FEFCO 0203 تداخل كامل', 'FEFCO 0203 full overlap'], ['hsc', 'FEFCO 0200 نصف مفتوحة', 'FEFCO 0200 half slotted'], ['mailer', 'علبة شحن بغطاء وألسنة (شبيه FEFCO 0427)', 'Self-locking mailer (FEFCO 0427-style)'], ['lock', 'قاع كراش لوك سريع (شبيه FEFCO 0711) + تاك علوي', 'Quick/crash-lock bottom (FEFCO 0711-style) + tuck top']] },
    { ar: 'كراتين شحن ثقيلة (Heavy-duty)', en: 'Heavy-duty shipping', items: [['hd_rsc', 'RSC جدارين (للأحمال الثقيلة)', 'Double-wall RSC (heavy loads)'], ['hd_fol', 'تداخل كامل جدارين (FOL)', 'Double-wall full overlap'], ['hd_tele', 'تلسكوب كامل: غطاء وقاع (عائلة FEFCO 03xx)', 'Full telescope cap + base (FEFCO 03xx family)'], ['hd_hsc', 'HSC جدارين (0200 ثقيل)', 'Double-wall HSC (heavy 0200)'], ['hd_tray', 'صينية جدارين ثقيلة', 'Double-wall heavy tray']] },
    { ar: 'علب كرتون مطبوعة (ECMA)', en: 'Folding cartons (ECMA)', items: [['tuck', 'تاك إند مستقيم', 'Straight tuck end'], ['rte', 'تاك إند عكسي', 'Reverse tuck end'], ['sleeve', 'غلاف مفتوح (Sleeve)', 'Open sleeve']] },
    { ar: 'صواني وعلب هدايا', en: 'Trays & gift boxes', items: [['tray', 'صينية بأركان ملصوقة', 'Glued-corner tray'], ['tray_low', 'صينية عرض (واجهة منخفضة)', 'Display tray (low front)'], ['gift_set', 'علبة هدية: قاع + غطاء', 'Gift box: base + lid']] },
    { ar: 'بيتزا وكيك وشحن', en: 'Pizza, cake & shipping', items: [['pizza', 'علبة بيتزا / كيك بغطاء (شبيه FEFCO 0426)', 'Pizza / cake self-locking box (FEFCO 0426-style)']] },
    { ar: 'شنط ومظاريف', en: 'Bags & envelopes', items: [['bag', 'شنطة ورق بمقبض (فتحات)', 'Paper shopping bag (handle holes)'], ['gable', 'علبة/شنطة جابل بمقبض (Gable)', 'Gable carry box with handle'], ['pillow', 'كيس وسادة (Pillow)', 'Pillow bag'], ['envelope', 'ظرف / مغلف', 'Envelope']] },
    { ar: 'أنابيب وأشكال خاصة', en: 'Tubes & special shapes', items: [['tube3', 'منشور مثلث', 'Triangular tube'], ['tube5', 'منشور خماسي', 'Pentagon tube'], ['tube6', 'منشور سداسي', 'Hexagon tube'], ['tube8', 'منشور ثماني', 'Octagon tube'], ['cone', 'كوب / غلاف مخروطي', 'Cup / cone sleeve']] }
  ];
  G.STYLES = G.STYLES.concat(Object.keys(X));
})(this);
