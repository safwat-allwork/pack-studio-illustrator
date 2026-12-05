/* FV Pack Studio v1.1 - geometry (original code). Units: mm, layout y grows downward.
   Styles: rsc (FEFCO 0201), fol (0203 full overlap), hsc (0200 half slotted), tuck (straight tuck end),
           rte (reverse tuck end), sleeve (open sleeve).  Board thickness t is a simplified compensation. */
(function (root) {
  var STYLES = ['rsc', 'fol', 'hsc', 'tuck', 'rte', 'sleeve'];
  function build(p) {
    var warnings = [];
    var t = Math.max(0, +p.thick || 0), L0 = +p.L, W0 = +p.W, H = +p.H, g = +p.glue, s0 = +p.slot, tuck = +p.tuck || 15;
    if (!(L0 > 5) || !(W0 > 5) || !(H > 5)) warnings.push('dims');
    L0 = Math.max(L0 || 0, 10); W0 = Math.max(W0 || 0, 10); H = Math.max(H || 0, 10);
    var L = L0 + t, W = W0 + t, s = Math.max(isFinite(s0) ? s0 : 6, t);
    if (!(g >= 5)) g = 5;
    if (g > Math.min(L, W)) { g = Math.min(L, W); warnings.push('glue'); }
    if (s > Math.min(L, W) / 2) { s = Math.min(L, W) / 2; warnings.push('slot'); }
    var type = p.type || 'rsc', pw = [L, W, L, W];
    var xs = [0, g, g + L, g + L + W, g + 2 * L + W, g + 2 * L + 2 * W];
    var fh = [0, 0, 0, 0]; // flap heights per panel (1..4), top and bottom use same
    var lidTop = (type === 'tuck' || type === 'rte');
    if (type === 'rsc' || type === 'hsc') fh = [W / 2, W / 2, W / 2, W / 2];
    if (type === 'fol') fh = [W, W / 2, W, W / 2]; // outer (length) flaps full width, inner flaps half
    var dust = Math.min(W * .6, W + tuck - 2);
    var topH = [0, 0, 0, 0], botH = [0, 0, 0, 0], lidK = { top: 0, bot: 0 };
    var i;
    if (type === 'rsc' || type === 'fol') { topH = fh.slice(); botH = fh.slice(); }
    if (type === 'hsc') topH = fh.slice();
    if (lidTop) {
      topH = [0, dust, 0, dust]; botH = [0, dust, 0, dust];
      lidK.top = 3; lidK.bot = (type === 'rte') ? 1 : 3;
    }
    var T = Math.max.apply(null, topH.concat([lidK.top ? W + tuck : 0]));
    var B = Math.max.apply(null, botH.concat([lidK.bot ? W + tuck : 0]));
    var yt = T, yb = T + H, total = T + H + B;
    var cuts = [], creases = [], reg = [];
    var c = Math.min(10, H / 4), rl = Math.min(1.5, c / 2), cham = 5;
    var outline = [[g, yt]];
    /* top edge, left to right */
    function edgeFeature(k, dir, h, isLid, y0) {
      var a = xs[k] + s / 2, b = xs[k + 1] - s / 2, pts, ch = isLid ? 0 : (type === 'rsc' || type === 'hsc' || type === 'fol') ? 0 : cham;
      if (isLid) {
        var yl = y0 + dir * W, yk = y0 + dir * (W + tuck);
        pts = [[a, y0], [a, yl], [a + 4, yk], [b - 4, yk], [b, yl], [b, y0]];
        creases.push([[a, yl], [b, yl]]);
        var id = (dir < 0 ? 'T' : 'B') + k;
        reg.push({ id: id, x: xs[k], y: dir < 0 ? y0 - W : y0, w: pw[k - 1], h: W, parent: 'P' + k, hinge: dir < 0 ? 'top' : 'bottom' });
        reg.push({ id: id + 'k', x: xs[k], y: dir < 0 ? yl - tuck : yl, w: pw[k - 1], h: tuck, parent: id, hinge: dir < 0 ? 'top' : 'bottom' });
      } else {
        var e = y0 + dir * h;
        pts = [[a, y0], [a + ch, e], [b - ch, e], [b, y0]];
        reg.push({ id: (dir < 0 ? 'T' : 'B') + k, x: xs[k], y: dir < 0 ? y0 - h : y0, w: pw[k - 1], h: h, parent: 'P' + k, hinge: dir < 0 ? 'top' : 'bottom' });
      }
      creases.push([[a, y0], [b, y0]]);
      return pts;
    }
    for (i = 1; i <= 4; i++) {
      var f;
      if (lidK.top === i) f = edgeFeature(i, -1, 0, true, yt);
      else if (topH[i - 1] > 0) f = edgeFeature(i, -1, topH[i - 1], false, yt);
      else f = null;
      if (f) for (var q = 0; q < f.length; q++) outline.push(f[q]);
    }
    outline.push([xs[5], yt], [xs[5], yb]);
    /* bottom edge, right to left */
    for (i = 4; i >= 1; i--) {
      var f2;
      if (lidK.bot === i) f2 = edgeFeature(i, 1, 0, true, yb);
      else if (botH[i - 1] > 0) f2 = edgeFeature(i, 1, botH[i - 1], false, yb);
      else f2 = null;
      if (f2) for (var q2 = f2.length - 1; q2 >= 0; q2--) outline.push(f2[q2]);
    }
    /* glue flap, bottom to top */
    outline.push([g, yb], [g, yb - rl], [0, yb - c], [0, yt + c], [g, yt + rl], [g, yt]);
    cuts.push(outline);
    for (i = 1; i <= 4; i++) creases.push([[xs[i], i === 1 ? yt + rl : yt], [xs[i], i === 1 ? yb - rl : yb]]);
    for (i = 1; i <= 4; i++) reg.push({ id: 'P' + i, x: xs[i], y: yt, w: pw[i - 1], h: H, parent: i === 1 ? null : 'P' + (i - 1), hinge: 'right' });
    reg.push({ id: 'G', x: 0, y: yt, w: g, h: H, parent: 'P1', hinge: 'left' });
    return { width: xs[5], height: total, cuts: cuts, creases: creases, regions: reg, xs: xs, top: yt, body: yb, Lp: L, Wp: W, warnings: warnings };
  }
  /* EAN-13: returns {digits, bars:[[x,w,h]]} in module units (1 module = 1 unit) */
  var LEFT = { A: ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],
    B: ['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'],
    R: ['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100'] };
  var PAR = ['AAAAAA','AABABB','AABBAB','AABBBA','ABAABB','ABBAAB','ABBBAA','ABABAB','ABABBA','ABBABA'];
  function ean13(code) {
    var d = String(code).replace(/\D/g, '');
    if (d.length === 12) { var sum = 0; for (var i = 0; i < 12; i++) sum += (+d[i]) * (i % 2 ? 3 : 1); d += String((10 - sum % 10) % 10); }
    if (d.length !== 13) return null;
    var chk = 0; for (i = 0; i < 12; i++) chk += (+d[i]) * (i % 2 ? 3 : 1);
    if ((10 - chk % 10) % 10 !== +d[12]) return null;
    var bits = '101', par = PAR[+d[0]];
    for (i = 1; i <= 6; i++) bits += LEFT[par[i - 1]][+d[i]];
    bits += '01010';
    for (i = 7; i <= 12; i++) bits += LEFT.R[+d[i]];
    bits += '101';
    var bars = [], j = 0;
    while (j < bits.length) { if (bits[j] === '1') { var k = j; while (k < bits.length && bits[k] === '1') k++; bars.push([j, k - j, (j < 3 || (j >= 45 && j < 50) || j >= 92) ? 1.15 : 1]); j = k; } else j++; }
    return { digits: d, bars: bars, modules: bits.length };
  }
  /* DXF reader: LINE, LWPOLYLINE (with bulges), POLYLINE/VERTEX, ARC, CIRCLE, SPLINE (fit/control points).
     Reads only the ENTITIES section, honors $INSUNITS. returns {cuts,creases,width,height,count,skipped,units} (mm, y down) */
  function arcPts(cx, cy, r, a1, sweep) {
    var n = Math.max(2, Math.ceil(Math.abs(sweep) / (Math.PI / 18))), out = [];
    for (var i = 0; i <= n; i++) { var a = a1 + sweep * i / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  function bulgeSeg(p1, p2, b) {
    if (!b) return [p2];
    var dx = p2[0] - p1[0], dy = p2[1] - p1[1], d = Math.sqrt(dx * dx + dy * dy);
    if (d === 0) return [p2];
    var off = (d / 2) * (1 - b * b) / (2 * b), mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
    var cx = mx + (-dy / d) * off, cy = my + (dx / d) * off, r = Math.sqrt((p1[0] - cx) * (p1[0] - cx) + (p1[1] - cy) * (p1[1] - cy));
    var pts = arcPts(cx, cy, r, Math.atan2(p1[1] - cy, p1[0] - cx), 4 * Math.atan(b));
    pts.shift(); pts[pts.length - 1] = p2; return pts;
  }
  function vertsToPts(v, closed) {
    var pts = [[v[0].x, v[0].y]], n = v.length;
    for (var i = 0; i < (closed ? n : n - 1); i++) {
      var a = v[i], bb = v[(i + 1) % n], seg = bulgeSeg([a.x, a.y], [bb.x, bb.y], a.b || 0);
      for (var k = 0; k < seg.length; k++) pts.push(seg[k]);
    }
    return pts;
  }
  function parseDXF(text) {
    var Ls = text.replace(/^\uFEFF/, '').split(/\r?\n/), pairs = [], i;
    for (i = 0; i + 1 < Ls.length; i += 2) pairs.push([Ls[i].trim(), Ls[i + 1].trim()]);
    var scale = 1, units = 0, start = -1, end = pairs.length;
    for (i = 0; i < pairs.length; i++) {
      if (pairs[i][0] === '9' && pairs[i][1] === '$INSUNITS' && pairs[i + 1] && pairs[i + 1][0] === '70') units = +pairs[i + 1][1];
      if (pairs[i][0] === '2' && pairs[i][1] === 'ENTITIES' && i > 0 && pairs[i - 1][1] === 'SECTION') start = i + 1;
      else if (start >= 0 && pairs[i][0] === '0' && pairs[i][1] === 'ENDSEC') { end = i; break; }
    }
    if (start < 0) start = 0;
    scale = { 1: 25.4, 2: 304.8, 4: 1, 5: 10, 6: 1000, 8: 0.0254 / 1000 * 1000 }[units] || 1;
    var ents = [], cur = null;
    for (i = start; i < end; i++) {
      if (pairs[i][0] === '0') { cur = { t: pairs[i][1], p: [] }; ents.push(cur); } else if (cur) cur.p.push(pairs[i]);
    }
    var segs = [], skipped = {}, poly = null;
    function isCrease(l) { return /crease|fold|score|perf|كسر|تكسير/i.test(l); }
    function layer(e) { for (var k = 0; k < e.p.length; k++) if (e.p[k][0] === '8') return e.p[k][1]; return ''; }
    function num(e, code) { for (var k = 0; k < e.p.length; k++) if (e.p[k][0] === code) return +e.p[k][1]; return null; }
    function verts(e) { var v = []; e.p.forEach(function (pr) { if (pr[0] === '10') v.push({ x: +pr[1], y: 0, b: 0 }); else if (pr[0] === '20' && v.length) v[v.length - 1].y = +pr[1]; else if (pr[0] === '42' && v.length) v[v.length - 1].b = +pr[1]; }); return v; }
    ents.forEach(function (e) {
      var l = layer(e), fl = num(e, '70') || 0, v, pts;
      if (e.t === 'LINE') { segs.push({ l: l, pts: [[num(e, '10'), num(e, '20')], [num(e, '11'), num(e, '21')]] }); }
      else if (e.t === 'LWPOLYLINE') { v = verts(e); if (v.length > 1) segs.push({ l: l, pts: vertsToPts(v, (fl & 1) === 1) }); }
      else if (e.t === 'POLYLINE') { poly = { l: l, closed: (fl & 1) === 1, v: [] }; }
      else if (e.t === 'VERTEX' && poly) { poly.v.push({ x: num(e, '10'), y: num(e, '20'), b: num(e, '42') || 0 }); }
      else if (e.t === 'SEQEND' && poly) { if (poly.v.length > 1) segs.push({ l: poly.l, pts: vertsToPts(poly.v, poly.closed) }); poly = null; }
      else if (e.t === 'ARC') {
        var a1 = num(e, '50') * Math.PI / 180, a2 = num(e, '51') * Math.PI / 180; if (a2 <= a1) a2 += 2 * Math.PI;
        segs.push({ l: l, pts: arcPts(num(e, '10'), num(e, '20'), num(e, '40'), a1, a2 - a1) });
      }
      else if (e.t === 'CIRCLE') segs.push({ l: l, pts: arcPts(num(e, '10'), num(e, '20'), num(e, '40'), 0, 2 * Math.PI) });
      else if (e.t === 'SPLINE') {
        var fit = [], ctl = [];
        e.p.forEach(function (pr) { if (pr[0] === '11') fit.push([+pr[1], 0]); else if (pr[0] === '21' && fit.length) fit[fit.length - 1][1] = +pr[1]; else if (pr[0] === '10') ctl.push([+pr[1], 0]); else if (pr[0] === '20' && ctl.length) ctl[ctl.length - 1][1] = +pr[1]; });
        pts = fit.length > 1 ? fit : ctl; if (pts.length > 1) segs.push({ l: l, pts: pts });
        skipped.SPLINE_APPROX = (skipped.SPLINE_APPROX || 0) + 1;
      }
      else if (e.t !== 'VERTEX') skipped[e.t] = (skipped[e.t] || 0) + 1;
    });
    segs = segs.filter(function (s) { return s.pts.every(function (p) { return isFinite(p[0]) && isFinite(p[1]); }); });
    if (!segs.length) return null;
    var minx = 1e18, miny = 1e18, maxx = -1e18, maxy = -1e18;
    segs.forEach(function (s) { s.pts.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); }); });
    var out = { cuts: [], creases: [], width: (maxx - minx) * scale, height: (maxy - miny) * scale, count: segs.length, skipped: skipped, units: units };
    segs.forEach(function (s) { var pts = s.pts.map(function (p) { return [(p[0] - minx) * scale, (maxy - p[1]) * scale]; }); (isCrease(s.l) ? out.creases : out.cuts).push(pts); });
    return out;
  }
  var api = { build: build, STYLES: STYLES, ean13: ean13, parseDXF: parseDXF };
  root.FVGeo = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(this);
