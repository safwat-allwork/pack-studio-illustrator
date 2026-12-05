/* FV Pack Studio v1.6.5 batch 5 - FEFCO-type extras, carriers, cartons, bags, doors, rigid neck. Original code, ES5.
   Every style here is an ORIGINAL approximation of a common construction. Where the exact industry construction is not certain it is
   marked (تقديري): make a white-board paper proof before any cutting die or production. Needs closures, batch2, batch3, batch4. */
(function (root) {
  var G = root.FVGeo; if (!G || !G._b2) throw new Error('FVGeo/batch2 missing');
  var B = G._b2, prev = G.build, arc = B.arc, rrect = B.rrect, rect = B.rect, r1 = B.r1, P = B.P, wrap = B.wrap, dedupe = B.dedupe;
  function hd(x1, x2, y, t) { return { a: [x1, y], b: [x2, y], text: t, side: 'h' }; }
  function vd(y1, y2, x, t) { return { a: [x, y1], b: [x, y2], text: t, side: 'v' }; }
  function close(pts) { var d = dedupe(pts); d.push(d[0].slice()); return d; }
  function sh(arr, dx, dy) { return arr.map(function (l) { return l.map(function (q) { return [q[0] + dx, q[1] + dy]; }); }); }
  function circ(cx, cy, r) { return close(arc(cx, cy, r, 0, 2 * Math.PI, 24)); }
  function base(p, type) { var c = {}, k; for (k in p) c[k] = p[k]; c.type = type; return prev(c); }
  /* place finished results next to (vertical=false) or below each other */
  function combine(parts, vertical, gap) {
    var cuts = [], cr = [], dims = [], x = 0, y = 0, w = 0, h = 0, wn = [];
    parts.forEach(function (r) {
      cuts = cuts.concat(sh(r.cuts, x, y)); cr = cr.concat(sh(r.creases, x, y));
      (r.dims || []).forEach(function (d) { dims.push({ a: [d.a[0] + x, d.a[1] + y], b: [d.b[0] + x, d.b[1] + y], text: d.text, side: d.side }); });
      (r.warnings || []).forEach(function (m) { if (wn.indexOf(m) < 0) wn.push(m); });
      if (vertical) { y += r.height + (gap || 24); if (r.width > w) w = r.width; } else { x += r.width + (gap || 24); if (r.height > h) h = r.height; }
    });
    var res = wrap(cuts, cr, dims, parts[0].Lp, parts[0].Wp, false, wn); return res;
  }
  function withTitle(r) { return r; }

  /* FEFCO 0207-type: RSC with 6-cell dividers (3 x 2) shown below the box blank */
  function f0207(p) { return combine([base(p, 'rsc'), base(p, 'b2_ins_3x2')], true); }
  /* HSC (open top) + separate slotted lid cap (FEFCO 0312-type) */
  function f0312(p) {
    var t = Math.max(+p.thick || 0, 0), c = {}, k; for (k in p) c[k] = p[k];
    var body = base(p, 'c_open_slot'); c.L = (+p.L || 0) + 2 * (1 + t); c.W = (+p.W || 0) + 2 * (1 + t); c.H = Math.max((+p.H || 0) * 0.25, 20);
    return combine([body, base(c, 'c_slot_open')], false);
  }
  /* trays with self-locking slots, optional hinged lid with tuck tongue */
  function trayLock(p, lid) {
    var q = P(p), o = { slots: 1 };
    if (lid) { var tk = q.tk, eh = q.W + tk; o.eh = eh; o.lid = 1; o.tk = tk; o.top = [[q.H, eh], [q.H, tk], [q.H + 4, 0], [q.H + q.L - 4, 0], [q.H + q.L, tk], [q.H + q.L, eh]]; }
    var t = B.tray(q.L, q.W, q.H, q.H, q.H, o), cuts = [], cr = [];
    B.place(t, 0, 0, cuts, cr);
    return wrap(cuts, cr, [hd(t.x0, t.x1, t.y3 + 8, 'L ' + r1(q.L)), vd(t.y0, t.y1, t.x1 + q.H + 8, 'W ' + r1(q.W))], q.L, q.W, q.bad);
  }
  /* open-front display stand: sloped side walls, header back wall, low front lip */
  function stand(p) {
    var q = P(p), L = q.L, W = q.W, hb = q.H, hf = Math.max(q.H * 0.3, 15), eh = q.H * 0.6, g = Math.max(hb, 20), tw = 0.9 * hf;
    var x0 = hb, x1 = x0 + L, y0 = eh + hb, y1 = y0 + W, y3 = y1 + hf;
    var o = [[x0, 0], [x1, 0], [x1, eh], [x1 + tw, eh + 0.3 * tw], [x1 + tw, y0 - 1], [x1, y0 - 1], [x1, y0], [x1 + hb, y0], [x1 + hf, y1], [x1, y1], [x1, y1 + 1], [x1 + tw, y1 + 1], [x1 + tw, y3 - 0.3 * tw], [x1, y3],
      [x0, y3], [x0 - tw, y3 - 0.3 * tw], [x0 - tw, y1 + 1], [x0, y1 + 1], [x0, y1], [x0 - hf, y1], [x0 - hb, y0], [x0, y0], [x0, y0 - 1], [x0 - tw, y0 - 1], [x0 - tw, eh + 0.3 * tw], [x0, eh]];
    var cr = [[[x0, y0], [x1, y0]], [[x0, y1], [x1, y1]], [[x0, y0], [x0, y1]], [[x1, y0], [x1, y1]], [[x1, eh], [x1, y0 - 1]], [[x0, eh], [x0, y0 - 1]], [[x1, y1 + 1], [x1, y3]], [[x0, y1 + 1], [x0, y3]]];
    return wrap([close(o)], cr, [hd(x0, x1, y3 + 8, 'L ' + r1(L)), vd(y0, y1, x1 + hb + 8, 'W ' + r1(W))], L, W, q.bad);
  }
  /* bottle / 6-pack carrier: double-wall tray + centre handle divider */
  function carrier(p) {
    var q = P(p), t = B.tray(q.L, q.W, q.H, q.H, q.H, { dbl: 1 }), cuts = [], cr = [], r = base(p, 'b2_tray_dbl');
    var dv = wrap([rect(0, 0, q.L - 2, q.H * 1.5), rrect(q.L / 2 - 30, q.H * 0.45, 60, 18, 9)], [[[0, q.H * 0.75], [q.L - 2, q.H * 0.75]]], [hd(0, q.L - 2, -8, 'Divider ' + r1(q.L - 2) + 'x' + r1(q.H * 1.5))], q.L, q.W, false);
    return combine([r, dv], false);
  }
  /* paper cup carrier: tray with header handle and two round cup holes in the base */
  function cupHolder(p) {
    var q = P(p), eh = q.H * 0.6, t = B.tray(q.L, q.W, q.H * 0.5, q.H * 0.5, q.H * 0.5, { eh: eh }), cuts = [], cr = [], rr = Math.max(Math.min(q.L / 4, q.W / 2) - 6, 5);
    B.place(t, 0, 0, cuts, cr);
    cuts.push(circ(t.x0 + q.L / 4, t.y0 + q.W / 2, rr), circ(t.x0 + 3 * q.L / 4, t.y0 + q.W / 2, rr), rrect((t.x0 + t.x1) / 2 - 25, eh / 2 - 6, 50, 12, 6));
    return wrap(cuts, cr, [hd(t.x0, t.x1, t.y3 + 8, 'L ' + r1(q.L)), vd(t.y0, t.y1, t.x1 + q.H + 8, 'W ' + r1(q.W))], q.L, q.W, q.bad);
  }
  /* polygonal bag: n side panels of width L, hem, handle holes, bottom flaps */
  function polyBag(p, n) {
    var q = P(p), a = q.L, H = q.H, g = q.g, hem = Math.min(25, H / 3), xs = [g], i, k, yb = hem + H, fd = a / (2 * Math.tan(Math.PI / n)) + 3, cr = [], cuts = [];
    for (i = 0; i < n; i++) xs.push(xs[i] + a);
    var o = [[g, 0], [xs[n], 0], [xs[n], yb]];
    for (k = n; k >= 1; k--) { var x1 = xs[k] - 1, x0 = xs[k - 1] + 1; o.push([x1, yb], [x1 - 3, yb + fd], [x0 + 3, yb + fd], [x0, yb]); cr.push([[x0, yb], [x1, yb]]); }
    o.push([g, yb], [g, yb - 1.5], [0, yb - 10], [0, 10], [g, 1.5], [g, 0]);
    cuts.push(close(o));
    for (k = 1; k <= n; k++) cr.push([[xs[k], 0], [xs[k], yb]]);
    cr.push([[g, hem], [xs[n], hem]]);
    [1, 1 + n / 2].forEach(function (pn) { var cx = (xs[pn - 1] + xs[pn]) / 2, d = Math.min(30, a * 0.25); cuts.push(circ(cx - d, hem / 2, Math.min(4, hem / 3)), circ(cx + d, hem / 2, Math.min(4, hem / 3))); });
    return wrap(cuts, cr, [hd(xs[0], xs[1], -8, 'S ' + r1(a)), vd(hem, yb, xs[n] + 8, 'H ' + r1(H))], a, a, q.bad);
  }
  /* courier box with tear strip: RSC + two tear lines and a pull-tab cut-out on panel 1 */
  function courier(p) {
    var r = base(p, 'rsc'), H = Math.max(+p.H || 0, 10), y = r.top + Math.max(H * 0.1, 15), xs = r.xs;
    r.creases.push([[xs[1], y], [xs[5], y]], [[xs[1], y + 12], [xs[5], y + 12]]);
    r.cuts.push(rrect(xs[1] + 8, y + 2, 35, 8, 4));
    return r;
  }
  /* double-door / unequal-door boxes: tray without front wall, door panels on the side walls, hinged lid */
  function doors(p, kl, kr) {
    var q = P(p), tk = q.tk, eh = q.W + tk, o = { nofront: 1, doors: [q.L * kl, q.L * kr], eh: eh, lid: 1, tk: tk, top: [[q.H, eh], [q.H, tk], [q.H + 4, 0], [q.H + q.L - 4, 0], [q.H + q.L, tk], [q.H + q.L, eh]] };
    var t = B.tray(q.L, q.W, q.H, 0, q.H, o), cuts = [], cr = [];
    B.place(t, 0, 0, cuts, cr);
    return wrap(cuts, cr, [hd(t.x0, t.x1, -8, 'L ' + r1(q.L)), vd(t.y0, t.y1, t.x1 + q.H + 8, 'W ' + r1(q.W))], q.L, q.W, q.bad);
  }
  function slide(p) {
    var q = P(p), r = base(p, 'b4_drawer_win'), x0 = q.H, y1 = q.H + q.W;
    r.cuts.push(circ(x0 + q.L * 0.35, y1 - 0.12 * q.W, 3), circ(x0 + q.L * 0.65, y1 - 0.12 * q.W, 3));
    return r;
  }
  function neckRigid(p) {
    var q = P(p), bt = Math.max(q.t, 2), hn = Math.max(q.H * 0.18, 12), r = base(p, 'b2_rigid2'), y = r.height + 20, x = 0;
    [[q.L, hn], [q.L, hn], [q.W, hn], [q.W, hn]].forEach(function (s) { r.cuts.push(rect(x, y, s[0], s[1])); x += s[0] + 6; });
    r.dims.push(hd(0, x - 6, y - 8, 'Neck/shoulder strips x4 (glue inside base walls, ' + r1(hn) + ' mm)'));
    r.height = y + hn; if (x - 6 > r.width) r.width = x - 6;
    return r;
  }
  var X = {
    b5_f0207: f0207, b5_f0215: function (p) { return base(p, 'c_slot_crash'); }, b5_f0312: f0312, b5_f0412: function (p) { return base(p, 'mailer'); },
    b5_f0422: function (p) { return trayLock(p, 0); }, b5_f0429: function (p) { return trayLock(p, 1); }, b5_f0439: function (p) { return base(p, 'b2_tray_dbl_hand'); }, b5_f0840: stand,
    b5_carrier: carrier, b5_capsule: function (p) { return base(p, 'c_capsule'); }, b5_milk: function (p) { return base(p, 'c_milk'); }, b5_cup: cupHolder,
    b5_poly6: function (p) { return polyBag(p, 6); }, b5_poly8: function (p) { return polyBag(p, 8); }, b5_buckle: function (p) { return base(p, 'c_buckle'); }, b5_courier: courier,
    b5_door2: function (p) { return doors(p, 0.5, 0.5); }, b5_slide: slide, b5_rotating: function (p) { return doors(p, 0.62, 0.38); },
    b5_hangflip: function (p) { return base(p, 'c_hangflip_win'); }, b5_arc: function (p) { return base(p, 'c_arc_arc'); }, b5_arc_crash: function (p) { return base(p, 'c_arc_crash'); }, b5_arc_tuck: function (p) { return base(p, 'c_arc_tuck'); },
    b5_button: function (p) { return base(p, 'c_button_tuck'); }, b5_button_crash: function (p) { return base(p, 'c_button_crash'); }, b5_house: function (p) { return base(p, 'c_house_slot'); },
    b5_cig: function (p) { return base(p, 'c_flip_tuck'); }, b5_neck: neckRigid
  };
  G.build = function (p) { var f = p && X[p.type]; return f ? f(p) : prev(p); };
  G._b5 = { base: base, combine: combine, trayLock: trayLock, hd: hd, vd: vd, circ: circ, close: close };
  G.BATCH5_TYPES = Object.keys(X);
  var N = function (a, b, c) { return [a, b, c]; };
  G.CATALOG.push(
    { ar: 'FEFCO وتصاميم تقديرية (دفعة 5 - بروفة ورق قبل الإنتاج)', en: 'FEFCO-type extras (batch 5, paper proof first)', items: [
      N('b5_f0207', 'FEFCO 0207 علبة 6 خلايا (علبة + فواصل)', 'FEFCO 0207-type 6-cell box + dividers'), N('b5_f0215', 'FEFCO 0215 (تقديري): أعلى لسانات + قاع أوتو لوك', 'FEFCO 0215-type: slotted top + auto-lock'),
      N('b5_f0312', 'FEFCO 0312 (HSC) + غطاء لسانات منفصل', 'FEFCO 0312-type: HSC + slotted lid cap'), N('b5_f0412', 'FEFCO 0412 (تقديري): صندوق شحن بغطاء مفصلي', 'FEFCO 0412-type: hinged-lid shipper'),
      N('b5_f0422', 'FEFCO 0422 صينية بجدار تقفيل ذاتي (تقديري)', 'FEFCO 0422-type tray, self-locking walls'), N('b5_f0429', 'FEFCO 0429 صينية تقفيل ذاتي + غطاء مفصلي', 'FEFCO 0429-type tray + hinged lid'),
      N('b5_f0439', 'FEFCO 0439 (تقديري): صينية جدار مزدوج + فتحات يد', 'FEFCO 0439-type double-wall tray'), N('b5_f0840', 'FEFCO 0840 (تقديري): ستاند عرض بهيدر وجوانب مائلة', 'FEFCO 0840-type display stand')] },
    { ar: 'حاملات ومشروبات (دفعة 5 - تقديري)', en: 'Carriers & beverage (batch 5)', items: [N('b5_carrier', 'حامل 6 زجاجات / عبوات بفاصل مقبض', '6-pack / bottle carrier'), N('b5_capsule', 'علبة كبسولات قهوة (نافذة + فتحة إبهام)', 'Coffee capsule box'), N('b5_milk', 'كرتونة لبن Gable (تقديري)', 'Gable-top milk carton'), N('b5_cup', 'حامل أكواب (كوبين) بمقبض', 'Paper cup holder (2 cups)')] },
    { ar: 'شنط وعلب خاصة (دفعة 5 - تقديري)', en: 'Special bags & boxes (batch 5)', items: [N('b5_poly6', 'شنطة سداسية', 'Hexagonal shopping bag'), N('b5_poly8', 'شنطة ثمانية', 'Octagonal shopping bag'), N('b5_buckle', 'علبة قاع بكلة (تقديري)', 'Buckle-bottom box'), N('b5_courier', 'علبة كوريير بشريط تمزيق (تقديري)', 'Courier box with tear strip'), N('b5_house', 'علبة بيت (سقف مائل)', 'House-shaped box')] },
    { ar: 'أبواب وتقفيلات خاصة (دفعة 5 - تقديري)', en: 'Doors & special closures (batch 5)', items: [N('b5_door2', 'علبة هدايا بابين', 'Double-door gift box'), N('b5_slide', 'علبة منزلقة مفاجأة (درج + شرائط)', 'Sliding surprise box'), N('b5_rotating', 'علبة فتح جانبي (بابين غير متساويين) (تقديري)', 'Side-opening box (unequal doors)'),
      N('b5_hangflip', 'علبة تعليق بغطاء قلاب ونافذة', 'Hanging flip-top window box'), N('b5_arc', 'غطاء قوسي (فوق وتحت)', 'Arc-overlap lids'), N('b5_arc_crash', 'غطاء قوسي + قاع أوتو لوك', 'Arc lid + auto-lock'), N('b5_arc_tuck', 'غطاء قوسي + قاع تاك', 'Arc lid + tuck bottom'),
      N('b5_button', 'علبة عروة (Buttonhole) + تاك', 'Buttonhole closure box'), N('b5_button_crash', 'علبة عروة + أوتو لوك', 'Buttonhole + auto-lock'), N('b5_cig', 'علبة سجائر/غطاء قلاب (تقديري)', 'Hinged flip-top box (cigarette-type)'), N('b5_neck', 'ريجيد Shoulder-neck مغناطيس (تقديري)', 'Magnetic shoulder-neck rigid')] }
  );
  G.STYLES = G.STYLES.concat(Object.keys(X));
})(this);
