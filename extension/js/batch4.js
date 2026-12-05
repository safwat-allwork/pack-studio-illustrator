/* FV Pack Studio v1.6.4 batch 4 - handle-top boxes (in closures.js), drawer boxes, flip-top rigid, folded paper, extra bags. Original code, ES5.
   Needs closures.js, batch2.js and batch3.js. Units mm, y down. Make a paper mock-up first. */
(function (root) {
  var G = root.FVGeo; if (!G || !G._b2) throw new Error('FVGeo/batch2 missing');
  var B = G._b2, prev = G.build, arc = B.arc, rrect = B.rrect, rect = B.rect, r1 = B.r1, P = B.P, wrap = B.wrap, dedupe = B.dedupe;
  function hd(x1, x2, y, t) { return { a: [x1, y], b: [x2, y], text: t, side: 'h' }; }
  function vd(y1, y2, x, t) { return { a: [x, y1], b: [x, y2], text: t, side: 'v' }; }
  function close(pts) { var d = dedupe(pts); d.push(d[0].slice()); return d; }
  function shift(arr, dx, dy) { return arr.map(function (l) { return l.map(function (q) { return [q[0] + dx, q[1] + dy]; }); }); }
  function bb(cuts) { var b = [1e9, 1e9, -1e9, -1e9]; cuts.forEach(function (c) { c.forEach(function (q) { if (q[0] < b[0]) b[0] = q[0]; if (q[1] < b[1]) b[1] = q[1]; if (q[0] > b[2]) b[2] = q[0]; if (q[1] > b[3]) b[3] = q[1]; }); }); return b; }

  /* open sleeve with arbitrary panel widths pw[4], length len, glue flap g */
  function rawSleeve(pw, len, g, win) {
    var xs = [g], i, c0 = Math.min(10, len / 4), rl = Math.min(1.5, c0 / 2), cuts, cr = [];
    for (i = 0; i < 4; i++) xs.push(xs[i] + pw[i]);
    var o = [[g, 0], [xs[4], 0], [xs[4], len], [g, len], [g, len - rl], [0, len - c0], [0, c0], [g, rl], [g, 0]];
    cuts = [close(o)]; for (i = 0; i <= 4; i++) cr.push([[xs[i], 0], [xs[i], len]]);
    if (win) cuts.push(rrect(xs[0] + pw[0] * 0.15, len * 0.2, pw[0] * 0.7, len * 0.6, 6));
    return { cuts: cuts, cr: cr };
  }
  /* drawer box: drawer tray (finger notch in the front) + outer sleeve. Sleeve inside = drawer outside + 1 mm clearance each side */
  function drawer(p, win) {
    var q = P(p), t = Math.max(q.t, 0), cl = 1 + t, tr = B.tray(q.L, q.W, q.H, q.H, q.H, { notch: 1 }), cuts = [], cr = [];
    B.place(tr, 0, 0, cuts, cr);
    var a = q.W + 2 * cl + 2 * t, b = q.H + 2 * cl + 2 * t, sl = rawSleeve([a, b, a, b], q.L * 0.98, q.g, win), dx = tr.x1 + q.H + q.H * 0.9 + 20;
    sl.cuts.forEach(function (c) { cuts.push(shift([c], dx, 0)[0]); }); sl.cr.forEach(function (c) { cr.push(shift([c], dx, 0)[0]); });
    return wrap(cuts, cr, [hd(tr.x0, tr.x1, tr.y3 + 8, 'Drawer L ' + r1(q.L)), hd(dx, dx + q.g + 2 * (a + b), -8, 'Sleeve ' + r1(a) + 'x' + r1(b))], q.L, q.W, q.bad);
  }
  /* flip-top (book style) rigid box. One wrap sheet: lid cross, hinge gap, base cross. Plus grayboard pieces underneath */
  function rigidBook(p) {
    var q = P(p), bt = Math.max(q.t, 2), tn = 15, c = 4, Lo = q.L + 2 * bt, Wo = q.W + 2 * bt, hb = q.H, hl = Math.max(Math.min(q.H * 0.35, 45), 15);
    var sl = hl + bt, sb = hb + bt, sg = 2 * bt + 2, x0 = Math.max(sl, sb) + tn, x1 = x0 + Lo;
    var ya = sl + tn, yb = ya + Wo, yc = yb + sl, yd = yc + sg, ye = yd + sb, yf = ye + Wo, total = yf + sb + tn;
    function sideR(s, y0, y1) { var w = s + tn; return [[x1, y0], [x1 + s, y0], [x1 + w - c, y0 + c], [x1 + w, y0 + c], [x1 + w, y1 - c], [x1 + w - c, y1 - c], [x1 + s, y1], [x1, y1]]; }
    function sideL(s, y0, y1) { return sideR(s, y0, y1).map(function (z) { return [x0 - (z[0] - x1), z[1]]; }).reverse(); }
    var o = [[x0 + c, 0], [x1 - c, 0], [x1, c]].concat(sideR(sl, ya, yb), sideR(sb, ye, yf), [[x1, total - c], [x1 - c, total], [x0 + c, total], [x0, total - c]], sideL(sb, ye, yf), sideL(sl, ya, yb), [[x0, c], [x0 + c, 0]]);
    var cr = [[[x0, tn], [x1, tn]], [[x0, ya], [x1, ya]], [[x0, yb], [x1, yb]], [[x0, yc], [x1, yc]], [[x0, yd], [x1, yd]], [[x0, ye], [x1, ye]], [[x0, yf], [x1, yf]], [[x0, total - tn], [x1, total - tn]],
      [[x0, ya], [x0, yb]], [[x1, ya], [x1, yb]], [[x0, ye], [x0, yf]], [[x1, ye], [x1, yf]]];
    var cuts = [close(o)], pcs = [[Lo, Wo, 1, 'lid board'], [Lo, hl, 2, 'lid front/back'], [Wo, hl, 2, 'lid sides'], [Lo, sg, 1, 'spine'], [Lo, Wo, 1, 'base board'], [Lo, hb, 2, 'base front/back'], [Wo - 2 * bt, hb, 2, 'base sides']], x = 0, y = total + 20, n, i;
    pcs.forEach(function (pc) { n = pc[2]; for (i = 0; i < n; i++) { cuts.push(rect(x, y, pc[0], pc[1])); x += pc[0] + 6; } });
    return wrap(cuts, cr, [vd(ya, yb, x1 + 8 + sl, 'Lid ' + r1(Wo)), vd(ye, yf, x1 + 8 + sb, 'Base ' + r1(Wo)), hd(x0, x1, -8, 'L ' + r1(Lo)), hd(0, Math.max(x, 10), y - 8, 'Grayboard ' + r1(bt) + ' mm (lid board / hinge strip / base walls)')], q.L, q.W, q.bad);
  }
  /* folded paper: flat width L, height H, panel widths from a ratio list. */
  function fold(p, ratios, adj) {
    var L = Math.max(+p.L || 0, 20), H = Math.max(+p.H || 0, 20), bad = !(p.L > 5 && p.H > 5), tot = 0, i, xs = [0], cr = [], pw = [];
    ratios.forEach(function (r) { tot += r; });
    for (i = 0; i < ratios.length; i++) pw.push(L * ratios[i] / tot);
    if (adj) { pw[pw.length - 1] -= adj; pw[0] += adj; } /* C-fold: inner flap 3 mm shorter */
    for (i = 0; i < pw.length; i++) xs.push(xs[i] + pw[i]);
    for (i = 1; i < pw.length; i++) cr.push([[xs[i], 0], [xs[i], H]]);
    var d = []; for (i = 0; i < pw.length; i++) d.push(hd(xs[i], xs[i + 1], -8, '' + r1(pw[i])));
    d.push(vd(0, H, L + 8, 'H ' + r1(H)));
    return wrap([rect(0, 0, L, H)], cr, d, L, L, bad);
  }
  function withExtras(res, rects, label) {
    var y = res.height + 20, x = 0;
    rects.forEach(function (r) { res.cuts.push(rect(x, y, r[0], r[1])); x += r[0] + 6; });
    var h = 0; rects.forEach(function (r) { if (r[1] > h) h = r[1]; });
    res.dims.push(hd(0, Math.max(x - 6, 10), y - 8, label)); res.height = y + h; if (x - 6 > res.width) res.width = x - 6;
    return res;
  }
  function ropeBag(p) {
    var q = P(p), r = prev({ type: 'b3_bag_rope', L: p.L, W: p.W, H: p.H, glue: p.glue, thick: p.thick });
    return withExtras(r, [[q.L - 4, 38], [q.L - 4, 38], [q.L - 6, q.W - 6]], 'Stiffener strips (top) x2 + bottom board');
  }
  function patchBag(p) {
    var q = P(p), r = prev({ type: 'b3_bag_plain', L: p.L, W: p.W, H: p.H, glue: p.glue, thick: p.thick }), pw = Math.min(120, q.L * 0.6);
    return withExtras(r, [[pw, 40], [pw, 40], [pw, 40], [pw, 40]], 'Handle patches x4 (glue inside the top hem, rope through)');
  }
  var X = {
    b4_drawer: function (p) { return drawer(p, 0); }, b4_drawer_win: function (p) { return drawer(p, 1); },
    b4_rigid_book: rigidBook,
    b4_fold_half: function (p) { return fold(p, [1, 1], 0); }, b4_fold_c: function (p) { return fold(p, [1, 1, 1], 1.5); }, b4_fold_z: function (p) { return fold(p, [1, 1, 1], 0); },
    b4_fold_gate: function (p) { return fold(p, [1, 2, 1], 0); }, b4_fold_acc4: function (p) { return fold(p, [1, 1, 1, 1], 0); },
    b4_bag_rope: ropeBag, b4_bag_patch: patchBag
  };
  G.build = function (p) { var f = p && X[p.type]; return f ? f(p) : prev(p); };
  G.BATCH4_TYPES = Object.keys(X);
  var N = function (a, b, c) { return [a, b, c]; };
  G.CATALOG.push(
    { ar: 'علب بمقبض علوي (دفعة 4)', en: 'Handle-top boxes (batch 4)', items: [N('c_carry_crash', 'مقبض علوي + قاع أوتو لوك (نوع FEFCO 0217)', 'Carry-handle top + auto-lock bottom'), N('c_carry_slot', 'مقبض علوي + قاع لسانات', 'Carry-handle top + slotted bottom'), N('w_carry_crash', 'مقبض علوي + أوتو لوك + نافذة', 'Carry-handle + auto-lock + window')] },
    { ar: 'أدراج وأكمام (دفعة 4)', en: 'Drawer boxes (batch 4)', items: [N('b4_drawer', 'علبة درج + كم خارجي', 'Drawer box + outer sleeve'), N('b4_drawer_win', 'علبة درج + كم بنافذة', 'Drawer box + sleeve with window')] },
    { ar: 'ريجيد فليب توب (دفعة 4)', en: 'Flip-top rigid (batch 4)', items: [N('b4_rigid_book', 'ريجيد فليب توب (غطاء بمفصلة) + قطع الجراي', 'Flip-top rigid: wrap sheet + grayboard pieces')] },
    { ar: 'بروشور وطيّات (دفعة 4)', en: 'Folded paper (batch 4)', items: [N('b4_fold_half', 'طية نصف (2 صفحة)', 'Half fold'), N('b4_fold_c', 'طية C (3 أجزاء)', 'C / letter fold'), N('b4_fold_z', 'طية Z', 'Z fold'), N('b4_fold_gate', 'طية بوابة (Gate)', 'Gate fold'), N('b4_fold_acc4', 'طية أكورديون 4', 'Accordion 4 panels')] },
    { ar: 'شنط (دفعة 4)', en: 'Bags (batch 4)', items: [N('b4_bag_rope', 'شنطة بحبل (Euro tote) + شرايط تقوية', 'Rope-handle bag + stiffeners'), N('b4_bag_patch', 'شنطة بباتشات مقبض ملفوف', 'Bag with handle patches')] }
  );
  G.STYLES = G.STYLES.concat(Object.keys(X));
})(this);
