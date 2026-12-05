/* FV Pack Studio v1.6 batch 1 - closure engine. Original code, ES5. One 4-panel carton body (glue | L | W | L | W)
   with any TOP closure + any BOTTOM closure + optional window. Standard packaging construction, not copied templates.
   Units mm, y down. Result shape = FVGeo.build result. Always make a paper mock-up before production. */
(function (root) {
  var G = root.FVGeo; if (!G) throw new Error('FVGeo missing');
  var prev = G.build;
  function arc(cx, cy, r, a0, a1, n) { var o = [], i; for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }
  function circle(cx, cy, r) { var o = arc(cx, cy, r, 0, 2 * Math.PI, 24); return o; }
  function rrect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); var o = [];
    o = o.concat(arc(x + w - r, y + r, r, -Math.PI / 2, 0, 4), arc(x + w - r, y + h - r, r, 0, Math.PI / 2, 4), arc(x + r, y + h - r, r, Math.PI / 2, Math.PI, 4), arc(x + r, y + r, r, Math.PI, 1.5 * Math.PI, 4));
    o.push(o[0].slice()); return o;
  }
  function r1(v) { return Math.round(v * 10) / 10; }
  function hd(x1, x2, y, t) { return { a: [x1, y], b: [x2, y], text: t, side: 'h' }; }
  function vd(y1, y2, x, t) { return { a: [x, y1], b: [x, y2], text: t, side: 'v' }; }

  /* feature of one closure on one panel. Local coords: u along the edge (a..b), v outward depth (>=0).
     ctx: L W H tk s(slot gap) ov. Returns {pts:[[u,v]..] left->right, cr:[[[u,v],[u,v]]..], holes:[polygons in u,v]} or null */
  function feature(kind, k, a, b, c) {
    var W = c.W, tk = c.tk, ch = 5, d, pts, cr = [], holes = [], cx = (a + b) / 2, wd = b - a;
    var dust = Math.min(W * 0.6, W + tk - 2);
    function flap(depth, cham) { cr.push([[a, 0], [b, 0]]); return [[a, 0], [a + cham, depth], [b - cham, depth], [b, 0]]; }
    if (kind === 'open') return null;
    if (kind === 'carry') {
      var rh = 0.45 * W, rs = Math.sqrt(rh * rh + (W / 2) * (W / 2)), hh = 25, hw = wd * 0.6, hs = Math.min(40, hw * 0.6);
      if (k % 2 === 0) { cr.push([[a, 0], [b, 0]], [[cx, 0], [cx, rh]]); return { pts: [[a, 0], [cx, rh], [b, 0]], cr: cr, holes: holes }; }
      cr.push([[a, 0], [b, 0]], [[cx - hw / 2, rs], [cx + hw / 2, rs]]);
      holes.push(rrect(cx - hs / 2, rs + hh / 2 - 4, hs, 8, 4));
      return { pts: [[a, 0], [a, rs], [cx - hw / 2, rs], [cx - hw / 2 + 3, rs + hh], [cx + hw / 2 - 3, rs + hh], [cx + hw / 2, rs], [b, rs], [b, 0]], cr: cr, holes: holes };
    }
    if (kind === 'slot') return { pts: flap(W / 2, 0), cr: cr, holes: holes };
    if (kind === 'full') { d = (k % 2 === 1) ? W : W / 2; return { pts: flap(d, 0), cr: cr, holes: holes }; }
    if (kind === 'ovl') { d = (k % 2 === 1) ? W / 2 + c.ov : W / 2; return { pts: flap(d, 0), cr: cr, holes: holes }; }
    if (kind === 'crash') {
      /* odd panels: short flap f1; even panels: long flap f2 with 45 degree creases (own construction) */
      var f1 = W * 0.5 + 2, f2 = Math.max(W * 0.9, W / 2 + 4); d = (k % 2 === 1) ? f1 : f2;
      cr.push([[a, 0], [b, 0]]);
      if (k % 2 === 0) { cr.push([[a, 0], [a + W / 2, W / 2]], [[b, 0], [b - W / 2, W / 2]], [[a + W / 2, W / 2], [b - W / 2, W / 2]]); }
      return { pts: [[a, 0], [a + ch, d], [b - ch, d], [b, 0]], cr: cr, holes: holes };
    }
    if (kind === 'buckle') {
      var fb = feature('crash', k, a, b, c);
      if (k % 2 === 0) fb.holes.push(rrect(cx - 8, W * 0.55, 16, 1.6, 0.8));
      return fb;
    }
    if (kind === 'flip') {
      if (k === c.lid) { cr.push([[a, 0], [b, 0]], [[a, W], [b, W]]); return { pts: [[a, 0], [a, W], [a + 3, W + 8], [b - 3, W + 8], [b, W], [b, 0]], cr: cr, holes: holes }; }
      if (k % 2 === 0) return { pts: flap(W * 0.9, 3), cr: cr, holes: holes };
      return { pts: [[a, 0], [b, 0]], cr: [[[a, 0], [b, 0]]], holes: holes };
    }
    if (kind === 'gablefin' || kind === 'house') {
      var rh2 = 0.45 * W, rs2 = Math.sqrt(rh2 * rh2 + (W / 2) * (W / 2)), fh = W * 0.5;
      if (k % 2 === 0) { cr.push([[a, 0], [b, 0]]); if (kind === 'gablefin') cr.push([[cx, 0], [cx, rh2]]); return { pts: [[a, 0], [cx, rh2], [b, 0]], cr: cr, holes: holes }; }
      if (kind === 'house') { cr.push([[a, 0], [b, 0]]); return { pts: [[a, 0], [a + 3, rs2], [b - 3, rs2], [b, 0]], cr: cr, holes: holes }; }
      cr.push([[a, 0], [b, 0]], [[a, rs2], [b, rs2]]);
      return { pts: [[a, 0], [a, rs2], [a + 3, rs2 + fh], [b - 3, rs2 + fh], [b, rs2], [b, 0]], cr: cr, holes: holes };
    }
    if (kind === 'button' && k === c.opp) {
      return { pts: [[a, 0], [b, 0]], cr: [[[a, 0], [b, 0]]], holes: [rrect(cx - 9, -12, 18, 1.6, 0.8)] };
    }
    /* tuck family: kind = tuck|round|notch|hang, lid panel = c.lid (3 top, 3 or 1 bottom) */
    if (k === c.lid) {
      var yl = W, yk = W + tk, r = Math.min(8, tk, wd / 4), tp;
      cr.push([[a, 0], [b, 0]], [[a, yl], [b, yl]]);
      if (kind === 'round') tp = [[a, 0], [a, yl], [a, yk - r]].concat(arc(a + r, yk - r, r, Math.PI, Math.PI / 2, 5), arc(b - r, yk - r, r, Math.PI / 2, 0, 5), [[b, yl], [b, 0]]);
      else if (kind === 'arc') { var ap = [], ai; for (ai = 0; ai <= 14; ai++) { var th = Math.PI - Math.PI * ai / 14; ap.push([cx + (wd / 2) * Math.cos(th), yl + tk * 1.2 * Math.sin(th)]); } tp = [[a, 0]].concat(ap, [[b, 0]]); }
      else if (kind === 'button') tp = [[a, 0], [a, yl], [cx - 8, yl], [cx - 8, yl + 7], [cx + 8, yl + 7], [cx + 8, yl], [b, yl], [b, 0]];
      else tp = [[a, 0], [a, yl], [a + 4, yk], [b - 4, yk], [b, yl], [b, 0]];
      if (kind === 'hang') {
        var hw = Math.min(70, wd * 0.5), hh = 22, hx0 = cx - hw / 2;
        tp = [[a, 0], [a, yl], [a + 4, yk], [hx0, yk], [hx0 + 3, yk + hh], [hx0 + hw - 3, yk + hh], [hx0 + hw, yk], [b - 4, yk], [b, yl], [b, 0]];
        holes.push(rrect(cx - 3, yk + hh / 2 - 3, 6, 6, 3)); /* hang hole */
      }
      return { pts: tp, cr: cr, holes: holes };
    }
    if (k % 2 === 0) { return { pts: flap(dust, ch), cr: cr, holes: holes }; } /* dust flaps on W panels */
    if (kind === 'notch' && k === c.opp) { /* thumb notch in the panel facing the lid hinge */
      var rn = Math.min(14, wd / 5), np = [[a, 0], [cx - rn, 0]], j, ar = arc(cx, 0, rn, Math.PI, 0, 12); for (j = 0; j < ar.length; j++) np.push([ar[j][0], -Math.abs(ar[j][1])]); np.push([cx + rn, 0], [b, 0]);
      return { pts: np, cr: [], holes: holes };
    }
    return { pts: [[a, 0], [b, 0]], cr: [[[a, 0], [b, 0]]], holes: holes, plain: true };
  }

  function carton(p, top, bot, win) {
    var t = Math.max(0, +p.thick || 0), L = Math.max(+p.L || 0, 10) + t, W = Math.max(+p.W || 0, 10) + t, H = Math.max(+p.H || 0, 10), g = Math.max(+p.glue || 0, 5), s = Math.max(isFinite(+p.slot) ? +p.slot : 6, t), tk = (+p.tuck > 0) ? +p.tuck : 15;
    var warn = []; if (!(p.L > 5 && p.W > 5 && p.H > 5)) warn.push('dims');
    if (g > Math.min(L, W)) { g = Math.min(L, W); warn.push('glue'); }
    if (s > Math.min(L, W) / 2) { s = Math.min(L, W) / 2; warn.push('slot'); }
    var pw = [L, W, L, W], xs = [g], i, k;
    for (i = 0; i < 4; i++) xs.push(xs[i] + pw[i]);
    var cT = { W: W, tk: tk, lid: 3, opp: 1, ov: Math.max(W * 0.2, 12) }, cB = { W: W, tk: tk, lid: (bot.rev ? 1 : 3), opp: (bot.rev ? 3 : 1), ov: cT.ov };
    var isTuck = function (kd) { return kd === 'tuck' || kd === 'round' || kd === 'notch' || kd === 'hang'; };
    /* pass 1: depth of each side */
    function side(kind, ctx, dir, y0) {
      var out = { pts: [], cr: [], holes: [], depth: 0 }, f, a, b, q, m;
      for (k = 1; k <= 4; k++) {
        a = xs[k - 1] + s / 2; b = xs[k] - s / 2;
        f = feature(kind, k, a, b, ctx);
        if (!f) continue;
        var pp = f.pts.map(function (z) { return [z[0], y0 + dir * z[1]]; });
        if (dir < 0) out.pts.push(pp); else out.pts.unshift(pp.slice().reverse());
        f.cr.forEach(function (c) { out.cr.push(c.map(function (z) { return [z[0], y0 + dir * z[1]]; })); });
        f.holes.forEach(function (h) { out.holes.push(h.map(function (z) { return [z[0], y0 + dir * z[1]]; })); });
        for (m = 0; m < f.pts.length; m++) if (f.pts[m][1] > out.depth) out.depth = f.pts[m][1];
      }
      return out;
    }
    var tkind = top.kind, bkind = bot.kind, tm = side(tkind, cT, -1, 0), bm = side(bkind, cB, 1, 0);
    var yt = tm.depth, yb = yt + H, total = yb + bm.depth, cuts = [], creases = [], holes = [];
    tm = side(tkind, cT, -1, yt); bm = side(bkind, cB, 1, yb);
    var c0 = Math.min(10, H / 4), rl = Math.min(1.5, c0 / 2), ol = [[g, yt]];
    tm.pts.forEach(function (seg) { seg.forEach(function (q) { ol.push(q); }); });
    ol.push([xs[4], yt], [xs[4], yb]);
    bm.pts.forEach(function (seg) { seg.forEach(function (q) { ol.push(q); }); });
    ol.push([g, yb], [g, yb - rl], [0, yb - c0], [0, yt + c0], [g, yt + rl], [g, yt]);
    /* remove consecutive duplicates */
    var cl = [ol[0]]; for (i = 1; i < ol.length; i++) { var pq = cl[cl.length - 1]; if (Math.abs(pq[0] - ol[i][0]) > 1e-6 || Math.abs(pq[1] - ol[i][1]) > 1e-6) cl.push(ol[i]); }
    cuts.push(cl);
    creases = creases.concat(tm.cr, bm.cr);
    for (k = 1; k <= 4; k++) creases.push([[xs[k], k === 1 ? yt + rl : yt], [xs[k], k === 1 ? yb - rl : yb]]);
    holes = holes.concat(tm.holes, bm.holes);
    /* window: on panel 1 (front L face): 60% x 60% with rounded corners, plus film patch size note */
    var dims = [], k2;
    if (win) { var wx = xs[0] + L * 0.2, wy = yt + H * 0.2, ww = L * 0.6, wh = H * 0.6; holes.push(rrect(wx, wy, ww, wh, Math.min(6, ww / 4, wh / 4))); dims.push(hd(wx, wx + ww, yt + H * 0.2 - 5, 'Win ' + r1(ww) + 'x' + r1(wh))); }
    for (k2 = 0; k2 < holes.length; k2++) cuts.push(holes[k2]);
    dims.unshift(vd(yt, yb, xs[4] + 8, 'H ' + r1(H)));
    for (k2 = 1; k2 <= 4; k2++) dims.push(hd(xs[k2 - 1], xs[k2], -8, (k2 % 2 ? 'L ' : 'W ') + r1(pw[k2 - 1])));
    /* normalise: bounding box of the outer contour to 0,0 */
    var minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
    cl.forEach(function (q) { if (q[0] < minx) minx = q[0]; if (q[0] > maxx) maxx = q[0]; if (q[1] < miny) miny = q[1]; if (q[1] > maxy) maxy = q[1]; });
    function mv(arr) { return arr.map(function (l) { return l.map(function (q) { return [q[0] - minx, q[1] - miny]; }); }); }
    var regs = []; for (k = 1; k <= 4; k++) regs.push({ id: 'P' + k, x: xs[k] - pw[k - 1] - minx, y: yt - miny, w: pw[k - 1], h: H, parent: k > 1 ? 'P' + (k - 1) : null, hinge: 'right' });
    regs.push({ id: 'G', x: 0, y: yt - miny, w: g, h: H, parent: 'P1', hinge: 'left' });
    return { width: maxx - minx, height: maxy - miny, cuts: mv(cuts), creases: mv(creases), regions: regs, xs: xs.map(function (x) { return x - minx; }), top: yt - miny, body: yb - miny, Lp: L, Wp: W,
      warnings: warn, dims: dims.map(function (d) { return { a: [d.a[0] - minx, d.a[1] - miny], b: [d.b[0] - minx, d.b[1] - miny], text: d.text, side: d.side }; }), bodyOnly3d: true };
  }
  var T = function (kind) { return { kind: kind }; };
  var X = {
    c_tuck_notch: [T('notch'), T('tuck')], c_tuck_round: [T('round'), T('round')], c_tuck_hang: [T('hang'), T('tuck')],
    c_rte_round: [T('round'), { kind: 'round', rev: 1 }], c_rte_notch: [T('notch'), { kind: 'tuck', rev: 1 }],
    c_tuck_slot: [T('tuck'), T('slot')], c_tuck_full: [T('tuck'), T('full')], c_tuck_crash: [T('tuck'), T('crash')], c_round_crash: [T('round'), T('crash')], c_notch_crash: [T('notch'), T('crash')], c_hang_crash: [T('hang'), T('crash')],
    c_crash_open: [T('open'), T('crash')], c_open_tuck: [T('open'), T('tuck')], c_open_slot: [T('open'), T('slot')],
    c_slot_crash: [T('slot'), T('crash')], c_full_crash: [T('full'), T('crash')],
    c_fefco0202: [T('ovl'), T('ovl')],
    c_arc_arc: [T('arc'), T('arc')], c_arc_crash: [T('arc'), T('crash')], c_arc_tuck: [T('arc'), T('tuck')], c_button_tuck: [T('button'), T('tuck')], c_button_crash: [T('button'), T('crash')],
    c_house_slot: [T('house'), T('slot')], c_milk: [T('gablefin'), T('slot')], c_flip_tuck: [T('flip'), T('tuck')], c_buckle: [T('slot'), T('buckle')], c_capsule: [T('notch'), T('tuck'), 1], c_hangflip_win: [T('hang'), T('flip'), 1], c_slot_open: [T('slot'), T('open')], c_open_open: [T('open'), T('open')], c_full_full: [T('full'), T('full')], c_crash_crash: [T('crash'), T('crash')], c_open_full: [T('open'), T('full')], c_ovl_open: [T('ovl'), T('open')],
    c_carry_crash: [T('carry'), T('crash')], c_carry_slot: [T('carry'), T('slot')], w_carry_crash: [T('carry'), T('crash'), 1],
    w_tuck: [T('tuck'), T('tuck'), 1], w_rte: [T('tuck'), { kind: 'tuck', rev: 1 }, 1], w_round: [T('round'), T('round'), 1], w_crash: [T('tuck'), T('crash'), 1], w_hang: [T('hang'), T('crash'), 1], w_slot: [T('slot'), T('slot'), 1]
  };
  var prev2 = G.build;
  G.build = function (p) { var d = p && X[p.type]; return d ? carton(p, d[0], d[1], d[2]) : prev2(p); };
  G.CLOSURE_TYPES = Object.keys(X); G._carton = carton;
  var N = function (id, ar, en) { return [id, ar, en]; };
  G.CATALOG.push(
    { ar: 'علب كرتون: تقفيلات مختلفة (دفعة 1)', en: 'Cartons: closure variations (batch 1)', items: [
      N('c_tuck_notch', 'تاك إند بفتحة إبهام', 'Tuck end with thumb notch'), N('c_tuck_round', 'تاك إند بلسان مدوّر (فوق وتحت)', 'Round-tongue tuck end'),
      N('c_tuck_hang', 'علبة تعليق (لسان بثقب) + تاك أسفل', 'Hang-tab box + tuck bottom'), N('c_rte_round', 'تاك عكسي بلسان مدوّر', 'Reverse tuck, round tongue'), N('c_rte_notch', 'تاك عكسي بفتحة إبهام', 'Reverse tuck, thumb notch'),
      N('c_tuck_slot', 'غطاء تاك + قاع مفتوح مقفول بلسانات (RSC)', 'Tuck top + slotted bottom'), N('c_tuck_full', 'غطاء تاك + قاع بلسانات كاملة', 'Tuck top + full-flap bottom'),
      N('c_tuck_crash', 'غطاء تاك + قاع كراش/أوتو لوك', 'Tuck top + auto/crash-lock bottom'), N('c_round_crash', 'لسان مدوّر + قاع كراش/أوتو لوك', 'Round tuck + auto/crash-lock bottom'), N('c_notch_crash', 'فتحة إبهام + قاع كراش/أوتو لوك', 'Thumb notch + auto/crash-lock bottom'), N('c_hang_crash', 'علبة تعليق + قاع كراش/أوتو لوك', 'Hang-tab + auto/crash-lock bottom'),
      N('c_crash_open', 'قاع كراش/أوتو لوك + أعلى مفتوح', 'Crash-lock bottom, open top'), N('c_open_tuck', 'أعلى مفتوح + قاع تاك', 'Open top, tuck bottom'), N('c_open_slot', 'أعلى مفتوح + قاع لسانات', 'Open top, slotted bottom'),
      N('c_slot_crash', 'لسانات علوية + قاع كراش/أوتو لوك', 'Slotted top + auto/crash-lock bottom'), N('c_full_crash', 'لسانات كاملة + قاع كراش/أوتو لوك', 'Full-flap top + auto/crash-lock bottom'),
      N('c_fefco0202', 'FEFCO 0202 (لسانات متراكبة)', 'FEFCO 0202 overlap slotted')] },
    { ar: 'علب بنافذة شفافة (دفعة 1)', en: 'Window cartons (batch 1)', items: [
      N('w_tuck', 'علبة تاك بنافذة', 'Tuck end with window'), N('w_rte', 'تاك عكسي بنافذة', 'Reverse tuck with window'), N('w_round', 'لسان مدوّر بنافذة', 'Round tuck with window'),
      N('w_crash', 'تاك + كراش/أوتو لوك بنافذة', 'Tuck + auto/crash-lock with window'), N('w_hang', 'علبة تعليق + كراش/أوتو لوك بنافذة', 'Hang-tab + auto/crash-lock with window'), N('w_slot', 'RSC بنافذة', 'RSC with window')] }
  );
  G.STYLES = G.STYLES.concat(Object.keys(X));
})(this);
