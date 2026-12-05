/* FV Pack Studio v1.6 batch 2 - trays, boxes with lid, storage boxes, rigid box layouts, inserts. Original code, ES5.
   Parametric from L, W, H (inside dims), board thickness and the tuck/glue fields. Units mm, y down.
   Standard packaging construction, nothing copied from any website. Always make a paper mock-up first. */
(function (root) {
  var G = root.FVGeo; if (!G) throw new Error('FVGeo missing');
  var prev = G.build;
  function arc(cx, cy, r, a0, a1, n) { var o = [], i; for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }
  function rrect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); var o = [].concat(arc(x + w - r, y + r, r, -Math.PI / 2, 0, 4), arc(x + w - r, y + h - r, r, 0, Math.PI / 2, 4), arc(x + r, y + h - r, r, Math.PI / 2, Math.PI, 4), arc(x + r, y + r, r, Math.PI, 1.5 * Math.PI, 4));
    o.push(o[0].slice()); return o;
  }
  function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function P(p) {
    var t = Math.max(0, +p.thick || 0);
    return { L: Math.max(+p.L || 0, 10) + t, W: Math.max(+p.W || 0, 10) + t, H: Math.max(+p.H || 0, 10), t: t, g: Math.max(+p.glue || 0, 5), tk: (+p.tuck > 0) ? +p.tuck : 15, bad: !(p.L > 5 && p.W > 5 && p.H > 5) };
  }
  function dedupe(pts) { var o = [pts[0]], i; for (i = 1; i < pts.length; i++) { var q = o[o.length - 1]; if (Math.abs(q[0] - pts[i][0]) > 1e-6 || Math.abs(q[1] - pts[i][1]) > 1e-6) o.push(pts[i]); } return o; }
  function tr(arr, dx, dy) { return arr.map(function (l) { return l.map(function (q) { return [q[0] + dx, q[1] + dy]; }); }); }
  function bbox(cuts) { var b = [1e9, 1e9, -1e9, -1e9]; cuts.forEach(function (c) { c.forEach(function (q) { if (q[0] < b[0]) b[0] = q[0]; if (q[1] < b[1]) b[1] = q[1]; if (q[0] > b[2]) b[2] = q[0]; if (q[1] > b[3]) b[3] = q[1]; }); }); return b; }
  function wrap(cuts, creases, dims, L, W, bad, warn) {
    var b = bbox(cuts), dx = -b[0], dy = -b[1], w = b[2] - b[0], h = b[3] - b[1], wn = []; if (bad) wn.push('dims'); (warn || []).forEach(function (x) { if (x === 'dims' || x === 'glue' || x === 'slot' || x === 'taper') wn.push(x); }); /* only codes that app.js can translate */
    return { width: w, height: h, cuts: tr(cuts, dx, dy), creases: tr(creases, dx, dy), regions: [{ id: 'P1', x: 0, y: 0, w: w, h: h, parent: null, hinge: 'right' }], xs: [0], top: 0, body: h, Lp: L, Wp: W, warnings: wn,
      dims: (dims || []).map(function (d) { return { a: [d.a[0] + dx, d.a[1] + dy], b: [d.b[0] + dx, d.b[1] + dy], text: d.text, side: d.side }; }), flat3d: true };
  }

  /* open tray, base L x W. back wall hb, front wall hf, side walls hs. corner tabs on back/front walls (glued inside the side walls).
     o: dbl (double-wall back+front: inner flap folded inside), hand (hand holes in side walls), notch (finger notch in front wall edge) */
  function tray(L, W, hb, hf, hs, o) {
    o = o || {};
    var x0 = hs, x1 = x0 + L, tw = 0.9 * hs, sl = 0.3 * tw, bk = o.dbl ? hb * 0.95 : 0, fr = o.dbl ? hf * 0.95 : 0, eh = o.eh || 0;
    var y0 = hb + bk + eh, y1 = y0 + W, y3 = y1 + hf, yb = y0 - hb, pts = [], cr = [], holes = [], i;
    /* back wall top edge, left to right (outer y = bk is the wall top; inner flap above it) */
    var ytop = bk;
    if (o.dbl) pts.push([x0, ytop], [x0 + 3, 0], [x1 - 3, 0], [x1, ytop]); else if (eh && o.top) { o.top.forEach(function (z) { pts.push(z); }); } else if (eh) pts.push([x0, 0], [x1, 0], [x1, eh]); else pts.push([x0, 0], [x1, 0]);
    var yw = ytop + eh; /* wall top y */
    pts.push([x1 + tw, yw + sl], [x1 + tw, y0 - 1], [x1, y0 - 1], [x1, y0], [x1 + hs, y0], [x1 + hs, y1]);
    var dR = o.doors ? o.doors[1] : 0, dL = o.doors ? o.doors[0] : 0;
    if (o.nofront) { if (dR) pts.push([x1 + hs, y1 + dR], [x1, y1 + dR]); pts.push([x1, y1]); }
    else pts.push([x1, y1], [x1, y1 + 1], [x1 + tw, y1 + 1], [x1 + tw, y3 - sl], [x1, y3]);
    /* front wall bottom edge, right to left */
    var yfe = y3;
    if (o.dbl) { pts.push([x1, yfe], [x1 - 3, yfe + fr], [x0 + 3, yfe + fr], [x0, yfe]); }
    else if (o.notch) { var r = Math.min(14, L / 5), cx = (x0 + x1) / 2, ar = arc(cx, yfe, r, 0, Math.PI, 12); for (i = 0; i < ar.length; i++) pts.push([ar[i][0], yfe - Math.abs(ar[i][1] - yfe)]); }
    if (o.nofront) { pts.push([x0, y1]); if (dL) pts.push([x0, y1 + dL], [0, y1 + dL]); pts.push([0, y1], [0, y0], [x0, y0], [x0, y0 - 1], [x0 - tw, y0 - 1], [x0 - tw, yw + sl], [x0, yw]); }
    else pts.push([x0, y3], [x0 - tw, y3 - sl], [x0 - tw, y1 + 1], [x0, y1 + 1], [x0, y1], [0, y1], [0, y0], [x0, y0], [x0, y0 - 1], [x0 - tw, y0 - 1], [x0 - tw, yw + sl], [x0, yw]);
    cr.push([[x0, y0], [x1, y0]], [[x0, y1], [x1, y1]], [[x0, y0], [x0, y1]], [[x1, y0], [x1, y1]], [[x1, yw], [x1, y0 - 1]], [[x0, yw], [x0, y0 - 1]], [[x1, y1 + 1], [x1, y3]], [[x0, y1 + 1], [x0, y3]]);
    if (o.dbl) { cr.push([[x0, ytop], [x1, ytop]], [[x0, y3], [x1, y3]]); }
    if (o.lid) { cr.push([[x0, eh], [x1, eh]], [[x0, o.tk], [x1, o.tk]]); }
    if (o.nofront) { cr = cr.filter(function (c) { return !(c[0][1] === y1 + 1 || (c[0][1] === y1 && c[1][1] === y1)); }); if (dR) cr.push([[x1, y1], [x1 + hs, y1]]); if (dL) cr.push([[x0, y1], [0, y1]]); }
    if (o.slots) { var sw = hs * 0.5; [y0 + 8, y1 - 8].forEach(function (yy) { holes.push(rrect(x1 + hs / 2 - sw / 2, yy - 0.8, sw, 1.6, 0.8), rrect(x0 - hs / 2 - sw / 2, yy - 0.8, sw, 1.6, 0.8)); }); }
    if (o.hand) { var hw = Math.min(40, W * 0.45), hh = Math.min(14, hs * 0.4); holes.push(rrect(x0 - hs / 2 - hh / 2, y0 + W / 2 - hw / 2, hh, hw, hh / 2), rrect(x1 + hs / 2 - hh / 2, y0 + W / 2 - hw / 2, hh, hw, hh / 2)); }
    return { cut: dedupe(pts).concat([dedupe(pts)[0].slice()]), cr: cr, holes: holes, x0: x0, x1: x1, y0: y0, y1: y1, y3: y3 };
  }
  function place(pt, dx, dy, cuts, creases) { cuts.push(pt.cut.map(function (q) { return [q[0] + dx, q[1] + dy]; })); pt.holes.forEach(function (h) { cuts.push(h.map(function (q) { return [q[0] + dx, q[1] + dy]; })); }); pt.cr.forEach(function (c) { creases.push(c.map(function (q) { return [q[0] + dx, q[1] + dy]; })); }); }
  function trayStyle(p, o) {
    var q = P(p), hf = o.low ? Math.max(q.H * 0.45, 12) : q.H, t = tray(q.L, q.W, q.H, hf, q.H, o), cuts = [], cr = [];
    place(t, 0, 0, cuts, cr);
    return wrap(cuts, cr, [{ a: [t.x0, t.y3 + 8], b: [t.x1, t.y3 + 8], text: 'L ' + r1(q.L), side: 'h' }, { a: [t.x1 + q.H + 8, t.y0], b: [t.x1 + q.H + 8, t.y1], text: 'W ' + r1(q.W), side: 'v' }], q.L, q.W, q.bad);
  }
  /* separate lid + base. lr = lid depth as a fraction of the box height (1 = shoe box); the lid is sized to the base plus board and a 1 mm fit allowance each side */
  function lidBox(p, lr, o) {
    var q = P(p), fit = 1 + q.t, hl = Math.max(q.H * lr, 12), b = tray(q.L, q.W, q.H, q.H, q.H, o), l = tray(q.L + 2 * fit, q.W + 2 * fit, hl, hl, hl, { notch: o && o.lnotch }), cuts = [], cr = [];
    var dx = b.x1 + q.H + q.H * 0.9 + 14 + hl * 0.9;
    place(b, 0, 0, cuts, cr); place(l, dx, 0, cuts, cr);
    if (o && o.win) { var wl = l.x1 - l.x0, wh = l.y1 - l.y0; cuts.push(rrect(l.x0 + dx + wl * 0.15, l.y0 + wh * 0.15, wl * 0.7, wh * 0.7, 6)); }
    return wrap(cuts, cr, [{ a: [b.x0, b.y3 + 8], b: [b.x1, b.y3 + 8], text: 'L ' + r1(q.L), side: 'h' }, { a: [l.x0 + dx, l.y3 + 8], b: [l.x1 + dx, l.y3 + 8], text: 'Lid ' + r1(q.L + 2 * fit), side: 'h' }], q.L, q.W, q.bad);
  }
  /* rigid (chipboard + wrapped paper) layout: wrap sheet(s) as cut, folds as creases, plus board pieces to cut from grayboard */
  function wrapSheet(Lo, Wo, a, tn, bt) {
    var s = a + bt, x0 = s + tn, y0 = s + tn, x1 = x0 + Lo, y1 = y0 + Wo, c = 4, cuts, cr = [];
    /* cross shape: base + four wall strips, each strip carries a turn-in of tn */
    var o = [[x0 + c, 0], [x1 - c, 0], [x1, c], [x1, y0 - s * 0 - tn + 0], [x1, y0]];
    o = [[x0 + c, 0], [x1 - c, 0], [x1, c], [x1, y0], [x1 + s, y0], [x1 + s + tn - c, y0 + c], [x1 + s + tn, y0 + c], [x1 + s + tn, y1 - c], [x1 + s + tn - c, y1 - c], [x1 + s, y1], [x1, y1], [x1, y1 + s + tn - c], [x1 - c, y1 + s + tn], [x0 + c, y1 + s + tn], [x0, y1 + s + tn - c], [x0, y1], [x0 - s, y1], [x0 - s - tn + c, y1 - c], [x0 - s - tn, y1 - c], [x0 - s - tn, y0 + c], [x0 - s - tn + c, y0 + c], [x0 - s, y0], [x0, y0], [x0, c], [x0 + c, 0]];
    /* trim: the ordinary cross has strips of depth s+tn; fix the first two lines so strips are s+tn tall (top strip y 0..y0) */
    cr.push([[x0, y0], [x1, y0]], [[x0, y1], [x1, y1]], [[x0, y0], [x0, y1]], [[x1, y0], [x1, y1]], [[x0, tn], [x1, tn]], [[x0, y1 + s], [x1, y1 + s]], [[x0 - s, y0], [x0 - s, y1]], [[x1 + s, y0], [x1 + s, y1]]);
    return { cut: o, cr: cr, w: x1 + s + tn, h: y1 + s + tn };
  }
  function rigid2(p) {
    var q = P(p), bt = Math.max(q.t, 2), tn = 15, gap = 1.5, hl = Math.max(Math.min(q.H * 0.3, 40), 15), cuts = [], cr = [], dims = [];
    var Lo = q.L + 2 * bt, Wo = q.W + 2 * bt, b = wrapSheet(Lo, Wo, q.H, tn, bt), Ll = Lo + 2 * bt + 2 * gap, Wl = Wo + 2 * bt + 2 * gap, l = wrapSheet(Ll, Wl, hl, tn, bt);
    cuts.push(b.cut); b.cr.forEach(function (c) { cr.push(c); });
    var dx = b.w + 20; cuts.push(l.cut.map(function (z) { return [z[0] + dx, z[1]]; })); l.cr.forEach(function (c) { cr.push(c.map(function (z) { return [z[0] + dx, z[1]]; })); });
    /* board pieces below, as extra cut shapes (grayboard thickness bt): base board, 2 long walls, 2 short walls, lid board, lid walls */
    var y = Math.max(b.h, l.h) + 20, x = 0, pieces = [[q.L + 2 * bt - 0, q.W + 2 * bt, 1], [q.L + 2 * bt, q.H, 2], [q.W, q.H, 2], [Ll - 2 * bt, Wl - 2 * bt, 1], [Ll - 2 * bt, hl, 2], [Wl - 4 * bt, hl, 2]];
    pieces.forEach(function (pc) { var n = pc[2]; for (var i = 0; i < n; i++) { cuts.push(rect(x, y, pc[0], pc[1])); x += pc[0] + 6; } });
    dims.push({ a: [0, y - 8], b: [x - 6, y - 8], text: 'Board pieces (grayboard ' + r1(bt) + ' mm)', side: 'h' });
    return wrap(cuts, cr, dims, q.L, q.W, q.bad, ['rigid']);
  }
  /* divider grid insert: A pieces (length L, slots from the bottom edge) and B pieces (length W, slots from the top edge) */
  function grid(p, nx, ny) {
    var q = P(p), sw = Math.max(q.t, 2), hh = q.H / 2, cuts = [], y = 0, i, j, L = q.L, W = q.W;
    function piece(len, n, fromTop, y0) {
      var o = [[0, y0], [len, y0], [len, y0 + q.H]], k, xs = [];
      for (k = n - 1; k >= 1; k--) xs.push(k * len / n);
      if (fromTop) { /* slots from top edge: walk along the top edge left to right */
        o = [[0, y0 + q.H], [0, y0]]; for (k = 1; k < n; k++) { var c = k * len / n; o.push([c - sw / 2, y0], [c - sw / 2, y0 + hh], [c + sw / 2, y0 + hh], [c + sw / 2, y0]); } o.push([len, y0], [len, y0 + q.H], [0, y0 + q.H]);
      } else { o = [[0, y0], [len, y0], [len, y0 + q.H]]; for (k = n - 1; k >= 1; k--) { var d = k * len / n; o.push([d + sw / 2, y0 + q.H], [d + sw / 2, y0 + hh], [d - sw / 2, y0 + hh], [d - sw / 2, y0 + q.H]); } o.push([0, y0 + q.H], [0, y0]); }
      return o;
    }
    for (i = 0; i < ny - 1; i++) { cuts.push(piece(L, nx, false, y)); y += q.H + 6; }
    for (j = 0; j < nx - 1; j++) { cuts.push(piece(W, ny, true, y)); y += q.H + 6; }
    if (cuts.length === 0) cuts.push(rect(0, 0, 10, 10));
    return wrap(cuts, [], [{ a: [0, -8], b: [L, -8], text: 'A x' + (ny - 1) + '  L ' + r1(L), side: 'h' }], L, W, q.bad, ['insert']);
  }
  /* U-fold insert: top flap | wall | base | wall | top flap, width = L */
  function ufold(p) {
    var q = P(p), fl = Math.min(q.H * 0.5, 25), y = q.L, xs = [0, fl, fl + q.H, fl + q.H + q.W, fl + 2 * q.H + q.W, 2 * fl + 2 * q.H + q.W], c = 4;
    var o = [[0, c], [c, 0], [xs[5] - c, 0], [xs[5], c], [xs[5], y - c], [xs[5] - c, y], [c, y], [0, y - c], [0, c]];
    var cr = [[[xs[1], 0], [xs[1], y]], [[xs[2], 0], [xs[2], y]], [[xs[3], 0], [xs[3], y]], [[xs[4], 0], [xs[4], y]]];
    return wrap([o], cr, [{ a: [xs[2], -8], b: [xs[3], -8], text: 'W ' + r1(q.W), side: 'h' }, { a: [xs[5] + 8, 0], b: [xs[5] + 8, y], text: 'L ' + r1(q.L), side: 'v' }], q.L, q.W, q.bad, ['insert']);
  }
  G._b2 = { tray: tray, place: place, wrap: wrap, P: P, rect: rect, rrect: rrect, arc: arc, r1: r1, dedupe: dedupe };
  var X = {
    b2_tray_dbl: function (p) { return trayStyle(p, { dbl: 1 }); }, b2_tray_hand: function (p) { return trayStyle(p, { hand: 1 }); }, b2_tray_dbl_hand: function (p) { return trayStyle(p, { dbl: 1, hand: 1 }); },
    b2_tray_notch: function (p) { return trayStyle(p, { notch: 1 }); }, b2_tray_lowhand: function (p) { return trayStyle(p, { low: 1, hand: 1 }); },
    b2_lid_deep: function (p) { return lidBox(p, 0.7, {}); }, b2_lid_shoe: function (p) { return lidBox(p, 1, {}); }, b2_lid_notch: function (p) { return lidBox(p, 0.5, { lnotch: 1 }); }, b2_lid_shallow: function (p) { return lidBox(p, 0.25, {}); }, b2_lid_win: function (p) { return lidBox(p, 0.25, { win: 1 }); }, b2_lid_deep_win: function (p) { return lidBox(p, 0.7, { win: 1 }); },
    b2_store_hand: function (p) { return lidBox(p, 0.6, { hand: 1 }); }, b2_store_dbl: function (p) { return lidBox(p, 0.6, { dbl: 1, hand: 1 }); },
    b2_rigid2: rigid2,
    b2_ins_2x2: function (p) { return grid(p, 2, 2); }, b2_ins_3x2: function (p) { return grid(p, 3, 2); }, b2_ins_3x3: function (p) { return grid(p, 3, 3); }, b2_ins_4x3: function (p) { return grid(p, 4, 3); }, b2_ins_6x1: function (p) { return grid(p, 6, 1); }, b2_ins_u: ufold
  };
  G.build = function (p) { var f = p && X[p.type]; return f ? f(p) : prev(p); };
  G.BATCH2_TYPES = Object.keys(X);
  var N = function (a, b, c) { return [a, b, c]; };
  G.CATALOG.push(
    { ar: 'صواني (دفعة 2)', en: 'Trays (batch 2)', items: [N('b2_tray_dbl', 'صينية بجدار مزدوج (أمامي/خلفي)', 'Tray, double-wall front/back'), N('b2_tray_hand', 'صينية بفتحات يد', 'Tray with hand holes'), N('b2_tray_dbl_hand', 'صينية جدار مزدوج + فتحات يد', 'Double-wall tray + hand holes'), N('b2_tray_notch', 'صينية بفتحة إصبع في الواجهة', 'Tray with finger notch'), N('b2_tray_lowhand', 'صينية واجهة منخفضة + فتحات يد', 'Low-front tray + hand holes')] },
    { ar: 'علب بغطاء منفصل (دفعة 2)', en: 'Boxes with separate lid (batch 2)', items: [N('b2_lid_shallow', 'غطاء قليل العمق (25%)', 'Shallow lid (25%)'), N('b2_lid_deep', 'غطاء عميق (70%)', 'Deep lid (70%)'), N('b2_lid_shoe', 'علبة حذاء (غطاء كامل)', 'Shoe box (full-depth lid)'), N('b2_lid_notch', 'غطاء بفتحة إصبع', 'Lid with finger notch'), N('b2_lid_win', 'غطاء بنافذة (قليل العمق)', 'Shallow lid with window'), N('b2_lid_deep_win', 'غطاء عميق بنافذة', 'Deep lid with window')] },
    { ar: 'علب تخزين (دفعة 2)', en: 'Storage boxes (batch 2)', items: [N('b2_store_hand', 'علبة تخزين بفتحات يد + غطاء', 'Storage box, hand holes + lid'), N('b2_store_dbl', 'علبة تخزين جدار مزدوج + فتحات يد', 'Storage box, double-wall + hand holes')] },
    { ar: 'علب ريجيد (دفعة 2)', en: 'Rigid boxes (batch 2)', items: [N('b2_rigid2', 'ريجيد: قاعدة + غطاء (ورق تغليف + قطع كرتون جراي)', 'Rigid: base + lid (wrap sheets + grayboard pieces)')] },
    { ar: 'فواصل وحشوات (دفعة 2)', en: 'Inserts (batch 2)', items: [N('b2_ins_2x2', 'فاصل شبكي 2×2', 'Divider grid 2x2'), N('b2_ins_3x2', 'فاصل شبكي 3×2', 'Divider grid 3x2'), N('b2_ins_3x3', 'فاصل شبكي 3×3', 'Divider grid 3x3'), N('b2_ins_4x3', 'فاصل شبكي 4×3', 'Divider grid 4x3'), N('b2_ins_6x1', 'فواصل صف واحد (6 خانات)', 'Single-row dividers (6 cells)'), N('b2_ins_u', 'حشوة U مطوية بألسنة', 'U-fold insert with flaps')] }
  );
  G.STYLES = G.STYLES.concat(Object.keys(X));
})(this);
