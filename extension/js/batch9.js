/* FV Pack Studio v1.6.7 batch 9 - tags and cards, brochures, pouches (flat), envelopes, folders, inserts, tray and display extras, tapered and cube nets.
   Original code, ES5. Flat layouts of film and paper items show shape and seal lines only. Everything here is an approximation: paper proof first. */
(function (root) {
  var G = root.FVGeo; if (!G || !G._b8 || !G._b7) throw new Error('FVGeo/batch8 missing');
  var B = G._b2, K = G._b5, N = G._b8, V = G._b7, prev = G.build, P = B.P, wrap = B.wrap, rect = B.rect, rrect = B.rrect, r1 = B.r1, base = K.base, circ = K.circ;
  function hd(a, b, y, t) { return K.hd(a, b, y, '' + t); }
  function vd(a, b, x, t) { return K.vd(a, b, x, '' + t); }
  function ell(cx, cy, rx, ry, n) { var pts = [], i; for (i = 0; i < (n || 36); i++) { var t = 2 * Math.PI * i / (n || 36); pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } pts.push(pts[0].slice()); return pts; }
  function cl(pts) { var o = pts.slice(); o.push(o[0].slice()); return o; }
  function heart(w, h) { var pts = [], i, n = 48; for (i = 0; i < n; i++) { var t = 2 * Math.PI * i / n, x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); pts.push([w / 2 + x * w / 34, h * 0.45 - y * h / 30]); } return cl(pts); }
  function tagShape(shape, w, h) {
    switch (shape) {
      case 'rrect': return rrect(0, 0, w, h, Math.min(w, h) / 6);
      case 'round': return ell(w / 2, w / 2, w / 2, w / 2, 48);
      case 'oval': return ell(w / 2, h / 2, w / 2, h / 2, 48);
      case 'hex': return cl([[w * 0.25, 0], [w * 0.75, 0], [w, h / 2], [w * 0.75, h], [w * 0.25, h], [0, h / 2]]);
      case 'pent': return cl([[w / 2, 0], [w, h * 0.38], [w * 0.81, h], [w * 0.19, h], [0, h * 0.38]]);
      case 'tri': return cl([[w / 2, 0], [w, h], [0, h]]);
      case 'trap': return cl([[w * 0.15, 0], [w * 0.85, 0], [w, h], [0, h]]);
      case 'ladder': return cl([[w * 0.2, 0], [w * 0.8, 0], [w * 0.8, h * 0.3], [w * 0.9, h * 0.3], [w * 0.9, h * 0.6], [w, h * 0.6], [w, h], [0, h], [0, h * 0.6], [w * 0.1, h * 0.6], [w * 0.1, h * 0.3], [w * 0.2, h * 0.3]]);
      case 'heart': return heart(w, h);
      case 'ticket': { var pts = [[0, 0], [w, 0], [w, h * 0.4]], i; for (i = 0; i <= 12; i++) { var t = Math.PI / 2 + Math.PI * i / 12; pts.push([w + 0.0 + h * 0.1 * Math.cos(t - Math.PI / 2 * 0) * 0 - h * 0.1 * Math.sin(Math.PI * i / 12), h * 0.5 - h * 0.1 * Math.cos(Math.PI * i / 12)]); } pts.push([w, h], [0, h], [0, h * 0.6]); return cl(pts); }
      default: return rect(0, 0, w, h);
    }
  }
  function tag(p, shape, hole) {
    var q = P(p), w = q.L, h = shape === 'round' ? q.L : q.W, cuts = [tagShape(shape, w, h)], hy = shape === 'tri' ? h * 0.3 : 9;
    if (hole === 'round') cuts.push(circ(w / 2, hy, 3)); else if (hole === 'euro') cuts.push(rrect(w / 2 - 8, hy - 2, 16, 4, 2)); else if (hole === 'two') cuts.push(circ(w * 0.25, hy, 2.5), circ(w * 0.75, hy, 2.5));
    return wrap(cuts, [], [hd(0, w, h + 8, r1(w) + ' mm'), vd(0, h, w + 8, r1(h) + ' mm')], q.L, q.W, q.bad);
  }
  function foldCard(p, k) { var q = P(p), w = q.L * k, h = q.W, cr = [], i; for (i = 1; i < k; i++) cr.push([[q.L * i, 0], [q.L * i, h]]); return wrap([rrect(0, 0, w, h, 2)], cr, [hd(0, w, h + 8, r1(w))], q.L, q.W, q.bad); }
  function roll(p, n) { var q = P(p), x = 0, cr = [], pts = [], i, h = q.W; for (i = 0; i < n; i++) { var pw = q.L - i * 1.5; x += pw; if (i < n - 1) cr.push([[x, 0], [x, h]]); } return wrap([rect(0, 0, x, h)], cr, [hd(0, x, h + 8, 'Total ' + r1(x))], q.L, q.W, q.bad); }
  /* flat pouches */
  function pouch(p, kind) {
    var q = P(p), w = q.L, h = q.W, cuts = [], cr = [], s = 8;
    cuts.push(rect(0, 0, w, h));
    if (kind === 'p3' || kind === 'p3z') { cr.push([[s, s], [w - s, s]], [[s, h - s], [w - s, h - s]], [[s, s], [s, h - s]], [[w - s, s], [w - s, h - s]]); cuts.push(circ(s / 2, 25, 1.2)); if (kind === 'p3z') cr.push([[s, 30], [w - s, 30]], [[s, 34], [w - s, 34]]); }
    if (kind === 'pc' || kind === 'pcg') { cuts = [rect(0, 0, w + 10, h)]; cr.push([[w + 10 - 10, 0], [w - 0, h]]); cr = [[[w, 0], [w, h]], [[s, 0], [s, h]]]; if (kind === 'pcg') { cr.push([[w * 0.2, 0], [w * 0.2, h]], [[w * 0.8, 0], [w * 0.8, h]]); } cr.push([[0, s], [w + 10, s]], [[0, h - s], [w + 10, h - s]]); }
    if (kind === 'su' || kind === 'suz') { cr.push([[s, s], [w - s, s]], [[s, h - s], [w - s, h - s]], [[s, s], [s, h - s]], [[w - s, s], [w - s, h - s]]); var r = Math.min(w / 2 - s, h * 0.18); cr.push([[s, h * 0.2], [w / 2, h * 0.2 + r * 0.0]]); cr = cr.concat([[[s, h * 0.2], [w - s, h * 0.2]]]); cuts.push(ell(w / 2, h * 0.12, w / 2 - s, h * 0.1, 24)); if (kind === 'suz') cr.push([[s, 40], [w - s, 40]]); }
    if (kind === 'fb') { var d = w * 0.25; cr.push([[0, h - d], [w, h - d]], [[d, h - d], [d, h]], [[w - d, h - d], [w - d, h]], [[w / 2, h - d], [w / 2, h]], [[d, h - d], [0, h]], [[w - d, h - d], [w, h]]); }
    return wrap(cuts, cr, [hd(0, w, h + 8, 'W ' + r1(w)), vd(0, h, w + 8, 'H ' + r1(h))], q.L, q.W, q.bad);
  }
  /* envelopes built from polygons */
  function envelope(p, kind) {
    var q = P(p), L = q.L, W = q.W, polys = [[[0, 0], [L, 0], [L, W], [0, W]]], th = W * 0.55, bh = W * 0.45, sw = L * 0.28;
    var topFlap = kind === 'heart' ? null : [[0, 0], [L, 0], [L / 2, -th]];
    if (kind === 'butterfly') { polys.push([[0, 0], [L, 0], [L / 2, -W / 2]], [[0, W], [L, W], [L / 2, W + W / 2]], [[0, 0], [0, W], [-L / 2, W / 2]], [[L, 0], [L, W], [L + L / 2, W / 2]]); }
    else {
      if (kind === 'heart') { var hp = heart(L * 0.9, th * 1.6).map(function (pt) { return [pt[0] + L * 0.05, -pt[1] * (th / (th * 1.6)) * 1.0 + 0]; }); polys.push([[0, 0], [L, 0], [L * 0.85, -th * 0.4], [L / 2, -th], [L * 0.15, -th * 0.4]]); }
      else if (kind === 'round') polys.push([[0, 0], [L, 0], [L * 0.9, -th * 0.6], [L * 0.7, -th * 0.9], [L * 0.5, -th], [L * 0.3, -th * 0.9], [L * 0.1, -th * 0.6]]);
      else polys.push(topFlap);
      polys.push([[0, W], [L, W], [L * 0.85, W + bh], [L * 0.15, W + bh]]);
      polys.push([[0, 0], [0, W], [-sw, W * 0.85], [-sw, W * 0.15]], [[L, 0], [L, W], [L + sw, W * 0.85], [L + sw, W * 0.15]]);
    }
    var res = N.done(N.net(polys), [hd(0, L, -th - 10, 'L ' + r1(L)), vd(0, W, L + sw + 8, 'W ' + r1(W))], q);
    if (kind === 'zip') { res.creases.push([[0, W * 0.5 + 0], [0, W * 0.5]]); }
    var xm = (bbx(res)); if (kind === 'hang') res.cuts.push(circ(xm.cx, xm.y0 + 8, 3.5)); if (kind === 'zip') { res.creases.push([[xm.x0 + sw + 2, xm.y0 + th + 12], [xm.x1 - sw - 2, xm.y0 + th + 12]], [[xm.x0 + sw + 2, xm.y0 + th + 16], [xm.x1 - sw - 2, xm.y0 + th + 16]]); }
    return res;
  }
  function bbx(r) { var m = V.mid(r); return m; }
  /* folders */
  function folder(p, o) {
    var q = P(p), L = q.L, W = q.W, sp = o.spine || 4, polys = [], ph = W * (o.ph || 0.35), i;
    polys.push([[0, 0], [L, 0], [L, W], [0, W]]); /* front panel */
    polys.push([[-sp, 0], [0, 0], [0, W], [-sp, W]]); /* spine */
    var bx = -sp - L; polys.push([[bx, 0], [-sp, 0], [-sp, W], [bx, W]]);
    var pk = function (x0, x1, top) { var pts; if (o.arc) { pts = [[x0, W], [x1, W]]; for (i = 6; i >= 0; i--) pts.push([x0 + (x1 - x0) * i / 6, W + ph * 0.0 + Math.sin(Math.PI * i / 6) * 0 + ph]); } else pts = [[x0, W], [x1, W], [x1 - 4, W + ph], [x0 + 4, W + ph]]; return pts; };
    var np = o.pockets || 1;
    if (np >= 1) polys.push(pk(0, L));
    if (np >= 2) polys.push(pk(bx, -sp));
    if (o.flap3) { polys.push([[0, 0], [L, 0], [L - 5, -ph], [5, -ph]]); polys.push([[L, 0], [L, W], [L + ph * 0.8, W - 6], [L + ph * 0.8, 6]]); }
    var res = N.done(N.net(polys), [hd(bx, L, -ph - 10, 'Open width ' + r1(2 * L + sp))], q);
    var m = V.mid(res);
    if (o.lock) { res.cuts.push(rrect(L - 14, W - 3, 28, 3, 1.5)); res.cuts.push(circ(L / 2, W * 0.55, 3)); }
    if (o.slot) res.cuts.push(rrect(L * 0.3, W + ph * 0.5 - 1, L * 0.4, 2, 1));
    if (o.cards) { res.cuts.push(rrect(L * 0.1, W + ph * 0.45, L * 0.3, 1.6, 0.8), rrect(L * 0.6, W + ph * 0.45, L * 0.3, 1.6, 0.8)); }
    return res;
  }
  /* inserts */
  function insHoles(p, n, sq) { var q = P(p), w = q.L, h = q.W, cuts = [rect(0, 0, w, h)], r = Math.min(h / 2 - 5, w / (2 * n) - 4), i; for (i = 0; i < n; i++) { var cx = w * (i + 0.5) / n; cuts.push(sq ? rect(cx - r, h / 2 - r, 2 * r, 2 * r) : circ(cx, h / 2, r)); } return wrap(cuts, [], [hd(0, w, h + 8, r1(w))], q.L, q.W, q.bad); }
  function insBlock(p, n) { var q = P(p), w = q.L, h = q.W, cuts = [rect(0, 0, w * n, h)], cr = [], i; for (i = 1; i < n; i++) cr.push([[w * i, 0], [w * i, h]]); for (i = 0; i < n; i++) cuts.push(rrect(w * i + w * 0.1, h * 0.35, w * 0.8, 2, 1)); return wrap(cuts, cr, [hd(0, w * n, h + 8, r1(w * n))], q.L, q.W, q.bad); }
  function insCard(p) { var q = P(p), w = q.L, h = q.W, polys = [[[0, 0], [w, 0], [w, h], [0, h]], [[0, h], [w, h], [w, h + h * 0.6], [0, h + h * 0.6]], [[0, 0], [w, 0], [w, -h * 0.2], [0, -h * 0.2]]]; var r = N.done(N.net(polys), [hd(0, w, -h * 0.2 - 8, r1(w))], q); r.cuts.push(rrect(w * 0.3, h * 1.0, w * 0.4, 6, 3)); return r; }
  function insWallet(p) { var q = P(p), w = q.L, h = q.W, polys = [[[0, 0], [w, 0], [w, h], [0, h]], [[w, 0], [2 * w, 0], [2 * w, h], [w, h]], [[0, h], [w, h], [w, h * 1.4], [0, h * 1.4]], [[w, h], [2 * w, h], [2 * w, h * 1.4], [w, h * 1.4]]]; return N.done(N.net(polys), [hd(0, 2 * w, -8, r1(2 * w))], q); }
  function insBuffer(p) { var q = P(p), a = q.L, b = q.W, c = Math.max(q.H * 0.3, 12), polys = [[[0, 0], [a, 0], [a, b], [0, b]], [[0, 0], [a, 0], [a, -c], [0, -c]], [[0, b], [a, b], [a, b + c], [0, b + c]], [[a, 0], [a + c, 0], [a + c, b], [a, b]], [[0, 0], [-c, 0], [-c, b], [0, b]]]; return N.done(N.net(polys), [hd(0, a, -c - 8, r1(a))], q); }
  function cubeNet(p) { var q = P(p), a = q.L, polys = [], i; for (i = 0; i < 4; i++) polys.push([[i * a, a], [(i + 1) * a, a], [(i + 1) * a, 2 * a], [i * a, 2 * a]]); polys.push([[a, 0], [2 * a, 0], [2 * a, a], [a, a]], [[a, 2 * a], [2 * a, 2 * a], [2 * a, 3 * a], [a, 3 * a]]); var t = Math.min(8, a * 0.2); polys.push([[0, a], [0, 2 * a], [-t, 2 * a - t], [-t, a + t]], [[a, 0], [a + t, -t], [2 * a - t, -t], [2 * a, 0]].slice(0, 4), [[a, 3 * a], [a + t, 3 * a + t], [2 * a - t, 3 * a + t], [2 * a, 3 * a]], [[4 * a, a], [4 * a, 2 * a], [4 * a + t, 2 * a - t], [4 * a + t, a + t]]); return N.done(N.net(polys), [hd(0, 4 * a, -12, r1(a) + ' cube')], q); }
  /* tapered boxes: frustum-style trays and tubes drawn as a strip (approximate) */
  function trapTube(p) { var q = P(p), a = q.L, h = q.H, k = 0.78, g = q.g, polys = [], x = 0, i, d = a * 0.4;
    for (i = 0; i < 4; i++) { var wb = i % 2 === 0 ? a : q.W, wt = wb * k, off = (wb - wt) / 2; polys.push([[x, 0], [x + wb, 0], [x + wb - off, h], [x + off, h]]); polys.push([[x + off, h], [x + wb - off, h], [x + wb - off - 3, h + Math.min(d, wt * 0.45)], [x + off + 3, h + Math.min(d, wt * 0.45)]]); polys.push([[x, 0], [x + wb, 0], [x + wb - 3, -Math.min(d, wb * 0.45)], [x + 3, -Math.min(d, wb * 0.45)]]); x += wb; }
    polys.push([[0, 0], [0, h], [-g, h - 4], [-g, 4]]); return N.done(N.net(polys), [hd(0, x, h + d + 8, r1(x))], q); }
  function trapTray(p, n) { var q = P(p), v = N.reg(n, q.L), polys = [v], H = q.H, f = H * 0.3, i; for (i = 0; i < n; i++) { var a = v[i], b = v[(i + 1) % n], o = N.out(v, i); polys.push([a, b, N.add(N.add(b, o.n, H), o.t, f * 0.5), N.add(N.add(a, o.n, H), o.t, -f * 0.5)]); } return N.done(N.net(polys), [], q); }
  function dividers(p, nx, ny) { var q = P(p), a = q.L - 2, b = q.W - 2, h = q.H - 2, cuts = [], cr = [], x = 0, i; var pcs = []; for (i = 0; i < nx - 1; i++) pcs.push([b, h, 'W']); for (i = 0; i < ny - 1; i++) pcs.push([a, h, 'L']); pcs.forEach(function (c) { cuts.push(rect(x, 0, c[0], c[1])); cuts.push(rrect(x + c[0] / 2 - 1, 0, 2, c[1] / 2, 1)); x += c[0] + 6; }); return wrap(cuts, cr, [hd(0, x, -8, 'Dividers')], q.L, q.W, q.bad); }
  function trayDiv(p, nx, ny) { return K.combine([base(p, 'b2_tray_hand'), dividers(p, nx, ny)], true); }
  function tiers(p, n) { var arr = [], i; for (i = 0; i < n; i++) { var k = 1 - i * 0.22; arr.push(base(Object.assign({}, p, { L: (+p.L || 0) * k, W: (+p.W || 0) * k, H: (+p.H || 0) * 0.5 }), 'b2_tray_dbl')); } return K.combine(arr, false); }
  function tray2(p) { return K.combine([base(p, 'b2_tray_hand'), base(Object.assign({}, p, { L: (+p.L || 0) * 0.9, W: (+p.W || 0) * 0.9 }), 'b2_tray_hand')], false); }
  function mortise(p) { var r = base(p, 'c_tuck_crash'), m = V.mid(r), y = V.rows(r)[0] - 6; r.cuts.push(rrect(m.cx - 18, y, 10, 2.4, 1.2), rrect(m.cx + 8, y, 10, 2.4, 1.2)); return r; }
  function fingerBuckle(p) { var r = V.buckle(base(p, 'c_tuck_crash')), m = V.mid(r); r.cuts.push(rrect(m.cx - 5, V.rows(r)[0] - 8, 10, 2.4, 1.2)); return r; }
  function sideZip(p) { var r = base(p, 'c_tuck_crash'), m = V.mid(r), y = V.rows(r)[0]; r.creases.push([[m.x0 + 20, y + 14], [m.x0 + 20, V.rows(r)[1] - 6]], [[m.x0 + 25, y + 14], [m.x0 + 25, V.rows(r)[1] - 6]]); return r; }
  function tree(p) { var q = P(p), w = q.L, h = q.H, t = [[w / 2, 0], [w * 0.8, h * 0.3], [w * 0.65, h * 0.3], [w * 0.92, h * 0.58], [w * 0.7, h * 0.58], [w, h * 0.86], [w * 0.56, h * 0.86], [w * 0.56, h], [w * 0.44, h], [w * 0.44, h * 0.86], [0, h * 0.86], [w * 0.3, h * 0.58], [w * 0.08, h * 0.58], [w * 0.35, h * 0.3], [w * 0.2, h * 0.3]]; return wrap([cl(t), rrect(w * 0.47, h * 0.5, 2, h * 0.5, 1)], [], [hd(0, w, h + 8, r1(w))], q.L, q.W, q.bad); }
  function fish(p) { var q = P(p), w = q.L, h = q.W, pts = [], i, t0 = 0.45, n = 40, cx = w * 0.4, rx = w * 0.4, ry = h / 2; for (i = 0; i <= n; i++) { var t = t0 + (2 * Math.PI - 2 * t0) * i / n; pts.push([cx + rx * Math.cos(t), h / 2 + ry * Math.sin(t)]); } pts.push([w, h * 0.92], [w * 0.88, h / 2], [w, h * 0.08]); return wrap([cl(pts), circ(w * 0.18, h * 0.4, 2)], [[[w * 0.78, h * 0.2], [w * 0.78, h * 0.8]]], [hd(0, w, h + 8, r1(w))], q.L, q.W, q.bad); }
  function ibeam(p) { var q = P(p), w = q.L, h = q.H, t = w * 0.3, cr = [[[t, 0], [t, h]], [[w - t, 0], [w - t, h]]]; return wrap([rect(0, 0, w, h)], cr, [hd(0, w, h + 8, r1(w))], q.L, q.W, q.bad); }
  function brochure(p, n) { return roll(p, n); }
  var T = [
    ['b9_tag_rect', 'تاج مستطيل بخرم', 'Hang tag, rectangle + round hole', function (p) { return tag(p, 'rect', 'round'); }],
    ['b9_tag_euro', 'تاج بفتحة يورو', 'Hang tag, euro slot', function (p) { return tag(p, 'rect', 'euro'); }],
    ['b9_tag_two', 'تاج بخرمين', 'Hang tag, two holes', function (p) { return tag(p, 'rect', 'two'); }],
    ['b9_tag_rrect', 'تاج حواف مدورة', 'Hang tag, rounded corners', function (p) { return tag(p, 'rrect', 'round'); }],
    ['b9_tag_round', 'تاج دائري', 'Hang tag, round', function (p) { return tag(p, 'round', 'round'); }],
    ['b9_tag_oval', 'تاج بيضاوي', 'Hang tag, oval', function (p) { return tag(p, 'oval', 'round'); }],
    ['b9_tag_hex', 'تاج سداسي', 'Hang tag, hexagon', function (p) { return tag(p, 'hex', 'round'); }],
    ['b9_tag_pent', 'تاج خماسي', 'Hang tag, pentagon', function (p) { return tag(p, 'pent', 'round'); }],
    ['b9_tag_tri', 'تاج مثلث', 'Hang tag, triangle', function (p) { return tag(p, 'tri', 'round'); }],
    ['b9_tag_trap', 'تاج شبه منحرف', 'Hang tag, trapezoid', function (p) { return tag(p, 'trap', 'round'); }],
    ['b9_tag_ladder', 'تاج سلمي', 'Hang tag, ladder type', function (p) { return tag(p, 'ladder', 'round'); }],
    ['b9_tag_heart', 'تاج قلب', 'Hang tag, heart', function (p) { return tag(p, 'heart', 'round'); }],
    ['b9_label_round', 'ليبل دائري', 'Label, round', function (p) { return tag(p, 'round', 'none'); }],
    ['b9_label_rrect', 'ليبل / كارت حواف مدورة', 'Label / card, rounded corners', function (p) { return tag(p, 'rrect', 'none'); }],
    ['b9_label_hex', 'ليبل سداسي', 'Label, hexagon', function (p) { return tag(p, 'hex', 'none'); }],
    ['b9_label_tri', 'ليبل مثلث', 'Label, triangle', function (p) { return tag(p, 'tri', 'none'); }],
    ['b9_label_pent', 'ليبل خماسي', 'Label, pentagon', function (p) { return tag(p, 'pent', 'none'); }],
    ['b9_label_oval', 'ليبل بيضاوي', 'Label, oval', function (p) { return tag(p, 'oval', 'none'); }],
    ['b9_label_heart', 'ليبل قلب', 'Label, heart', function (p) { return tag(p, 'heart', 'none'); }],
    ['b9_card', 'كارت / بوستكارد مستطيل', 'Card / postcard, rectangle', function (p) { return tag(p, 'rect', 'none'); }],
    ['b9_ticket', 'تذكرة بقطع نصف دائري', 'Ticket with side notches', function (p) { return tag(p, 'ticket', 'none'); }],
    ['b9_bookmark', 'فاصل كتاب بخرم', 'Bookmark with tassel hole', function (p) { return tag(p, 'rrect', 'round'); }],
    ['b9_card_fold', 'كارت مطوي نصفين', 'Folded card (half)', function (p) { return foldCard(p, 2); }],
    ['b9_card_fold3', 'كارت مطوي 3', 'Folded card (3 panels)', function (p) { return foldCard(p, 3); }],
    ['b9_roll4', 'بروشور رول 4 صفحات', 'Roll fold brochure, 4 panels', function (p) { return roll(p, 4); }],
    ['b9_roll5', 'بروشور رول 5 صفحات', 'Roll fold brochure, 5 panels', function (p) { return roll(p, 5); }],
    ['b9_roll6', 'بروشور رول 6 صفحات', 'Roll fold brochure, 6 panels', function (p) { return roll(p, 6); }],
    ['b9_pouch3', 'كيس 3 لحامات (شكل مسطح)', '3-side seal pouch (flat)', function (p) { return pouch(p, 'p3'); }],
    ['b9_pouch3z', 'كيس 3 لحامات بسوستة', '3-side seal pouch + zipper', function (p) { return pouch(p, 'p3z'); }],
    ['b9_pouchc', 'كيس لحام مركزي', 'Center seal pouch', function (p) { return pouch(p, 'pc'); }],
    ['b9_pouchcg', 'كيس لحام مركزي بجوانب', 'Center seal side-gusset pouch', function (p) { return pouch(p, 'pcg'); }],
    ['b9_pouchsu', 'كيس قاعدة واقفة', 'Stand-up pouch', function (p) { return pouch(p, 'su'); }],
    ['b9_pouchsuz', 'كيس قاعدة واقفة بسوستة', 'Stand-up pouch + zipper', function (p) { return pouch(p, 'suz'); }],
    ['b9_pouchfb', 'كيس قاع مسطح', 'Flat bottom pouch', function (p) { return pouch(p, 'fb'); }],
    ['b9_env_std', 'ظرف بلسان مدبب', 'Envelope, pointed flap', function (p) { return envelope(p, 'std'); }],
    ['b9_env_butterfly', 'ظرف فراشة (Butterfly)', 'Butterfly lock envelope', function (p) { return envelope(p, 'butterfly'); }],
    ['b9_env_heart', 'ظرف بلسان قلب (تقديري)', 'Heart flap envelope (guess)', function (p) { return envelope(p, 'heart'); }],
    ['b9_env_zip', 'ظرف بشريط تمزيق', 'Envelope with tear strip', function (p) { return envelope(p, 'zip'); }],
    ['b9_env_hang', 'ظرف بخرم تعليق', 'Envelope with hang hole', function (p) { return envelope(p, 'hang'); }],
    ['b9_f_doc', 'فولدر مستندات (جيب واحد)', 'Document folder, 1 pocket', function (p) { return folder(p, { pockets: 1 }); }],
    ['b9_f_arc', 'فولدر بجيب مقوس', 'Arc pocket folder', function (p) { return folder(p, { pockets: 1, arc: 1 }); }],
    ['b9_f_arc2', 'فولدر بجيبين مقوسين', 'Arc folder, 2 pockets', function (p) { return folder(p, { pockets: 2, arc: 1 }); }],
    ['b9_f_lock', 'فولدر بقفل وخرم تعليق', 'Folder with lock tab + hang hole', function (p) { return folder(p, { pockets: 1, lock: 1 }); }],
    ['b9_f_slot', 'جيب ملفات بفتحة', 'File pocket with slot', function (p) { return folder(p, { pockets: 1, slot: 1 }); }],
    ['b9_f_3flap', 'فولدر 3 أجنحة', 'Three flap folder', function (p) { return folder(p, { pockets: 0, flap3: 1 }); }],
    ['b9_f_open', 'فولدر مفتوح', 'Open folder', function (p) { return folder(p, { pockets: 0 }); }],
    ['b9_ins_holes', 'حشوة بثلاث فتحات دائرية', 'Insert, 3 round holes', function (p) { return insHoles(p, 3, 0); }],
    ['b9_ins_holes6', 'حشوة بست فتحات', 'Insert, 6 round holes', function (p) { return insHoles(p, 6, 0); }],
    ['b9_ins_sq', 'حشوة بثلاث فتحات مربعة', 'Insert, 3 square holes', function (p) { return insHoles(p, 3, 1); }],
    ['b9_ins_block3', 'حشوة بلوك 3 شقوق', 'Three-slot block insert', function (p) { return insBlock(p, 3); }],
    ['b9_ins_card', 'حامل كارت (جيب)', 'Card holder insert', insCard],
    ['b9_ins_wallet', 'محفظة قابلة للطي', 'Folding wallet', insWallet],
    ['b9_ins_buffer', 'حشوة امتصاص صدمات (كنتونة)', 'Corner buffer insert', insBuffer],
    ['b9_cube', 'مكعب (شكل صليب)', 'Cube net', cubeNet],
    ['b9_trap_tube', 'علبة منحرفة (مخروطية) بتاك (تقديري)', 'Tapered tube box (guess)', trapTube],
    ['b9_trap_tray4', 'صينية رباعية متسعة (تقديري)', 'Flared square tray (guess)', function (p) { return trapTray(p, 4); }],
    ['b9_trap_tray6', 'صينية سداسية متسعة (تقديري)', 'Flared hexagon tray (guess)', function (p) { return trapTray(p, 6); }],
    ['b9_tray4', 'صينية 4 خلايا', 'Four-compartment tray', function (p) { return trayDiv(p, 2, 2); }],
    ['b9_tray3', 'صينية 3 خلايا', 'Three-compartment tray', function (p) { return trayDiv(p, 3, 1); }],
    ['b9_tier2', 'ستاند عرض درجتين', '2-step display', function (p) { return tiers(p, 2); }],
    ['b9_tier3', 'ستاند عرض 3 درجات', '3-tier display stand', function (p) { return tiers(p, 3); }],
    ['b9_slots9', 'علبة عرض 9 خلايا', 'Display box, 9 slots', function (p) { return K.combine([base(p, 'b3_disp_header'), dividers(p, 3, 3)], true); }],
    ['b9_dbltray', 'علبة بصينيتين (double tray)', 'Double tray box', tray2],
    ['b9_mortise', 'علبة تاك بقفل مورتيز (تقديري)', 'Mortise-lock tuck box (guess)', mortise],
    ['b9_fingerbuckle', 'علبة بكلة إصبع (تقديري)', 'Finger-buckle tuck box (guess)', fingerBuckle],
    ['b9_tree', 'كارت/علبة شجرة (تقديري)', 'Tree-shaped standing card (guess)', tree],
    ['b9_fish', 'علبة سمكة مسطحة (تقديري)', 'Fish-shaped flat box (guess)', fish],
    ['b9_ibeam', 'ستاند I-beam مسطح (تقديري)', 'I-beam display (guess)', ibeam],
    ['b9_dome', 'علبة قبة/برج جرس (تقديري)', 'Dome / bell-tower roof box (guess, built as house box)', function (p) { return base(p, 'c_house_slot'); }],
    ['b9_sidezip', 'علبة بسوستة جانبية (تقديري)', 'Side zipper tuck box (guess)', sideZip]
  ];
  var X = {}; T.forEach(function (t) { X[t[0]] = t[3]; });
  G.build = function (p) { var f = p && X[p.type]; return f ? f(p) : prev(p); };
  G.CATALOG.push({ ar: 'كروت وتاجات وأكياس وأظرف وفولدرات وحشوات (دفعة 9 - تقديري)', en: 'Tags, cards, pouches, envelopes, folders, inserts (batch 9)', items: T.map(function (t) { return [t[0], t[1], t[2]]; }) });
  G.STYLES = G.STYLES.concat(Object.keys(X));
})(this);
