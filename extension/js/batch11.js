/* FV Pack Studio v1.9 batch 11 - independent Top and Bottom components for the carton body, and hand holes on RSC / HSC / FOL. Original code, ES5. Estimates, paper proof first. */
(function (root) {
  var G = root.FVGeo; if (!G || !G._carton || !G._b10) throw new Error('FVGeo carton/batch10 missing');
  var prev = G.build, carton = G._carton;
  var KINDS = { tuck: { kind: 'tuck' }, rte: { kind: 'tuck', rev: 1 }, round: { kind: 'round' }, notch: { kind: 'notch' }, hang: { kind: 'hang' }, crash: { kind: 'crash' }, buckle: { kind: 'buckle' }, slot: { kind: 'slot' }, full: { kind: 'full' }, open: { kind: 'open' }, flip: { kind: 'flip' }, arc: { kind: 'arc' }, house: { kind: 'house' }, ovl: { kind: 'ovl' } };
  G.PARTS = ['tuck', 'rte', 'round', 'notch', 'hang', 'crash', 'buckle', 'slot', 'full', 'open', 'flip', 'arc', 'house', 'ovl'];
  function rr(x, y, w, h) { var r = Math.min(w, h) / 2, o = [], i, a; for (i = 0; i <= 8; i++) { a = -Math.PI / 2 + Math.PI * i / 8; o.push([x + w - r + r * Math.cos(a), y + r + (h / 2 - r) + (r) * Math.sin(a)]); } for (i = 0; i <= 8; i++) { a = Math.PI / 2 + Math.PI * i / 8; o.push([x + r + r * Math.cos(a), y + r + (h / 2 - r) + r * Math.sin(a)]); } o.push(o[0].slice()); return o; }
  function hand(r, p) {
    var xs = r.xs, top = r.top, body = r.body;
    if (!xs || xs.length !== 6 || !(body > top)) return r;
    var sw = Math.max(20, +p.sw || 90), sh = 20, o = {}, k, cuts = r.cuts.slice(), cx, len;
    for (k in r) o[k] = r[k];
    [[2, 3], [4, 5]].forEach(function (pr) { var x0 = xs[pr[0]], x1 = xs[pr[1]]; len = Math.min(sw, (x1 - x0) - 16, 0.9 * (x1 - x0)); if (len < 10) return; cx = (x0 + x1) / 2; cuts.push(rr(cx - len / 2, top + Math.min(25, (body - top) / 4) - sh / 2, len, sh)); });
    o.cuts = cuts; return o;
  }
  G.build = function (p) {
    var r, tk = p && p.top && p.top !== 'std' && KINDS[p.top], bk = p && p.bot && p.bot !== 'std' && KINDS[p.bot];
    if (p && (tk || bk)) {
      var base = (p.type === 'tuck' || p.type === 'rte') ? 'tuck' : null;
      var tkd = tk || { kind: (p.type === 'rsc' || p.type === 'hsc' || p.type === 'fol') ? 'slot' : (p.type === 'hsc' ? 'open' : 'tuck') };
      var bkd = bk || { kind: (p.type === 'rsc' || p.type === 'fol') ? 'slot' : (p.type === 'rte' ? 'tuck' : 'tuck'), rev: p.type === 'rte' ? 1 : 0 };
      if (p.type === 'fol') { tkd = tk || { kind: 'full' }; bkd = bk || { kind: 'full' }; }
      if (p.type === 'hsc') { tkd = tk || { kind: 'open' }; bkd = bk || { kind: 'slot' }; }
      r = carton(p, tkd, bkd, 0);
    } else r = prev(p);
    if (p && p.hand && (p.type === 'rsc' || p.type === 'hsc' || p.type === 'fol')) r = hand(r, p);
    return r;
  };
  G._b11 = true;
})(this);
