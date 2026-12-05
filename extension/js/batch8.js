/* FV Pack Studio v1.6.7 batch 8 - nets: polygon trays and boxes, pyramids, platonic solids, sphere, cone, star. Original code, ES5.
   A generic net builder takes polygons; shared edges become creases, free edges become cuts. All shapes are approximations: paper proof first. */
(function (root) {
  var G = root.FVGeo; if (!G || !G._b5) throw new Error('FVGeo/batch5 missing');
  var B = G._b2, K = G._b5, prev = G.build, P = B.P, wrap = B.wrap, r1 = B.r1;
  function key(p) { return Math.round(p[0] * 50) + ',' + Math.round(p[1] * 50); }
  function net(polys) {
    var segs = {}, order = [];
    polys.forEach(function (pl) { for (var i = 0; i < pl.length; i++) { var a = pl[i], b = pl[(i + 1) % pl.length], ka = key(a), kb = key(b); if (ka === kb) continue; var k = ka < kb ? ka + '|' + kb : kb + '|' + ka; if (!segs[k]) { segs[k] = { a: a, b: b, n: 0 }; order.push(k); } segs[k].n++; } });
    var cr = [], cutSegs = [];
    order.forEach(function (k) { var s = segs[k]; if (s.n >= 2) cr.push([s.a, s.b]); else cutSegs.push(s); });
    var adj = {}; cutSegs.forEach(function (s, i) { [key(s.a), key(s.b)].forEach(function (kk) { (adj[kk] = adj[kk] || []).push(i); }); });
    var used = {}, loops = [];
    cutSegs.forEach(function (s, i) {
      if (used[i]) return; used[i] = 1; var pts = [s.a, s.b], start = key(s.a), cur = key(s.b), guard = 0;
      while (cur !== start && guard++ < 5000) { var nx = (adj[cur] || []).filter(function (j) { return !used[j]; })[0]; if (nx === undefined) break; used[nx] = 1; var t = cutSegs[nx]; var nxt = key(t.a) === cur ? t.b : t.a; pts.push(nxt); cur = key(nxt); }
      loops.push(pts);
    });
    return { cuts: loops, creases: cr };
  }
  function reg(n, a) { var R = a / (2 * Math.sin(Math.PI / n)), v = [], i; for (i = 0; i < n; i++) { var t = -Math.PI / 2 - Math.PI / n + 2 * Math.PI * i / n; v.push([R * Math.cos(t), R * Math.sin(t)]); } return v; }
  function add(p, q, k) { return [p[0] + q[0] * k, p[1] + q[1] * k]; }
  function unit(p, q) { var dx = q[0] - p[0], dy = q[1] - p[1], l = Math.sqrt(dx * dx + dy * dy) || 1; return [dx / l, dy / l]; }
  function out(v, i) { var a = v[i], b = v[(i + 1) % v.length], t = unit(a, b); return { t: t, n: [t[1], -t[0]] }; }
  function done(r, dims, q) { var res = wrap(r.cuts, r.creases, dims || [], q.L, q.W, q.bad); return res; }
  function polyTray(p, n, tabs) {
    var q = P(p), v = reg(n, q.L), polys = [v], H = q.H, i;
    for (i = 0; i < n; i++) { var a = v[i], b = v[(i + 1) % n], o = out(v, i), wl = [a, b, add(b, o.n, H), add(a, o.n, H)]; polys.push(wl);
      if (tabs !== 0) { var ext = 2 * Math.PI / n, w2 = Math.min(H * Math.tan(ext * 0.4), H * 0.8, 14), tp = add(b, o.n, H); polys.push([b, tp, add(tp, o.t, w2)]); } }
    return done(net(polys), [K.hd(v[0][0], v[1][0], v[0][1] - 8, 'S ' + r1(q.L))], q);
  }
  function polyBox(p, n) {
    var q = P(p), a = q.L, H = q.H, g = q.g, ap = a / (2 * Math.tan(Math.PI / n)), d = ap * 0.95 + 2, polys = [], i, tk = q.tk;
    for (i = 0; i < n; i++) {
      var x0 = i * a, x1 = x0 + a; polys.push([[x0, 0], [x1, 0], [x1, H], [x0, H]]);
      polys.push([[x0, 0], [x1, 0], [x1 - 3, -d], [x0 + 3, -d]]);
      if (i === 0) polys.push([[x0, H], [x1, H], [x1 - 3, H + d + tk * 0.6], [x1 - 8, H + d + tk], [x0 + 8, H + d + tk], [x0 + 3, H + d + tk * 0.6]]);
      else polys.push([[x0, H], [x1, H], [x1 - 3, H + d], [x0 + 3, H + d]]);
    }
    polys.push([[0, 0], [0, H], [-g, H - 4], [-g, 4]]);
    return done(net(polys), [K.hd(0, a, H + d + tk + 8, 'S ' + r1(a)), K.vd(0, H, n * a + 8, 'H ' + r1(H))], q);
  }
  function pyramid(p, n) {
    var q = P(p), v = reg(n, q.L), polys = [v], ap = q.L / (2 * Math.tan(Math.PI / n)), sl = Math.sqrt(q.H * q.H + ap * ap), i;
    for (i = 0; i < n; i++) { var a = v[i], b = v[(i + 1) % n], o = out(v, i), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; polys.push([a, b, add(m, o.n, sl)]); }
    return done(net(polys), [K.hd(v[0][0], v[1][0], v[0][1] - 8, 'S ' + r1(q.L))], q);
  }
  function tri(a, b, c) { return [a, b, c]; }
  function strip(a, count) { var h = a * Math.sqrt(3) / 2, ps = [], i; for (i = 0; i < count; i++) { var x = i * a / 2; ps.push(i % 2 === 0 ? [[x, 0], [x + a, 0], [x + a / 2, h]] : [[x, h], [x + a, h], [x + a / 2, 0]]); } return ps; }
  function tetra(p) { var q = P(p); return done(net(strip(q.L, 4)), [], q); }
  function octa(p) { var q = P(p); return done(net(strip(q.L, 8)), [], q); }
  function icosa(p) { var q = P(p), a = q.L, h = a * Math.sqrt(3) / 2, ps = strip(a, 10), i; for (i = 0; i < 10; i++) { var t = ps[i]; if (i % 2 === 1) ps.push([t[0], t[1], [(t[0][0] + t[1][0]) / 2, 2 * h]]); else ps.push([t[0], t[1], [(t[0][0] + t[1][0]) / 2, -h]]); }
    /* up-triangles (i even) have their base at y=0: their free edge is the bottom edge; down triangles (odd) have edge at y=h */
    ps = ps.slice(0, 10); for (i = 0; i < 10; i++) { var t2 = ps[i]; if (i % 2 === 1) ps.push([t2[0], t2[1], [(t2[0][0] + t2[1][0]) / 2, 2 * h]]); else ps.push([t2[0], t2[1], [(t2[0][0] + t2[1][0]) / 2, -h]]); }
    return done(net(ps), [], q); }
  function refl(pt, a, b) { var t = unit(a, b), dx = pt[0] - a[0], dy = pt[1] - a[1], pr = dx * t[0] + dy * t[1], fx = a[0] + t[0] * pr, fy = a[1] + t[1] * pr; return [2 * fx - pt[0], 2 * fy - pt[1]]; }
  function dodeca(p) {
    var q = P(p), c = reg(5, q.L), fl = [c], i;
    for (i = 0; i < 5; i++) fl.push(c.map(function (pt) { return refl(pt, c[i], c[(i + 1) % 5]); }));
    var pet = fl[1], e0 = pet[2], e1 = pet[3], m = [(e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2];
    var sec = fl.map(function (pl) { return pl.map(function (pt) { return [2 * m[0] - pt[0], 2 * m[1] - pt[1]]; }); });
    return done(net(fl.concat(sec)), [], q);
  }
  function sphere(p) {
    var q = P(p), n = 8, R = q.L / 2, w = 2 * Math.PI * R / n, top = [], bot = [], i, j, S = 10;
    for (i = 0; i < n; i++) { for (j = 0; j <= S; j++) { var th = (Math.PI / 2) * j / S, x = i * w + w / 2 - (w / 2) * Math.cos(th), y = -R * th; if (j === 0 || true) { top.push([x, y]); } } }
    /* build each half as a wavy edge: left to right across the gores */
    top = []; bot = [];
    for (i = 0; i < n; i++) { for (j = 0; j <= 2 * S; j++) { var f = j / (2 * S), th2 = Math.PI * Math.abs(f - 0.5) , wd = (w / 2) * Math.cos(Math.PI / 2 - th2 * 1) ; }
      for (j = S; j >= 0; j--) { var t = j / S, lat = (Math.PI / 2) * (1 - t), halfw = (w / 2) * Math.cos(lat), cx = i * w + w / 2; top.push([cx - halfw * 0.99, -R * lat - 1]); bot.push([cx - halfw * 0.99, R * lat + 1]); }
      for (j = 0; j <= S; j++) { var t3 = j / S, lat3 = (Math.PI / 2) * (1 - t3), hw3 = (w / 2) * Math.cos(lat3), cx3 = i * w + w / 2; top.push([cx3 + hw3 * 0.99, -R * lat3 - 1]); bot.push([cx3 + hw3 * 0.99, R * lat3 + 1]); } }
    /* top points run along the upper wave; clean to a single closed loop with the bottom wave reversed */
    var loop = top.concat(bot.reverse()); loop.push(loop[0].slice());
    return wrap([loop], [[[0, 0], [n * w, 0]]], [K.hd(0, n * w, -R * Math.PI / 2 - 8, 'Equator ' + r1(n * w))], q.L, q.W, q.bad);
  }
  function cone(p) {
    var q = P(p), r = q.L / 2, s = q.H, ang = Math.min(2 * Math.PI * r / s, 2 * Math.PI - 0.1), pts = [[0, 0]], i, N = 40;
    for (i = 0; i <= N; i++) { var t = ang * i / N - ang / 2 - Math.PI / 2; pts.push([s * Math.cos(t), s * Math.sin(t)]); }
    pts.push([0, 0]); var g = q.g, e = pts[1], f = pts[N + 1];
    return wrap([pts], [], [K.hd(-s, s, s + 8, 'Slant ' + r1(s))], q.L, q.W, q.bad);
  }
  function star(p, n) {
    var q = P(p), a = q.L, v = reg(n, a), polys = [v], ap = a / (2 * Math.tan(Math.PI / n)), sl = Math.sqrt(q.H * q.H + ap * ap), i;
    for (i = 0; i < n; i++) { var A = v[i], Bv = v[(i + 1) % n], o = out(v, i), m = [(A[0] + Bv[0]) / 2, (A[1] + Bv[1]) / 2], apx = add(m, o.n, sl * 1.4); polys.push([A, Bv, apx]); }
    return done(net(polys), [], q);
  }
  function lidBase(p, n) { return K.combine([polyTray(p, n), polyTray(Object.assign({}, p, { L: (+p.L || 0) + 3, H: Math.max((+p.H || 0) * 0.35, 12) }), n)], false); }
  var T = [
    ['b8_ptray3', 'صينية مثلثة', 'Triangle tray', function (p) { return polyTray(p, 3); }],
    ['b8_ptray5', 'صينية خماسية', 'Pentagon tray', function (p) { return polyTray(p, 5); }],
    ['b8_ptray6', 'صينية سداسية (أكل)', 'Hexagon food tray', function (p) { return polyTray(p, 6); }],
    ['b8_ptray8', 'صينية ثمانية (أكل)', 'Octagon food tray', function (p) { return polyTray(p, 8); }],
    ['b8_pbox3', 'علبة مثلثة (منشور) بتاك', 'Triangular prism box (tuck)', function (p) { return polyBox(p, 3); }],
    ['b8_pbox5', 'علبة خماسية بتاك', 'Pentagon prism box (tuck)', function (p) { return polyBox(p, 5); }],
    ['b8_pbox6', 'علبة سداسية بتاك', 'Hexagon prism box (tuck)', function (p) { return polyBox(p, 6); }],
    ['b8_pbox7', 'علبة سباعية بتاك', 'Heptagon prism box (tuck)', function (p) { return polyBox(p, 7); }],
    ['b8_pbox8', 'علبة ثمانية بتاك', 'Octagon prism box (tuck)', function (p) { return polyBox(p, 8); }],
    ['b8_plid6', 'علبة سداسية غطاء وقاع', 'Hexagon lid + base box', function (p) { return lidBase(p, 6); }],
    ['b8_plid8', 'علبة ثمانية غطاء وقاع', 'Octagon lid + base box', function (p) { return lidBase(p, 8); }],
    ['b8_plid5', 'علبة خماسية غطاء وقاع', 'Pentagon lid + base box', function (p) { return lidBase(p, 5); }],
    ['b8_plid3', 'علبة مثلثة غطاء وقاع', 'Triangle lid + base box', function (p) { return lidBase(p, 3); }],
    ['b8_pyr3', 'هرم ثلاثي', 'Triangular pyramid box', function (p) { return pyramid(p, 3); }],
    ['b8_pyr4', 'هرم رباعي', 'Square pyramid box', function (p) { return pyramid(p, 4); }],
    ['b8_pyr6', 'هرم سداسي', 'Hexagonal pyramid box', function (p) { return pyramid(p, 6); }],
    ['b8_star5', 'علبة نجمة 5 رؤوس (تقديري)', 'Five-point star box (guess)', function (p) { return star(p, 5); }],
    ['b8_star6', 'علبة نجمة 6 رؤوس (تقديري)', 'Six-point star box (guess)', function (p) { return star(p, 6); }],
    ['b8_tetra', 'رباعي الأوجه', 'Tetrahedron', tetra],
    ['b8_octa', 'ثماني الأوجه', 'Octahedron', octa],
    ['b8_icosa', 'عشريني الأوجه', 'Icosahedron', icosa],
    ['b8_dodeca', 'اثنا عشري الأوجه', 'Dodecahedron', dodeca],
    ['b8_sphere', 'كرة ورقية (8 فصوص) (تقديري)', 'Paper sphere (8 gores)', sphere],
    ['b8_cone', 'مخروط', 'Cone', cone]
  ];
  G._b8 = { net: net, reg: reg, add: add, unit: unit, out: out, done: done };
  var X = {}; T.forEach(function (t) { X[t[0]] = t[3]; });
  G.build = function (p) { var f = p && X[p.type]; return f ? f(p) : prev(p); };
  G.CATALOG.push({ ar: 'مضلعات وأشكال (دفعة 8 - تقديري: بروفة ورق)', en: 'Polygons, solids, spheres (batch 8)', items: T.map(function (t) { return [t[0], t[1], t[2]]; }) });
  G.STYLES = G.STYLES.concat(Object.keys(X));
})(this);
