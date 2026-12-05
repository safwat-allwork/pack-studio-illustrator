/* FV Pack Studio v1.9 batch 12 - mailer edge styles (thumb notch, tab lock, handle) and a two-piece RSC. Original code, ES5. Estimates, paper proof first. */
(function (root) {
  var G = root.FVGeo; if (!G || !G._b11 || !G._b2) throw new Error('FVGeo/batch11 missing');
  var prev = G.build, B = G._b2, wrap = B.wrap, r1 = B.r1, P = B.P;
  function copy(r) { var o = {}, k; for (k in r) o[k] = r[k]; return o; }
  function reg(r, id) { var i; for (i = 0; i < r.regions.length; i++) if (r.regions[i].id === id) return r.regions[i]; return null; }
  function slot(x, y, w, h) { var rad = Math.min(w, h) / 2, o = [], i, a, horiz = w >= h, n = 8;
    for (i = 0; i <= n; i++) { a = (horiz ? -Math.PI / 2 : Math.PI) + Math.PI * i / n; o.push(horiz ? [x + w - rad + rad * Math.cos(a), y + rad + rad * Math.sin(a)] : [x + rad + rad * Math.cos(a), y + rad + rad * Math.sin(a)]); }
    for (i = 0; i <= n; i++) { a = (horiz ? Math.PI / 2 : 0) + Math.PI * i / n; o.push(horiz ? [x + rad + rad * Math.cos(a), y + rad + rad * Math.sin(a)] : [x + w - rad + rad * Math.cos(a), y + h - rad + rad * Math.sin(a)]); }
    o.push(o[0].slice()); return o; }
  /* insert points into the first horizontal outline segment at height y that spans [cx-hw, cx+hw] */
  function insertAt(cuts, y, cx, hw, fn) {
    var i, k;
    for (i = 0; i < cuts.length; i++) { var c = cuts[i]; for (k = 0; k < c.length - 1; k++) { var a = c[k], b = c[k + 1];
      if (Math.abs(a[1] - y) < 0.05 && Math.abs(b[1] - y) < 0.05 && Math.min(a[0], b[0]) <= cx - hw && Math.max(a[0], b[0]) >= cx + hw) {
        var dir = b[0] > a[0] ? 1 : -1, pts = fn(dir); cuts[i] = c.slice(0, k + 1).concat(pts, c.slice(k + 1)); return true; } } }
    return false;
  }
  function mailerEdge(r, p) {
    var sk = reg(r, 'SK'), lid = reg(r, 'LID'), rt = reg(r, 'Rt'), lf = reg(r, 'Lf'); if (!sk || !lid || !rt || !lf) return r;
    var o = copy(r), cuts = r.cuts.map(function (c) { return c.slice(); }), cx = sk.x + sk.w / 2, yTop = 1e9, i;
    cuts[0].forEach(function (z) { if (z[1] < yTop) yTop = z[1]; });
    if (p.edge === 'thumb') {
      var ka = Math.max(3, Math.min(+p.ka || 7.5, sk.w / 4));
      insertAt(cuts, yTop, cx, ka, function (dir) { var pts = []; for (i = 0; i <= 12; i++) { var a = Math.PI * i / 12; pts.push([cx - dir * ka * Math.cos(a), yTop + ka * Math.sin(a)]); } return pts; });
    } else if (p.edge === 'tab') {
      var tw = Math.max(10, Math.min(+p.sw1 || 126, sk.w * 0.8)), th = 8;
      insertAt(cuts, yTop, cx, tw / 2, function (dir) { return [[cx - dir * tw / 2, yTop], [cx - dir * (tw / 2 - 3), yTop - th], [cx + dir * (tw / 2 - 3), yTop - th], [cx + dir * tw / 2, yTop]]; });
      cuts.push(slot(cx - (tw + 1) / 2, lid.y + 4, tw + 1, 2.5));
    } else if (p.edge === 'tear') {
      var tw2 = Math.max(8, Math.min(+p.sw1t || 16, lid.h / 3)), ya = lid.y + 23, yb = ya + tw2, xa = lid.x + 8, xb = lid.x + lid.w - 8, on = 5, off = 1.5, xx, ln;
      [ya, yb].forEach(function (yy) { for (xx = xa; xx < xb; xx += on + off) cuts.push([[xx, yy], [Math.min(xx + on, xb), yy]]); });
      var ang = 20 * Math.PI / 180, dx = tw2 * Math.tan(ang);
      for (xx = 0; xx < 3; xx++) { cuts.push([[xa, ya], [xa - dx, yb]].map(function (z) { return z; })); break; }
    } else if (p.edge === 'handle') {
      var hl = Math.max(30, Math.min(+p.sw5 || 120, rt.h - 20)), hr = Math.max(8, Math.min(+p.tr1 || 20, rt.w - 12));
      cuts.push(slot(rt.x + (rt.w - hr) / 2, rt.y + (rt.h - hl) / 2, hr, hl));
      [0.3, 0.7].forEach(function (f) { cuts.push(slot(lf.x + (lf.w - 4) / 2, lf.y + lf.h * f - 10, 4, 20)); });
    }
    o.cuts = cuts; return o;
  }
  /* two-piece RSC: two identical pieces of (L + W) wide, no glue flap; flaps W/2 each side with slot gaps */
  function rsc2(p) {
    var q = P(p), L = q.L, W = q.W, H = q.H, s = Math.max(isFinite(+p.slot) ? +p.slot : 6, 2), fh = W / 2, cuts = [], cr = [], pc;
    for (pc = 0; pc < 2; pc++) {
      var x0 = pc * (L + W + 12), xs = [x0, x0 + L, x0 + L + W], y0 = fh, y1 = fh + H, pts = [[x0, y0]], k;
      for (k = 0; k < 2; k++) { var a = xs[k] + (k ? s / 2 : 0), b = xs[k + 1] - (k ? 0 : s / 2); pts.push([a, y0], [a + 2, 0], [b - 2, 0], [b, y0]); }
      pts.push([xs[2], y1]);
      for (k = 1; k >= 0; k--) { var a2 = xs[k] + (k ? s / 2 : 0), b2 = xs[k + 1] - (k ? 0 : s / 2); pts.push([b2, y1], [b2 - 2, y1 + fh], [a2 + 2, y1 + fh], [a2, y1]); }
      pts.push([x0, y1], [x0, y0]);
      /* clean consecutive duplicates */
      var cl = [pts[0]], i; for (i = 1; i < pts.length; i++) { var z = cl[cl.length - 1]; if (Math.abs(z[0] - pts[i][0]) > 1e-6 || Math.abs(z[1] - pts[i][1]) > 1e-6) cl.push(pts[i]); }
      cuts.push(cl);
      cr.push([[x0, y0], [xs[2], y0]], [[x0, y1], [xs[2], y1]], [[xs[1], y0], [xs[1], y1]]);
    }
    return wrap(cuts, cr, [{ a: [0, -8], b: [2 * (L + W) + 12, -8], text: '2 x (L+W) ' + r1(L + W), side: 'h' }], L, W, q.bad);
  }
  G.build = function (p) {
    if (p && p.type === 'b12_rsc2') return rsc2(p);
    var r = prev(p);
    if (p && p.type === 'mailer' && p.edge && p.edge !== 'std') r = mailerEdge(r, p);
    return r;
  };
  G.CATALOG.push({ ar: 'علبة كرتون من قطعتين (دفعة 12 - تقديري)', en: 'Two-piece RSC (batch 12)', items: [['b12_rsc2', 'RSC من قطعتين (بدون لسان لزق)', 'Two-piece RSC (no glue flap, estimate)']] });
  G.STYLES = G.STYLES.concat(['b12_rsc2']);
})(this);
