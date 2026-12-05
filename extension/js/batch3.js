/* FV Pack Studio v1.6 batch 3 - sleeves, envelopes, paper bags, folders, display trays. Original code, ES5. Needs batch2.js loaded first.
   Parametric construction from L, W, H, board/paper thickness, glue and tuck fields. Units mm, y down. Make a paper mock-up first. */
(function (root) {
  var G = root.FVGeo; if (!G || !G._b2) throw new Error('FVGeo/batch2 missing');
  var B = G._b2, prev = G.build, arc = B.arc, rrect = B.rrect, rect = B.rect, r1 = B.r1, P = B.P, wrap = B.wrap, dedupe = B.dedupe;
  function hd(x1, x2, y, t) { return { a: [x1, y], b: [x2, y], text: t, side: 'h' }; }
  function vd(y1, y2, x, t) { return { a: [x, y1], b: [x, y2], text: t, side: 'v' }; }
  function close(pts) { var d = dedupe(pts); d.push(d[0].slice()); return d; }
  function rot(arr) { return arr.map(function (l) { return l.map(function (q) { return [q[1], -q[0]]; }); }); }

  /* open sleeve: glue | L | W | L | W, both ends open. win: window on panel 1; notch: thumb notch on both edges of panel 1 */
  function sleeve(p, win, notch) {
    var q = P(p), L = q.L, W = q.W, H = q.H, g = q.g, pw = [L, W, L, W], xs = [g], i, cuts = [], cr = [], k;
    for (i = 0; i < 4; i++) xs.push(xs[i] + pw[i]);
    var c0 = Math.min(10, H / 4), rl = Math.min(1.5, c0 / 2), r = Math.min(15, L / 5), cx = (xs[0] + xs[1]) / 2, o = [[g, 0]], ar = arc(cx, 0, r, Math.PI, 0, 12), n;
    if (notch) { o.push([cx - r, 0]); for (n = 0; n < ar.length; n++) o.push([ar[n][0], Math.abs(ar[n][1])]); o.push([cx + r, 0]); }
    o.push([xs[4], 0], [xs[4], H]);
    if (notch) { o.push([cx + r, H]); for (n = ar.length - 1; n >= 0; n--) o.push([ar[n][0], H - Math.abs(ar[n][1])]); o.push([cx - r, H]); }
    o.push([g, H], [g, H - rl], [0, H - c0], [0, c0], [g, rl], [g, 0]);
    cuts.push(close(o));
    for (k = 1; k <= 4; k++) cr.push([[xs[k], k === 4 ? 0 : 0], [xs[k], H]]);
    cr.push([[g, 0], [g, H]]);
    if (win) cuts.push(rrect(xs[0] + L * 0.15, H * 0.2, L * 0.7, H * 0.6, Math.min(6, H * 0.1)));
    return wrap(cuts, cr, [hd(xs[0], xs[1], -8, 'L ' + r1(L)), hd(xs[1], xs[2], -8, 'W ' + r1(W)), vd(0, H, xs[4] + 8, 'H ' + r1(H))], L, W, q.bad, win ? ['window'] : []);
  }
  /* envelope: body L x H (L wide). flap: tri | round | wallet. rotated = opening on the short side. win = window cut-out */
  function envelope(p, flap, win, rotated) {
    var q = P(p), L = rotated ? q.H : q.L, H = rotated ? q.L : q.H, sf = flap === 'wallet' ? 0.2 * L : 0.25 * L, bf = flap === 'wallet' ? 0.6 * H : 0.4 * H, tf = flap === 'wallet' ? 0.5 * H : flap === 'round' ? 0.4 * H : 0.5 * H;
    var sx = 0.15 * H, sy = 0.15 * L, x0 = sf, y0 = tf, top = [], r, k;
    if (flap === 'round') { r = Math.min(tf * 0.9, L / 4); top = [[x0, y0], [x0, y0 - tf + r]].concat(arc(x0 + r, y0 - tf + r, r, Math.PI, 1.5 * Math.PI, 6), arc(x0 + L - r, y0 - tf + r, r, 1.5 * Math.PI, 2 * Math.PI, 6), [[x0 + L, y0]]); }
    else if (flap === 'wallet') top = [[x0, y0], [x0 + 0.12 * L, y0 - tf], [x0 + 0.88 * L, y0 - tf], [x0 + L, y0]];
    else top = [[x0, y0], [x0 + L / 2, y0 - tf], [x0 + L, y0]];
    var o = top.concat([[x0 + L, y0 + sx], [x0 + L + sf, y0 + 0.3 * H], [x0 + L + sf, y0 + 0.7 * H], [x0 + L, y0 + H - sx], [x0 + L, y0 + H], [x0 + L - sy, y0 + H + bf], [x0 + sy, y0 + H + bf], [x0, y0 + H], [x0, y0 + H - sx], [x0 - sf, y0 + 0.7 * H], [x0 - sf, y0 + 0.3 * H], [x0, y0 + sx], [x0, y0]]);
    var cuts = [close(o)], cr = [[[x0, y0], [x0 + L, y0]], [[x0, y0 + H], [x0 + L, y0 + H]], [[x0, y0 + sx], [x0, y0 + H - sx]], [[x0 + L, y0 + sx], [x0 + L, y0 + H - sx]]];
    if (win) cuts.push(rrect(x0 + L * 0.1, y0 + H * 0.3, L * 0.5, H * 0.3, 4));
    var dm = [hd(x0, x0 + L, y0 + H + bf + 8, 'L ' + r1(L)), vd(y0, y0 + H, x0 + L + sf + 8, 'H ' + r1(H))];
    if (rotated) { cuts = rot(cuts); cr = rot(cr); dm = dm.map(function (d) { return { a: [d.a[1], -d.a[0]], b: [d.b[1], -d.b[0]], text: d.text, side: d.side === 'h' ? 'v' : 'h' }; }); }
    return wrap(cuts, cr, dm, L, H, q.bad, win ? ['window'] : []);
  }
  /* paper bag: glue | L | W | L | W, top hem, folded gussets, square (SOS style) glued bottom.
     handle: round (2 holes per wide panel) | dcut (rounded die-cut grip) | none. win: window on panel 1 */
  function bag(p, handle, win, o) {
    o = o || {};
    var q = P(p), L = q.L, W = q.W, H = q.H, g = q.g, hem = Math.min(o.hem || 25, H / 3), pw = [L, W, L, W], xs = [g], i, k, cuts = [], cr = [];
    for (i = 0; i < 4; i++) xs.push(xs[i] + pw[i]);
    var yb = hem + H, fl = W / 2 + 5, o = [[g, 0], [xs[4], 0], [xs[4], yb]];
    for (k = 4; k >= 1; k--) {
      var a = xs[k - 1] + 1, b = xs[k] - 1;
      if (k % 2 === 0) { o.push([b, yb], [b - 3, yb + W / 2], [a + 3, yb + W / 2], [a, yb]); cr.push([[a, yb], [a + W / 2, yb + W / 2]], [[b, yb], [b - W / 2, yb + W / 2]], [[a + W / 2, yb + W / 2], [b - W / 2, yb + W / 2]], [[a, yb], [b, yb]]); }
      else { o.push([b, yb], [b - 3, yb + fl], [a + 3, yb + fl], [a, yb]); cr.push([[a, yb], [b, yb]]); }
    }
    o.push([g, yb], [g, yb - 1.5], [0, yb - 10], [0, 10], [g, 1.5], [g, 0]);
    cuts.push(close(o));
    for (k = 1; k <= 4; k++) cr.push([[xs[k], 0], [xs[k], yb]]);
    cr.push([[g, hem], [xs[4], hem]], [[xs[1] + L + W / 2, hem], [xs[1] + L + W / 2, yb]], [[xs[3] + W / 2, hem], [xs[3] + W / 2, yb]]);
    [1, 3].forEach(function (pn) {
      var cx = (xs[pn - 1] + xs[pn]) / 2;
      if (handle === 'round') { var dxh = Math.min(40, pw[pn - 1] * 0.25), hr = o.hr || Math.min(4, hem / 3); cuts.push(close(arc(cx - dxh, hem / 2, hr, 0, 2 * Math.PI, 24)), close(arc(cx + dxh, hem / 2, hr, 0, 2 * Math.PI, 24))); }
      if (handle === 'dcut') { var hw = Math.min(90, pw[pn - 1] * 0.45), hh = Math.max(6, Math.min(18, hem * 0.7)); cuts.push(rrect(cx - hw / 2, hem / 2 - hh / 2, hw, hh, hh / 2)); }
    });
    if (win) cuts.push(rrect(xs[0] + L * 0.2, hem + H * 0.25, L * 0.6, H * 0.4, 6));
    return wrap(cuts, cr, [hd(xs[0], xs[1], -8, 'L ' + r1(L)), hd(xs[1], xs[2], -8, 'W ' + r1(W)), vd(hem, yb, xs[4] + 8, 'H ' + r1(H))], L, W, q.bad, win ? ['window'] : []);
  }
  /* presentation folder: left panel | spine | right panel, size W x H each (W = page width, H = page height). pockets = 'R' | 'LR'. slit = business-card slits.
     Pocket flap hangs from the panel bottom, folds up and is glued along its two side strips. */
  function folder(p, pockets, slit) {
    var q = P(p), PW = q.W, PH = q.H, S = Math.max(q.t, 3), pd = Math.max(PH * 0.4, 40), xl = 0, xr = PW + S, cuts = [], cr = [], holes = [], r = Math.min(10, pd / 4, PW / 8), sc = Math.min(PW * 0.18, 25);
    var o = [[0, 0], [2 * PW + S, 0], [2 * PW + S, PH]];
    function pocket(x0, x1) {
      var cx = (x0 + x1) / 2, pts = [[x1, PH], [x1, PH + pd - r]].concat(arc(x1 - r, PH + pd - r, r, 0, Math.PI / 2, 5));
      var sa = arc(cx, PH + pd, sc, 0, Math.PI, 12), j;
      pts.push([cx + sc, PH + pd]); for (j = 0; j < sa.length; j++) pts.push([sa[j][0], PH + pd - Math.abs(sa[j][1] - (PH + pd))]);
      pts.push([cx - sc, PH + pd]); pts = pts.concat(arc(x0 + r, PH + pd - r, r, Math.PI / 2, Math.PI, 5)); pts.push([x0, PH + pd - r], [x0, PH]);
      cr.push([[x0, PH], [x1, PH]]);
      if (slit) { var sw = Math.min(90, (x1 - x0) * 0.6); holes.push(rect(cx - sw / 2, PH + pd * 0.5, sw, 1)); }
      return pts;
    }
    var rt = pockets.indexOf('R') >= 0, lt = pockets.indexOf('L') >= 0;
    if (rt) pocket(xr, 2 * PW + S).forEach(function (z) { o.push(z); }); else o.push([xr, PH]);
    o.push([PW, PH]);
    if (lt) pocket(0, PW).forEach(function (z) { o.push(z); }); else o.push([0, PH]);
    o.push([0, 0]);
    cuts.push(close(o)); holes.forEach(function (h) { cuts.push(h); });
    cr.push([[PW, 0], [PW, PH]], [[xr, 0], [xr, PH]]);
    return wrap(cuts, cr, [hd(0, PW, -8, 'W ' + r1(PW)), hd(PW, xr, -8, 'S ' + r1(S)), vd(0, PH, 2 * PW + S + 8, 'H ' + r1(PH)), vd(PH, PH + pd, -8, 'P ' + r1(pd))], PW, PH, q.bad, ['folder']);
  }
  /* display tray: tray with a taller header (back wall), low front. scoop = deep finger scoop in front wall */
  function display(p, scoop, hand) {
    var q = P(p), hf = Math.max(q.H * 0.4, 12), eh = q.H * 0.9, hb = q.H, o = { eh: eh, hand: hand, notch: scoop }, t = B.tray(q.L, q.W, hb, hf, q.H, o), cuts = [], cr = [];
    B.place(t, 0, 0, cuts, cr);
    return wrap(cuts, cr, [hd(t.x0, t.x1, t.y3 + 8, 'L ' + r1(q.L)), vd(t.y0, t.y1, t.x1 + q.H + 8, 'W ' + r1(q.W)), vd(0, eh, -8, 'Header ' + r1(eh + hb))], q.L, q.W, q.bad, ['display']);
  }
  var X = {
    b3_sleeve_win: function (p) { return sleeve(p, 1, 0); }, b3_sleeve_notch: function (p) { return sleeve(p, 0, 1); }, b3_sleeve_winnotch: function (p) { return sleeve(p, 1, 1); },
    b3_env_round: function (p) { return envelope(p, 'round'); }, b3_env_wallet: function (p) { return envelope(p, 'wallet'); }, b3_env_catalog: function (p) { return envelope(p, 'round', 0, 1); }, b3_env_window: function (p) { return envelope(p, 'tri', 1); },
    b3_bag_rope: function (p) { return bag(p, 'round', 0, { hem: 40, hr: 4.5 }); }, b3_bag_dcut: function (p) { return bag(p, 'dcut'); }, b3_bag_plain: function (p) { return bag(p, 'none'); }, b3_bag_round_win: function (p) { return bag(p, 'round', 1); }, b3_bag_dcut_win: function (p) { return bag(p, 'dcut', 1); },
    b3_fold_1: function (p) { return folder(p, 'R', 0); }, b3_fold_2: function (p) { return folder(p, 'LR', 0); }, b3_fold_card: function (p) { return folder(p, 'LR', 1); },
    b3_disp_header: function (p) { return display(p, 0, 0); }, b3_disp_scoop: function (p) { return display(p, 1, 0); }, b3_disp_hand: function (p) { return display(p, 0, 1); }
  };
  G.build = function (p) { var f = p && X[p.type]; return f ? f(p) : prev(p); };
  G.BATCH3_TYPES = Object.keys(X);
  var N = function (a, b, c) { return [a, b, c]; };
  G.CATALOG.push(
    { ar: 'أكمام (دفعة 3)', en: 'Sleeves (batch 3)', items: [N('b3_sleeve_win', 'كم بنافذة', 'Sleeve with window'), N('b3_sleeve_notch', 'كم بفتحة إبهام', 'Sleeve with thumb notch'), N('b3_sleeve_winnotch', 'كم بنافذة + فتحة إبهام', 'Sleeve, window + thumb notch')] },
    { ar: 'ظروف (دفعة 3)', en: 'Envelopes (batch 3)', items: [N('b3_env_round', 'ظرف بلسان مدوّر', 'Pocket envelope, round flap'), N('b3_env_wallet', 'ظرف محفظة (Wallet)', 'Wallet envelope'), N('b3_env_catalog', 'ظرف كتالوج (فتح من الجنب القصير)', 'Catalog envelope (short side)'), N('b3_env_window', 'ظرف بنافذة', 'Envelope with window')] },
    { ar: 'شنط ورق (دفعة 3)', en: 'Paper bags (batch 3)', items: [N('b3_bag_dcut', 'شنطة بمقبض قص (D-cut)', 'Bag with die-cut handle'), N('b3_bag_plain', 'شنطة بدون مقبض', 'Bag without handle'), N('b3_bag_round_win', 'شنطة بفتحات + نافذة', 'Bag with hand holes + window'), N('b3_bag_dcut_win', 'شنطة D-cut + نافذة', 'Die-cut handle + window')] },
    { ar: 'فولدرات (دفعة 3)', en: 'Folders (batch 3)', items: [N('b3_fold_1', 'فولدر بجيب واحد', 'Folder, 1 pocket'), N('b3_fold_2', 'فولدر بجيبين', 'Folder, 2 pockets'), N('b3_fold_card', 'فولدر جيبين + فتحات كارت', 'Folder, 2 pockets + card slits')] },
    { ar: 'عرض (Display) (دفعة 3)', en: 'Display trays (batch 3)', items: [N('b3_disp_header', 'صينية عرض بهيدر', 'Display tray with header'), N('b3_disp_scoop', 'صينية عرض بهيدر + فتحة إصبع', 'Header tray + finger scoop'), N('b3_disp_hand', 'صينية عرض بهيدر + فتحات يد', 'Header tray + hand holes')] }
  );
  G.STYLES = G.STYLES.concat(Object.keys(X));
})(this);
