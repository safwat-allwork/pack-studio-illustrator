/* FV Pack Studio v1.6.6b batch 7 - folding-box variants (tear line, buckle slits, lock tab, tissue opening, neck lock, fry scoop, burger clamshell, hanging prism tubes).
   Original code, ES5. Decorations are placed by rule on our own blanks; all are approximations: make a paper proof first. */
(function (root) {
  var G = root.FVGeo; if (!G || !G._b5) throw new Error('FVGeo/batch5 missing');
  var B = G._b2, K = G._b5, prev = G.build, base = K.base, rrect = B.rrect, rect = B.rect, P = B.P, r1 = B.r1;
  function bb(r) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; r.cuts.forEach(function (c) { c.forEach(function (q) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }); }); return [x0, y0, x1, y1]; }
  function mid(r) { var b = bb(r); return { x0: b[0], y0: b[1], x1: b[2], y1: b[3], cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2 }; }
  /* body rows of a carton result: y from r.top to r.top + r.body when available */
  function rows(r) { var m = mid(r), hs = [], W = m.x1 - m.x0;
    r.creases.forEach(function (c) { if (c.length === 2 && Math.abs(c[0][1] - c[1][1]) < 0.01 && Math.abs(c[1][0] - c[0][0]) > W * 0.5) hs.push(c[0][1]); });
    hs.sort(function (a, b) { return a - b; });
    if (hs.length >= 2) return [hs[0], hs[hs.length - 1]];
    return [m.y0 + (m.y1 - m.y0) * 0.35, m.y0 + (m.y1 - m.y0) * 0.65]; }
  function tear(r) { var m = mid(r), y = rows(r)[0] + (rows(r)[1] - rows(r)[0]) * 0.14, xa = r.xs && r.xs.length > 1 ? r.xs[0] : m.x0 + 10, xb = m.x1 - 10;
    r.creases.push([[xa, y], [xb, y]], [[xa, y + 8], [xb, y + 8]]); r.cuts.push(rrect(xa + 8, y + 1.5, 28, 5, 2.5)); return r; }
  function buckle(r) { var m = mid(r), y = rows(r)[1] - (rows(r)[1] - rows(r)[0]) * 0.18, x1 = r.xs && r.xs.length > 2 ? r.xs[1] : m.x0 + (m.x1 - m.x0) * 0.3;
    var pc = r.xs && r.xs.length > 3 ? (r.xs[1] + r.xs[2]) / 2 : m.x0 + (m.x1 - m.x0) * 0.4; if (r.xs && r.xs.length === 5) pc = (r.xs[0] + r.xs[1]) / 2; var hw = Math.min(r.xs && r.xs.length > 3 ? Math.abs(r.xs[1] - r.xs[0]) : 40, 60) * 0.5; r.cuts.push(rrect(pc - hw * 0.8, y, hw * 0.55, 2.4, 1.2), rrect(pc + hw * 0.25, y, hw * 0.55, 2.4, 1.2)); return r; }
  function lockTab(r) { var m = mid(r), y = m.y0 + (m.y1 - m.y0) * 0.5; r.cuts.push(rrect(m.cx - 8, y, 16, 2.4, 1.2)); return r; }
  function zip(r) { var m = mid(r), y = m.y0 + (m.y1 - m.y0) * 0.12; r.creases.push([[m.x0 + 6, y], [m.x1 - 6, y]], [[m.x0 + 6, y + 7], [m.x1 - 6, y + 7]]); r.cuts.push(rrect(m.x0 + 12, y + 1.5, 24, 4, 2)); return r; }
  function tissue(p) { var r = base(p, 'rsc'), q = P(p), m = mid(r), y = rows(r)[0] - 0; var tp = r.xs.length > 2 ? [r.xs[1], r.xs[2]] : [m.cx - q.W / 2, m.cx + q.W / 2];
    /* oval opening in the middle of the top panel (the flap row above the L panel) */
    r.cuts.push(rrect(r.xs[1] + (r.xs[2] - r.xs[1]) * 0.5 - q.L * 0.3, m.y0 + Math.max(r.top, 20) * 0.5 - 5, q.L * 0.6, 10, 5)); return r; }
  function neck(p) { var r = base(p, 'c_tuck_notch'), m = mid(r); r.cuts.push(rrect(m.cx - 10, rows(r)[1] - 8, 20, 2.4, 1.2)); return r; }
  function fries(p) { var q = P(p), t = B.tray(q.L, q.W, q.H, q.H * 0.45, q.H * 0.7, { notch: 1 }), cuts = [], cr = []; B.place(t, 0, 0, cuts, cr);
    return B.wrap(cuts, cr, [K.hd(t.x0, t.x1, t.y3 + 8, 'L ' + r1(q.L)), K.vd(t.y0, t.y1, t.x1 + q.H + 8, 'W ' + r1(q.W))], q.L, q.W, q.bad); }
  function burger(p) { var q = P(p), eh = q.W * 0.9, t = B.tray(q.L, q.W, q.H * 0.6, q.H * 0.6, q.H * 0.6, { eh: eh, lid: 1, tk: q.tk, top: [[q.H * 0.6, eh], [q.H * 0.6, q.tk], [q.H * 0.6 + 4, 0], [q.H * 0.6 + q.L - 4, 0], [q.H * 0.6 + q.L, q.tk], [q.H * 0.6 + q.L, eh]] }), cuts = [], cr = []; B.place(t, 0, 0, cuts, cr);
    return B.wrap(cuts, cr, [K.hd(t.x0, t.x1, t.y3 + 8, 'L ' + r1(q.L))], q.L, q.W, q.bad); }
  function hangTube(p, base0) { var r = base(p, base0), m = mid(r), tab = rrect(m.cx - 18, m.y0 - 20, 36, 22, 4);
    r.cuts.push(tab, K.circ(m.cx, m.y0 - 9, 4)); r.creases.push([[m.cx - 18, m.y0 + 1], [m.cx + 18, m.y0 + 1]]); return r; }
  var T = [
    ['b7_flip_lock', 'علبة قلاب بلسان قفل', 'Flip-top mailer + lock tab', function (p) { return lockTab(base(p, 'b5_f0412')); }],
    ['b7_flip_buckle', 'علبة قلاب بكلات أمان', 'Flip-top mailer + security buckle slits', function (p) { return buckle(base(p, 'b5_f0412')); }],
    ['b7_flip_tear', 'علبة قلاب بخط تمزيق', 'Flip-top mailer + tear line', function (p) { return tear(base(p, 'b5_f0412')); }],
    ['b7_flip_zip', 'علبة قلاب بسوستة تمزيق', 'Flip-top mailer + zipper strip', function (p) { return zip(base(p, 'b5_f0412')); }],
    ['b7_flip_tuck_tear', 'قلاب + تاك أمامي + خط تمزيق', 'Flip-top tuck-front + tear line', function (p) { return tear(base(p, 'c_flip_tuck')); }],
    ['b7_flip_tuck_buckle', 'قلاب + تاك أمامي + بكلة', 'Flip-top tuck-front + buckle slits', function (p) { return buckle(base(p, 'c_flip_tuck')); }],
    ['b7_tuck_tear', 'علبة تاك بخط تمزيق', 'Tuck end + tear line', function (p) { return tear(base(p, 'c_tuck_crash')); }],
    ['b7_slot_tear', 'علبة سلوتد بخط تمزيق', 'Slotted box + tear line', function (p) { return tear(base(p, 'rsc')); }],
    ['b7_crash_buckle', 'علبة أوتو لوك + بكلة أمان', 'Auto-lock box + buckle slits', function (p) { return buckle(base(p, 'c_tuck_crash')); }],
    ['b7_neck', 'علبة عطر Neck-lock (تقديري)', 'Neck-lock perfume box', neck],
    ['b7_tissue', 'علبة مناديل (فتحة بيضاوية)', 'Tissue box (oval opening)', tissue],
    ['b7_fries', 'علبة بطاطس (واجهة مقوسة)', 'French fry box (scooped front)', fries],
    ['b7_burger', 'علبة برجر (قلاب)', 'Burger clamshell box', burger],
    ['b7_hang_tri', 'علبة تعليق مثلثة (منشور) (تقديري)', 'Hanging triangular prism box', function (p) { return hangTube(p, 'tube3'); }],
    ['b7_hang_poly', 'علبة تعليق مضلعة (تقديري)', 'Hanging polygonal box', function (p) { return hangTube(p, 'tube6'); }],
    ['b7_hang_oct', 'علبة تعليق ثمانية (تقديري)', 'Hanging octagon box', function (p) { return hangTube(p, 'tube8'); }]
  ];
  G._b7 = { tear: tear, buckle: buckle, lockTab: lockTab, zip: zip, mid: mid, rows: rows, neck: neck };
  var X = {};
  T.forEach(function (t) { X[t[0]] = t[3]; });
  G.build = function (p) { var f = p && X[p.type]; return f ? f(p) : prev(p); };
  G.CATALOG.push({ ar: 'علب طي: تنويعات (دفعة 7 - تقديري: بروفة ورق)', en: 'Folding box variants (batch 7)', items: T.map(function (t) { return [t[0], t[1], t[2]]; }) });
  G.STYLES = G.STYLES.concat(Object.keys(X));
})(this);
