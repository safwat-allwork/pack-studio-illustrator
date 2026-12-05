//@target illustrator
/* FV Pack Studio - host script (ExtendScript, ES3). Original code. */
var MM = 2.834645669;
function J(o) {
  var t = typeof o;
  if (o === null || o === undefined) return "null";
  if (t === "number") return isFinite(o) ? String(o) : "null";
  if (t === "boolean") return String(o);
  if (t === "string") return '"' + o.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\t/g, "\\t").replace(/[\u0000-\u001f\u2028\u2029]/g, "") + '"';
  if (o instanceof Array) { var a = []; for (var i = 0; i < o.length; i++) a.push(J(o[i])); return "[" + a.join(",") + "]"; }
  var b = []; for (var k in o) b.push(J(k) + ":" + J(o[k])); return "{" + b.join(",") + "}";
}
function P(s) { return eval("(" + s + ")"); }
function run(s, fn) {
  try { return J(fn(P(s))); }
  catch (e) { return J({ ok: false, error: String(e.message || e), line: e.line }); }
}
function D() { if (app.documents.length === 0) throw new Error("NODOC"); return app.activeDocument; }
function cmyk(c, m, y, k) { var x = new CMYKColor(); x.cyan = c; x.magenta = m; x.yellow = y; x.black = k; return x; }
function spotColor(name, c, m, y, k) {
  var d = D(), s;
  try { s = d.spots.getByName(name); }
  catch (e) { s = d.spots.add(); s.name = name; s.colorType = ColorModel.SPOT; s.color = cmyk(c, m, y, k); }
  var sc = new SpotColor(); sc.spot = s; sc.tint = 100; return sc;
}
function regColor() { try { return D().swatches.getByName("[Registration]").color; } catch (e) { return cmyk(100, 100, 100, 100); } }
function getLayer(name) {
  var d = D(), l;
  try { l = d.layers.getByName(name); } catch (e) { l = d.layers.add(); l.name = name; }
  try { l.locked = false; l.visible = true; } catch (e2) {}
  return l;
}
function stroke(item, color, w, dash) {
  item.filled = false; item.stroked = true; item.strokeColor = color; item.strokeWidth = w;
  if (dash) item.strokeDashes = dash;
}
function poly(lay, pts, closed, color, w, dash) {
  var p = lay.pathItems.add(); p.setEntirePath(pts); p.closed = closed; stroke(p, color, w, dash); return p;
}
function selItems() {
  var s = D().selection, r = [];
  if (!s || s.typename) return r; // none, or a text range being edited
  for (var i = 0; i < s.length; i++) r.push(s[i]);
  return r;
}
function unionBounds(items) { // [l,t,r,b], y up
  var b = null;
  for (var i = 0; i < items.length; i++) {
    var g = items[i].geometricBounds;
    if (!b) b = [g[0], g[1], g[2], g[3]];
    else { b[0] = Math.min(b[0], g[0]); b[1] = Math.max(b[1], g[1]); b[2] = Math.max(b[2], g[2]); b[3] = Math.min(b[3], g[3]); }
  }
  return b;
}

/* ---- document info ---- */
function FVP_info(s) { return run(s, function () {
  if (app.documents.length === 0) return { ok: true, hasDoc: false };
  var d = app.activeDocument, ab = d.artboards[d.artboards.getActiveArtboardIndex()].artboardRect, sel = d.selection || [], out = {
    ok: true, hasDoc: true, name: d.name, cmyk: d.documentColorSpace === DocumentColorSpace.CMYK,
    abW: (ab[2] - ab[0]) / MM, abH: (ab[1] - ab[3]) / MM, sel: (sel.typename ? 0 : sel.length) };
  if (out.sel) { var b = unionBounds(selItems()); out.selW = (b[2] - b[0]) / MM; out.selH = (b[1] - b[3]) / MM; }
  return out;
}); }

/* ---- draw a dieline from point arrays (mm, layout y down) ---- */
function FVP_drawDieline(s) { return run(s, function (p) {
  var d, W = p.width, H = p.height, mg = p.margin, aw = (W + 2 * mg) * MM, ah = (H + 2 * mg) * MM, created = false;
  if (p.newDoc || app.documents.length === 0) { d = app.documents.add(DocumentColorSpace.CMYK, aw, ah); created = true; }
  else d = app.activeDocument;
  try {
  var ai = d.artboards.getActiveArtboardIndex(), ab = d.artboards[ai];
  if (p.newDoc || p.resize) ab.artboardRect = [ab.artboardRect[0], ab.artboardRect[1], ab.artboardRect[0] + aw, ab.artboardRect[1] - ah];
  var r = ab.artboardRect, left = r[0] + mg * MM, top = r[1] - mg * MM;
  if (d.layers.length === 1 && d.layers[0].pageItems.length === 0 && created) d.layers[0].name = "Artwork";
  else getLayer("Artwork");
  var cutLay = getLayer("Dieline - Cut"), creLay = getLayer("Dieline - Crease");
  var cutC = spotColor("Cut", 0, 100, 100, 0), creC = spotColor("Crease", 100, 0, 0, 0);
  function map(pt) { return [left + pt[0] * MM, top - pt[1] * MM]; }
  var i, j, pts, it;
  for (i = 0; i < p.cuts.length; i++) {
    var src = p.cuts[i], cl = false, nn = src.length;
    if (nn > 2 && src[0][0] === src[nn - 1][0] && src[0][1] === src[nn - 1][1]) { cl = true; nn--; }
    pts = []; for (j = 0; j < nn; j++) pts.push(map(src[j]));
    it = poly(cutLay, pts, cl, cutC, 0.5); it.strokeOverprint = true; it.name = "Cut " + (i + 1);
  }
  for (i = 0; i < p.creases.length; i++) {
    pts = []; for (j = 0; j < p.creases[i].length; j++) pts.push(map(p.creases[i][j]));
    it = poly(creLay, pts, false, creC, 0.5, [4, 3]); it.strokeOverprint = true; it.name = "Crease " + (i + 1);
  }
  if (p.dims && p.dims.length) {
    var dimLay = getLayer("Dimensions"), gray = new CMYKColor(); gray.cyan = 0; gray.magenta = 0; gray.yellow = 0; gray.black = 70;
    for (i = 0; i < p.dims.length; i++) {
      var dm = p.dims[i], a1 = map(dm.a), b1 = map(dm.b), tk = 1.5 * MM;
      poly(dimLay, [a1, b1], false, gray, 0.25);
      if (dm.side === "v") { poly(dimLay, [[a1[0] - tk, a1[1]], [a1[0] + tk, a1[1]]], false, gray, 0.25); poly(dimLay, [[b1[0] - tk, b1[1]], [b1[0] + tk, b1[1]]], false, gray, 0.25); }
      else { poly(dimLay, [[a1[0], a1[1] - tk], [a1[0], a1[1] + tk]], false, gray, 0.25); poly(dimLay, [[b1[0], b1[1] - tk], [b1[0], b1[1] + tk]], false, gray, 0.25); }
      var tf = dimLay.textFrames.add(); tf.contents = dm.text; tf.textRange.characterAttributes.size = 6;
      try { tf.textRange.characterAttributes.fillColor = gray; } catch (e5) {}
      var mx = (a1[0] + b1[0]) / 2, my = (a1[1] + b1[1]) / 2;
      tf.position = dm.side === "v" ? [mx + 2 * MM, my + 2] : [mx - dm.text.length * 1.6, my + 8];
    }
    try { dimLay.printable = false; } catch (e6) {}
  }
  if (p.label) {
    var lab = getLayer("Info"), t = lab.textFrames.add();
    t.contents = p.label; t.position = [left, top + 6 * MM]; t.textRange.characterAttributes.size = 8;
    try { lab.printable = false; } catch (e3) {}
  }
  return { ok: true, cuts: p.cuts.length, creases: p.creases.length };
  } catch (err) {
    if (created) { try { d.close(SaveOptions.DONOTSAVECHANGES); } catch (e4) {} }
    throw err;
  }
}); }

/* ---- print marks for a rectangle (doc units, y up) ---- */
function drawMarks(lay, l, t, r, b, o) {
  var rc = regColor(), w = 0.25, off = o.off * MM, len = o.len * MM, n = 0;
  var corners = [[l, t, -1, 1], [r, t, 1, 1], [l, b, -1, -1], [r, b, 1, -1]];
  for (var i = 0; i < 4; i++) {
    var c = corners[i], x = c[0], y = c[1], sx = c[2], sy = c[3];
    poly(lay, [[x + sx * off, y], [x + sx * (off + len), y]], false, rc, w);
    poly(lay, [[x, y + sy * off], [x, y + sy * (off + len)]], false, rc, w); n += 2;
  }
  return n;
}
function target(lay, cx, cy, rad, rc) {
  var c = lay.pathItems.ellipse(cy + rad, cx - rad, rad * 2, rad * 2); stroke(c, rc, 0.25);
  poly(lay, [[cx - rad * 1.6, cy], [cx + rad * 1.6, cy]], false, rc, 0.25);
  poly(lay, [[cx, cy - rad * 1.6], [cx, cy + rad * 1.6]], false, rc, 0.25);
}
function patch(lay, x, y, sz, col) {
  var r = lay.pathItems.rectangle(y, x, sz, sz); r.filled = true; r.stroked = false; r.fillColor = col; return r;
}
function FVP_marks(s) { return run(s, function (p) {
  var d = D(), ai = d.artboards.getActiveArtboardIndex(), ab = d.artboards[ai], r = ab.artboardRect, trim;
  if (p.source === "selection") {
    var it = selItems(); if (!it.length) throw new Error("NOSEL");
    var u = unionBounds(it); trim = [u[0], u[1], u[2], u[3]];
  } else trim = [r[0], r[1], r[2], r[3]];
  var off = p.off * MM, len = p.len * MM, pad = 14 * MM;
  if (p.fit) {
    var ext = off + len + (p.bar ? pad + 6 * MM : pad);
    ab.artboardRect = [trim[0] - ext, trim[1] + ext, trim[2] + ext, trim[3] - ext];
  }
  var lay = getLayer("Marks"), rc = regColor(), l = trim[0], t = trim[1], rr = trim[2], b = trim[3];
  var n = drawMarks(lay, l, t, rr, b, p);
  if (p.reg) {
    var mx = (l + rr) / 2, my = (t + b) / 2, dd = off + len / 2 + 1 * MM;
    target(lay, mx, t + dd, 2 * MM, rc); target(lay, mx, b - dd, 2 * MM, rc);
    target(lay, l - dd, my, 2 * MM, rc); target(lay, rr + dd, my, 2 * MM, rc);
  }
  if (p.bar) {
    var cols = [cmyk(100,0,0,0), cmyk(0,100,0,0), cmyk(0,0,100,0), cmyk(0,0,0,100), cmyk(100,100,0,0), cmyk(0,100,100,0), cmyk(100,0,100,0), cmyk(100,100,100,0), cmyk(50,0,0,0), cmyk(0,50,0,0), cmyk(0,0,50,0), cmyk(0,0,0,50)];
    var sz = 4 * MM, y0 = b - off - 2 * MM, x0 = l + 6 * MM;
    for (var i = 0; i < cols.length; i++) patch(lay, x0 + i * sz, y0, sz, cols[i]);
  }
  if (p.info) {
    var tf = lay.textFrames.add(); tf.contents = d.name + "  |  " + new Date().toDateString();
    tf.position = [l + 60 * MM, b - off - 2 * MM - 1 * MM]; tf.textRange.characterAttributes.size = 6;
    tf.textRange.characterAttributes.fillColor = rc;
  }
  return { ok: true, marks: n };
}); }

/* ---- bleed: guide box + scale artwork to cover ---- */
function FVP_bleed(s) { return run(s, function (p) {
  var d = D(), ab = d.artboards[d.artboards.getActiveArtboardIndex()].artboardRect, bl = p.bleed * MM;
  var l = ab[0] - bl, t = ab[1] + bl, r = ab[2] + bl, b = ab[3] - bl, done = "";
  if (p.guide) {
    var lay = getLayer("Bleed"), rect = lay.pathItems.rectangle(t, l, r - l, t - b);
    stroke(rect, cmyk(0, 100, 0, 0), 0.5); rect.name = "Bleed box";
    try { rect.guides = true; } catch (e) {}
    try { lay.printable = false; } catch (e2) {}
    done += "guide ";
  }
  if (p.cover) {
    var it = selItems(); if (!it.length) throw new Error("NOSEL");
    var u = unionBounds(it), uw = u[2] - u[0], uh = u[1] - u[3];
    if (!(uw > 0) || !(uh > 0)) throw new Error("NOSIZE");
    var sc = Math.max((r - l) / uw, (t - b) / uh) * 100, f = sc / 100, ucx = (u[0] + u[2]) / 2, ucy = (u[1] + u[3]) / 2, k;
    for (k = 0; k < it.length; k++) {
      var g0 = it[k].geometricBounds, icx = (g0[0] + g0[2]) / 2, icy = (g0[1] + g0[3]) / 2;
      if (sc > 100.0001) { it[k].resize(sc, sc, true, true, true, true, sc, Transformation.CENTER); it[k].translate((icx - ucx) * (f - 1), (icy - ucy) * (f - 1)); }
    }
    var u2 = unionBounds(it), dx = ((l + r) / 2) - ((u2[0] + u2[2]) / 2), dy = ((t + b) / 2) - ((u2[1] + u2[3]) / 2);
    for (k = 0; k < it.length; k++) it[k].translate(dx, dy);
    done += "cover";
  }
  return { ok: true, done: done };
}); }

/* ---- step & repeat imposition ---- */
function FVP_impose(s) { return run(s, function (p) {
  var d = D(), it = selItems(); if (!it.length) throw new Error("NOSEL");
  var u = unionBounds(it), iw = u[2] - u[0], ih = u[1] - u[3];
  var SW = p.sheetW * MM, SH = p.sheetH * MM, mg = p.margin * MM, gt = p.gutter * MM;
  function fit(w, h) { return { c: Math.max(0, Math.floor((SW - 2 * mg + gt) / (w + gt))), r: Math.max(0, Math.floor((SH - 2 * mg + gt) / (h + gt))) }; }
  var f1 = fit(iw, ih), f2 = fit(ih, iw), rot = false, f = f1;
  if (p.rotate && f2.c * f2.r > f1.c * f1.r) { rot = true; f = f2; }
  if (f.c * f.r < 1) throw new Error("TOOBIG");
  var cw = rot ? ih : iw, ch = rot ? iw : ih;
  var last = d.artboards[d.artboards.length - 1].artboardRect;
  var nl = last[2] + 50 * MM, nt = last[1];
  d.artboards.add([nl, nt, nl + SW, nt - SH]);
  var gw = f.c * cw + (f.c - 1) * gt, gh = f.r * ch + (f.r - 1) * gt;
  var x0 = nl + (SW - gw) / 2, y0 = nt - (SH - gh) / 2;
  var lay = getLayer("Imposition");
  var master = lay.groupItems.add();
  for (var i = 0; i < it.length; i++) it[i].duplicate(master, ElementPlacement.PLACEATEND);
  if (rot) master.rotate(90, true, true, true, true, Transformation.CENTER);
  var mb = master.geometricBounds, cnt = 0, mk = getLayer("Marks"), mo = { off: 0, len: Math.min(4 * MM, gt / 2) / MM };
  for (var r = 0; r < f.r; r++) for (var c = 0; c < f.c; c++) {
    var x = x0 + c * (cw + gt), y = y0 - r * (ch + gt), g = (cnt === 0) ? master : master.duplicate();
    var gb = g.geometricBounds; g.translate(x - gb[0], y - gb[1]); cnt++;
    if (p.marks && gt >= 2 * MM) drawMarks(mk, x, y, x + cw, y - ch, mo);
  }
  return { ok: true, cols: f.c, rows: f.r, total: cnt, rotated: rot, waste: Math.round((1 - cnt * cw * ch / (SW * SH)) * 100) };
}); }

/* ---- align / distribute ---- */
function FVP_align(s) { return run(s, function (p) {
  var d = D(), it = selItems(); if (!it.length) throw new Error("NOSEL");
  var ref, ab = d.artboards[d.artboards.getActiveArtboardIndex()].artboardRect;
  if (p.to === "artboard") ref = [ab[0], ab[1], ab[2], ab[3]]; else ref = unionBounds(it);
  var i, g, dx, dy;
  if (p.op === "dist-h" || p.op === "dist-v") {
    if (it.length < 3) throw new Error("NEED3");
    var h = p.op === "dist-h", arr = it.slice(0);
    arr.sort(function (a, b) { var A = a.geometricBounds, B = b.geometricBounds; return h ? A[0] - B[0] : B[1] - A[1]; });
    var u = unionBounds(arr), tot = 0;
    for (i = 0; i < arr.length; i++) { g = arr[i].geometricBounds; tot += h ? g[2] - g[0] : g[1] - g[3]; }
    var gap = p.gap !== null && p.gap !== undefined && p.gap !== "" ? p.gap * MM : ((h ? u[2] - u[0] : u[1] - u[3]) - tot) / (arr.length - 1);
    var pos = h ? u[0] : u[1];
    for (i = 0; i < arr.length; i++) {
      g = arr[i].geometricBounds;
      if (h) { arr[i].translate(pos - g[0], 0); pos += g[2] - g[0] + gap; }
      else { arr[i].translate(0, pos - g[1]); pos -= g[1] - g[3] + gap; }
    }
    return { ok: true };
  }
  for (i = 0; i < it.length; i++) {
    g = it[i].geometricBounds; dx = 0; dy = 0;
    if (p.op === "left") dx = ref[0] - g[0];
    if (p.op === "right") dx = ref[2] - g[2];
    if (p.op === "hcenter") dx = (ref[0] + ref[2]) / 2 - (g[0] + g[2]) / 2;
    if (p.op === "top") dy = ref[1] - g[1];
    if (p.op === "bottom") dy = ref[3] - g[3];
    if (p.op === "vcenter") dy = (ref[1] + ref[3]) / 2 - (g[1] + g[3]) / 2;
    it[i].translate(dx, dy);
  }
  return { ok: true };
}); }

/* ---- duplicate in a grid ---- */
function FVP_grid(s) { return run(s, function (p) {
  var it = selItems(); if (!it.length) throw new Error("NOSEL");
  var u = unionBounds(it), w = u[2] - u[0], h = u[1] - u[3], n = 0;
  if (p.nx * p.ny > 2000) throw new Error("TOOMANY");
  for (var r = 0; r < p.ny; r++) for (var c = 0; c < p.nx; c++) {
    if (r === 0 && c === 0) continue;
    for (var i = 0; i < it.length; i++) it[i].duplicate().translate(c * (w + p.gapX * MM), -r * (h + p.gapY * MM));
    n++;
  }
  return { ok: true, copies: n };
}); }

/* ---- preflight ---- */
function FVP_preflight(s) { return run(s, function () {
  var d = D(), out = [], i, n;
  function add(level, key, extra) { out.push({ level: level, key: key, n: extra }); }
  if (d.documentColorSpace !== DocumentColorSpace.CMYK) add("err", "rgbdoc");
  var rgb = 0, thin = 0, whiteOver = 0, items = d.pathItems;
  n = Math.min(items.length, 30000);
  for (i = 0; i < n; i++) {
    var p = items[i], c;
    try {
      if (p.filled) { c = p.fillColor; if (c.typename === "RGBColor") rgb++; if (p.fillOverprint && c.typename === "CMYKColor" && c.cyan + c.magenta + c.yellow + c.black === 0) whiteOver++; }
      if (p.stroked) { if (p.strokeColor.typename === "RGBColor") rgb++; if (p.strokeWidth < 0.25) thin++; }
    } catch (e) {}
  }
  var ras = d.rasterItems.length;
  for (i = 0; i < ras; i++) { try { if (d.rasterItems[i].imageColorSpace === ImageColorSpace.RGB) rgb++; } catch (e3) {} }
  if (items.length > n) add("warn", "capped", items.length - n);
  if (rgb) add("err", "rgbobj", rgb);
  if (thin) add("warn", "thin", thin);
  if (whiteOver) add("err", "whiteover", whiteOver);
  var miss = 0, linked = 0;
  for (i = 0; i < d.placedItems.length; i++) { linked++; try { var f = d.placedItems[i].file; if (!f || !f.exists) miss++; } catch (e2) { miss++; } }
  if (miss) add("err", "missing", miss);
  if (linked) add("info", "linked", linked);
  var fonts = {}, fc = 0, tfs = d.textFrames;
  for (i = 0; i < tfs.length; i++) { try { var nm = tfs[i].textRange.characterAttributes.textFont.name; if (!fonts[nm]) { fonts[nm] = 1; fc++; } } catch (e4) {} }
  if (tfs.length) add("warn", "live", tfs.length);
  var tinyText = 0;
  for (i = 0; i < tfs.length; i++) { try { if (tfs[i].textRange.characterAttributes.size < 5) tinyText++; } catch (e5) {} }
  if (tinyText) add("warn", "tinytext", tinyText);
  if (d.artboards.length > 1) add("info", "multi", d.artboards.length);
  try { d.spots.getByName("Cut"); } catch (e6) { add("info", "nocut"); }
  var bad = false; for (var q = 0; q < out.length; q++) if (out[q].level === "err" || out[q].level === "warn") bad = true;
  if (!bad) add("ok", "clean");
  return { ok: true, issues: out, fonts: fc, paths: items.length };
}); }

/* ---- export preview PNG for the 3D tab ---- */
function FVP_exportPreview(s) { return run(s, function (p) {
  var d = D(), f = new File(Folder.temp.fsName + "/fvp_preview.png"), o = new ExportOptionsPNG24();
  var ab = d.artboards[d.artboards.getActiveArtboardIndex()].artboardRect;
  var hide = { "Dieline - Cut": 1, "Dieline - Crease": 1, "Marks": 1, "Info": 1, "Bleed": 1 }, saved = [], i;
  o.artBoardClipping = true; o.transparency = false; o.antiAliasing = true;
  var sc = p.scale || 100; o.horizontalScale = sc; o.verticalScale = sc;
  for (i = 0; i < d.layers.length; i++) { var ly = d.layers[i]; if (hide[ly.name]) { saved.push([ly, ly.visible]); try { ly.visible = false; } catch (e) {} } }
  try { d.exportFile(f, ExportType.PNG24, o); }
  finally { for (i = 0; i < saved.length; i++) { try { saved[i][0].visible = saved[i][1]; } catch (e2) {} } }
  return { ok: true, path: f.fsName.replace(/\\/g, "/"), abW: (ab[2] - ab[0]) / MM, abH: (ab[1] - ab[3]) / MM };
}); }

/* ================= v1.1 additions ================= */

/* tag selected lines as Cut or Crease (spot color, overprint, layer) */
function FVP_tagLines(s) { return run(s, function (p) {
  var it = selItems(); if (!it.length) throw new Error("NOSEL");
  var isCut = p.kind === "cut";
  var col = isCut ? spotColor("Cut", 0, 100, 100, 0) : spotColor("Crease", 100, 0, 0, 0);
  var lay = getLayer(isCut ? "Dieline - Cut" : "Dieline - Crease"), n = 0;
  function tag(o) {
    var k;
    if (o.typename === "GroupItem") { for (k = 0; k < o.pageItems.length; k++) tag(o.pageItems[k]); return; }
    if (o.typename === "CompoundPathItem") { for (k = 0; k < o.pathItems.length; k++) tag(o.pathItems[k]); return; }
    if (o.typename === "PathItem") {
      o.filled = false; o.stroked = true; o.strokeColor = col; o.strokeWidth = 0.5; o.strokeOverprint = true;
      o.strokeDashes = isCut ? [] : [4, 3]; n++;
    }
  }
  for (var i = 0; i < it.length; i++) { tag(it[i]); try { it[i].move(lay, ElementPlacement.PLACEATEND); } catch (e) {} }
  return { ok: true, tagged: n };
}); }

/* CSV variants: replace {{field}} in text frames of the selection, one copy per row */
function FVP_variants(s) { return run(s, function (p) {
  var d = D(), it = selItems(); if (!it.length) throw new Error("NOSEL");
  var u = unionBounds(it), w = u[2] - u[0], gap = p.gap * MM, rows = p.rows, made = 0;
  if (rows.length > 500) throw new Error("TOOMANY");
  function fill(item, row) {
    var tfs = [];
    if (item.typename === "TextFrame") tfs.push(item);
    else if (item.textFrames) for (var k = 0; k < item.textFrames.length; k++) tfs.push(item.textFrames[k]);
    for (var k2 = 0; k2 < tfs.length; k2++) {
      var c = tfs[k2].contents, ch = false;
      for (var key in row) { var tag = "{{" + key + "}}"; if (c.indexOf(tag) >= 0) { c = c.split(tag).join(row[key]); ch = true; } }
      if (ch) tfs[k2].contents = c;
    }
  }
  var master = d.groupItems.add();
  for (var i = 0; i < it.length; i++) it[i].duplicate(master, ElementPlacement.PLACEATEND);
  var mb = master.geometricBounds, dy = (mb[1] - mb[3]) + gap, lay = getLayer("Variants");
  master.move(lay, ElementPlacement.PLACEATEND);
  for (var r = 0; r < rows.length; r++) {
    var g = master.duplicate(); g.translate((u[2] + gap) - mb[0], -r * dy - 0);
    g.translate(0, (u[1] - mb[1]));
    fill(g, rows[r]); made++;
  }
  master.remove();
  return { ok: true, made: made };
}); }

/* draw barcode bars (units: modules) */
function FVP_barcode(s) { return run(s, function (p) {
  var d = D(), lay = getLayer("Barcode"), mod = p.module * MM, hgt = p.height * MM, black = cmyk(0, 0, 0, 100), white = cmyk(0, 0, 0, 0);
  var ab = d.artboards[d.artboards.getActiveArtboardIndex()].artboardRect, sel = selItems();
  var x0 = ab[0] + 10 * MM, y0 = ab[3] + 10 * MM + hgt, QL = 11, QR = 7, total = QL + 95 + QR;
  if (sel.length) { var u = unionBounds(sel); x0 = u[0]; y0 = u[3] - 3 * MM; }
  var grp = lay.groupItems.add(); grp.name = "EAN-13 " + p.digits;
  var bg = grp.pathItems.rectangle(y0 + 1 * MM, x0, total * mod, hgt + 4 * MM + 2 * MM); bg.filled = true; bg.stroked = false; bg.fillColor = white;
  var i, b, r, guard;
  for (i = 0; i < p.bars.length; i++) {
    b = p.bars[i]; guard = b[2] > 1;
    r = grp.pathItems.rectangle(y0, x0 + (b[0] + QL) * mod, b[1] * mod, hgt - (guard ? 0 : 3 * mod));
    r.filled = true; r.stroked = false; r.fillColor = black;
  }
  var fs = Math.max(5, 7.5 * mod / MM * MM * 1.1), dg = String(p.digits), ty = y0 - hgt + 3 * mod - 0.2 * MM;
  function txt(str, x) {
    var t = grp.textFrames.add(); t.contents = str; t.position = [x, y0 - hgt + 3 * mod + fs * 0.9];
    t.textRange.characterAttributes.size = fs; t.textRange.characterAttributes.fillColor = black;
    try { t.textRange.characterAttributes.tracking = 120; } catch (e) {}
  }
  txt(dg.charAt(0), x0 + 1 * mod);
  txt(dg.substr(1, 6), x0 + (QL + 4) * mod);
  txt(dg.substr(7, 6), x0 + (QL + 50) * mod);
  return { ok: true, bars: p.bars.length };
}); }

/* simple spread trap on selection: overprinting stroke in the fill color */
function FVP_trap(s) { return run(s, function (p) {
  var it = selItems(); if (!it.length) throw new Error("NOSEL");
  var n = 0, w = p.width * MM * 2;
  function one(o) {
    if (o.typename === "GroupItem") { for (var i = 0; i < o.pageItems.length; i++) one(o.pageItems[i]); return; }
    if (o.typename === "PathItem" && o.filled && !o.stroked && o.fillColor.typename === "CMYKColor") {
      o.stroked = true; o.strokeColor = o.fillColor; o.strokeWidth = w; o.strokeOverprint = true; n++;
    }
  }
  for (var i = 0; i < it.length; i++) one(it[i]);
  return { ok: true, trapped: n };
}); }

/* black overprint for pure K100 fills and strokes (document-wide) */
function FVP_blackOver(s) { return run(s, function () {
  var d = D(), n = 0, items = d.pathItems, m = Math.min(items.length, 30000);
  for (var i = 0; i < m; i++) {
    var p = items[i];
    try {
      if (p.filled && p.fillColor.typename === "CMYKColor" && p.fillColor.black >= 99 && p.fillColor.cyan + p.fillColor.magenta + p.fillColor.yellow < 3) { p.fillOverprint = true; n++; }
      if (p.stroked && p.strokeColor.typename === "CMYKColor" && p.strokeColor.black >= 99 && p.strokeColor.cyan + p.strokeColor.magenta + p.strokeColor.yellow < 3) { p.strokeOverprint = true; n++; }
    } catch (e) {}
  }
  var tf = d.textFrames;
  for (var t = 0; t < tf.length; t++) {
    try { var ca = tf[t].textRange.characterAttributes;
      if (ca.fillColor.typename === "CMYKColor" && ca.fillColor.black >= 99 && ca.fillColor.cyan + ca.fillColor.magenta + ca.fillColor.yellow < 3) { ca.overprintFill = true; n++; } } catch (e2) {}
  }
  return { ok: true, changed: n, capped: items.length > m };
}); }

/* list spot inks, optionally convert one to process */
function FVP_inks(s) { return run(s, function () {
  var d = D(), out = [];
  for (var i = 0; i < d.spots.length; i++) {
    var sp = d.spots[i], v = [], model = "";
    try { var c = sp.getInternalColor(); for (var k = 0; k < c.length; k++) v.push(Math.round(c[k])); } catch (e) {}
    try { model = sp.color.typename; } catch (e2) {}
    out.push({ name: sp.name, type: String(sp.colorType).indexOf("SPOT") >= 0 ? "spot" : "process", model: model, values: v, cmyk: v.length === 4 ? v : null });
  }
  return { ok: true, inks: out };
}); }
function FVP_convertSpot(s) { return run(s, function (p) {
  var d = D();
  if (p.name === "Cut" || p.name === "Crease" || p.name.indexOf("Registration") >= 0) throw new Error("PROTECTED");
  var sp = d.spots.getByName(p.name);
  sp.colorType = ColorModel.PROCESS;
  return { ok: true };
}); }

/* ================= v1.4: place a user's own knife file (PDF / AI / SVG / DXF opened by Illustrator) ================= */
function fvpPathLen(pi) {
  var pts = pi.pathPoints, n = pts.length, L = 0, i, a, b;
  for (i = 0; i < n - 1; i++) { a = pts[i].anchor; b = pts[i + 1].anchor; L += Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)); }
  if (pi.closed && n > 1) { a = pts[n - 1].anchor; b = pts[0].anchor; L += Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)); }
  return L / MM;
}
function fvpCollect(it, out) {
  var t = it.typename, i;
  if (t === "PathItem") out.push(it);
  else if (t === "CompoundPathItem") { for (i = 0; i < it.pathItems.length; i++) out.push(it.pathItems[i]); }
  else if (t === "GroupItem") { for (i = 0; i < it.pageItems.length; i++) fvpCollect(it.pageItems[i], out); }
}
function fvpIsCrease(pi) {
  var c, n;
  try { if (pi.strokeDashes && pi.strokeDashes.length > 0) return true; } catch (e) {}
  try {
    c = pi.strokeColor;
    if (c.typename === "SpotColor") { n = c.spot.name; if (/crease|fold|score|perf/i.test(n)) return true; if (/cut|die|knife/i.test(n)) return false; c = c.spot.color; }
    if (c.typename === "CMYKColor") return c.cyan > 60 && c.magenta < 40;
    if (c.typename === "RGBColor") return (c.blue > 150 && c.red < 120) || (c.green > 150 && c.red < 120);
  } catch (e2) {}
  return false;
}
function FVP_placeFile(s) { return run(s, function (p) {
  var f = new File(p.path), d, created = false, lay, items = [], paths = [], i, mg = p.margin || 0;
  if (!f.exists) throw new Error("NOFILE");
  var oldUI = app.userInteractionLevel; try { app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS; } catch (eu) {}
  try {
    if (p.newDoc || app.documents.length === 0) { d = app.open(f); created = true; for (i = 0; i < d.pageItems.length; i++) { if (d.pageItems[i].parent.typename === "Layer") items.push(d.pageItems[i]); } }
    else {
      d = app.activeDocument; lay = getLayer("Dieline - Cut"); d.activeLayer = lay; d.selection = null;
      var pl = lay.placedItems.add(); pl.file = f; pl.name = "FVP_TMP"; pl.selected = true;
      try { pl.embed(); } catch (ee) { throw new Error("EMBEDFAIL"); }
      var sel = d.selection; if (sel && !sel.typename) { for (i = 0; i < sel.length; i++) items.push(sel[i]); }
      if (!items.length) throw new Error("EMBEDFAIL");
    }
    var cutLay = getLayer("Dieline - Cut"), creLay = getLayer("Dieline - Crease"), cutC = spotColor("Cut", 0, 100, 100, 0), creC = spotColor("Crease", 100, 0, 0, 0);
    for (i = 0; i < items.length; i++) fvpCollect(items[i], paths);
    var cuts = 0, cres = 0, cl = 0, rl = 0, minx = 1e9, maxy = -1e9, maxx = -1e9, miny = 1e9, j, pi, gb, cr, len;
    for (j = 0; j < paths.length; j++) {
      pi = paths[j];
      try { gb = pi.geometricBounds; if (gb[0] < minx) minx = gb[0]; if (gb[2] > maxx) maxx = gb[2]; if (gb[1] > maxy) maxy = gb[1]; if (gb[3] < miny) miny = gb[3]; } catch (eb) {}
    }
    var ab = d.artboards[d.artboards.getActiveArtboardIndex()].artboardRect;
    if (!created && paths.length) {
      /* move the embedded group so the knife sits inside the artboard margin */
      var dx = ab[0] + mg * MM - minx, dy = (ab[1] - mg * MM) - maxy;
      for (i = 0; i < items.length; i++) { try { items[i].translate(dx, dy); } catch (et) {} }
      minx += dx; maxx += dx; maxy += dy; miny += dy;
    }
    for (j = 0; j < paths.length; j++) {
      pi = paths[j];
      try {
        cr = fvpIsCrease(pi); len = fvpPathLen(pi);
        pi.filled = false; pi.stroked = true;
        stroke(pi, cr ? creC : cutC, 0.5, cr ? [4, 3] : null); if (!cr) { try { pi.strokeDashes = []; } catch (ex) {} } pi.strokeOverprint = true;
        pi.move(cr ? creLay : cutLay, ElementPlacement.PLACEATEND);
        if (cr) { cres++; rl += len; } else { cuts++; cl += len; }
      } catch (ep) {}
    }
    if (p.dims && paths.length && maxx > minx) {
      var dl = getLayer("Dimensions"), gray = new CMYKColor(); gray.cyan = 0; gray.magenta = 0; gray.yellow = 0; gray.black = 70;
      var wmm = (maxx - minx) / MM, hmm = (maxy - miny) / MM, ln = poly(dl, [[minx, miny - 6 * MM], [maxx, miny - 6 * MM]], false, gray, 0.25), tf = dl.textFrames.add();
      tf.contents = (Math.round(wmm * 10) / 10) + " x " + (Math.round(hmm * 10) / 10) + " mm"; tf.textRange.characterAttributes.size = 6; tf.position = [(minx + maxx) / 2 - 30, miny - 8 * MM];
      try { dl.printable = false; } catch (ed) {}
    }
    if (p.label) { var lab = getLayer("Info"), t = lab.textFrames.add(); t.contents = p.label; t.position = [minx, maxy + 6 * MM]; t.textRange.characterAttributes.size = 8; try { lab.printable = false; } catch (el) {} }
    return { ok: true, cuts: cuts, creases: cres, width: (maxx - minx) / MM, height: (maxy - miny) / MM, cutLen: cl, creLen: rl };
  } finally { try { app.userInteractionLevel = oldUI; } catch (e3) {} }
}); }

/* ================= v1.7.0: file prep tab (Taghiz el-malaf). ES3. Written without Illustrator access: untested inside Illustrator. ================= */
function fvpLayerName(it) { try { return it.layer.name; } catch (e) { return ""; } }
function fvpIsAux(name) { return /^(Original|Bleed|Safe check|Info|Marks)/i.test(name); }
function fvpUnlockLayer(L) {
  var i;
  try { L.locked = false; L.visible = true; } catch (e) {}
  try { for (i = 0; i < L.layers.length; i++) fvpUnlockLayer(L.layers[i]); } catch (e2) {}
}
function FVP_prepRelease(s) { return run(s, function (p) {
  var d = D(), i, n = 0, pass, before = { groups: d.groupItems.length, compound: d.compoundPathItems.length };
  for (i = 0; i < d.layers.length; i++) fvpUnlockLayer(d.layers[i]);
  try { app.executeMenuCommand("unlockAll"); } catch (e1) {}
  try { app.executeMenuCommand("showAll"); } catch (e2) {}
  for (i = 0; i < d.pageItems.length; i++) { try { d.pageItems[i].locked = false; d.pageItems[i].hidden = false; } catch (e3) {} }
  for (pass = 0; pass < 8; pass++) {
    var g0 = d.groupItems.length, c0 = d.compoundPathItems.length;
    try { app.executeMenuCommand("deselectall"); app.executeMenuCommand("selectall"); } catch (e4) {}
    if (p.groups) { try { app.executeMenuCommand("releaseMask"); } catch (e5) {} try { app.executeMenuCommand("ungroup"); } catch (e6) {} }
    if (p.compound) { try { app.executeMenuCommand("noCompoundPath4"); } catch (e7) {} }
    try { app.executeMenuCommand("deselectall"); } catch (e8) {}
    if (d.groupItems.length === g0 && d.compoundPathItems.length === c0) break;
  }
  return { ok: true, groupsBefore: before.groups, groupsAfter: d.groupItems.length, compoundBefore: before.compound, compoundAfter: d.compoundPathItems.length };
}); }

function FVP_prepClean(s) { return run(s, function (p) {
  var d = D(), i, k, orig, made = 0, delText = 0, delOutl = 0, L, items, maxh = (p.maxGlyph || 12) * MM;
  try { orig = d.layers.getByName("Original (locked)"); }
  catch (e) {
    orig = d.layers.add(); orig.name = "Original (locked)";
    var snap = [];
    for (i = 0; i < d.layers.length; i++) { L = d.layers[i]; if (L.name === orig.name) continue; for (k = 0; k < L.pageItems.length; k++) snap.push(L.pageItems[k]); }
    for (i = 0; i < snap.length; i++) { try { snap[i].duplicate(orig, ElementPlacement.PLACEATEND); made++; } catch (e2) {} }
    orig.visible = false; orig.locked = true;
    try { orig.printable = false; } catch (e3) {}
    try { orig.move(d.layers[d.layers.length - 1], ElementPlacement.PLACEATEND); } catch (e4) {}
  }
  if (made === 0 && !p.again) { /* original already existed: do not touch it, clean working layers only */ }
  for (i = d.textFrames.length - 1; i >= 0; i--) {
    var tf = d.textFrames[i];
    if (fvpLayerName(tf) === "Original (locked)") continue;
    try { tf.remove(); delText++; } catch (e5) {}
  }
  if (p.outlines) {
    for (i = d.compoundPathItems.length - 1; i >= 0; i--) {
      var cp = d.compoundPathItems[i];
      if (fvpLayerName(cp) === "Original (locked)") continue;
      try { var gb = cp.geometricBounds; if ((gb[1] - gb[3]) <= maxh && (gb[2] - gb[0]) <= maxh * 1.5) { var pf = cp.pathItems[0]; if (pf && !pf.stroked && pf.filled) { cp.remove(); delOutl++; } } } catch (e6) {}
    }
    for (i = d.pathItems.length - 1; i >= 0; i--) {
      var pi = d.pathItems[i];
      if (fvpLayerName(pi) === "Original (locked)") continue;
      try { if (pi.filled && !pi.stroked && !pi.guides && !pi.clipping) { var g2 = pi.geometricBounds; if ((g2[1] - g2[3]) <= maxh && (g2[2] - g2[0]) <= maxh * 1.5) { pi.remove(); delOutl++; } } } catch (e7) {}
    }
  }
  return { ok: true, backup: made, text: delText, outlines: delOutl };
}); }

function fvpDielinePaths(onlyMain) {
  var d = D(), out = [], i, pi, nm;
  for (i = 0; i < d.pathItems.length; i++) {
    pi = d.pathItems[i]; nm = fvpLayerName(pi);
    if (fvpIsAux(nm)) continue;
    try { if (!pi.stroked || pi.guides || pi.clipping) continue; } catch (e) { continue; }
    out.push(pi);
  }
  return out;
}
function FVP_prepFit(s) { return run(s, function (p) {
  var d = D(), ps = fvpDielinePaths(), i, u = null, g, m = (p.margin || 0) * MM;
  if (!ps.length) throw new Error("NOSEL");
  for (i = 0; i < ps.length; i++) { g = ps[i].geometricBounds; if (!u) u = [g[0], g[1], g[2], g[3]]; else { u[0] = Math.min(u[0], g[0]); u[1] = Math.max(u[1], g[1]); u[2] = Math.max(u[2], g[2]); u[3] = Math.min(u[3], g[3]); } }
  var ab = d.artboards[d.artboards.getActiveArtboardIndex()];
  ab.artboardRect = [u[0] - m, u[1] + m, u[2] + m, u[3] - m];
  return { ok: true, w: Math.round((u[2] - u[0]) / MM * 10) / 10, h: Math.round((u[1] - u[3]) / MM * 10) / 10 };
}); }

function FVP_prepBleed(s) { return run(s, function (p) {
  var d = D(), src = [], i, sel = selItems(), tot = (p.bleed || 10) * MM, best = null, ba = -1, g, a;
  for (i = 0; i < sel.length; i++) { if (sel[i].typename === "PathItem") src.push(sel[i]); }
  if (!src.length) {
    var ps = fvpDielinePaths();
    for (i = 0; i < ps.length; i++) { if (!ps[i].closed) continue; g = ps[i].geometricBounds; a = (g[2] - g[0]) * (g[1] - g[3]); if (a > ba) { ba = a; best = ps[i]; } }
    if (best) src.push(best);
  }
  if (!src.length) throw new Error("NOSEL");
  var lay = getLayer("Bleed"), mag = cmyk(0, 100, 0, 0), n = 0, united = 0;
  for (i = 0; i < src.length; i++) {
    var fillShape = src[i].duplicate(lay, ElementPlacement.PLACEATEND), ring = src[i].duplicate(lay, ElementPlacement.PLACEATEND);
    fillShape.closed = true; fillShape.filled = true; fillShape.fillColor = mag; fillShape.stroked = false;
    ring.filled = false; ring.stroked = true; ring.strokeColor = mag; ring.strokeWidth = tot; ring.strokeJoin = StrokeJoin.ROUNDENDJOIN; ring.strokeCap = StrokeCap.ROUNDENDCAP;
    n++;
    try {
      d.selection = null; fillShape.selected = true; ring.selected = true;
      app.executeMenuCommand("expandStyle");
      app.executeMenuCommand("Live Pathfinder Add");
      app.executeMenuCommand("expandStyle");
      united++;
    } catch (e) {}
  }
  try { d.selection = null; } catch (e2) {}
  try { lay.printable = false; } catch (e3) {}
  return { ok: true, shapes: n, united: united, bleedMm: Math.round(tot / MM * 10) / 10 };
}); }

function fvpPtRectDist(x, y, r) { var dx = Math.max(r[0] - x, 0, x - r[2]), dy = Math.max(r[3] - y, 0, y - r[1]); return Math.sqrt(dx * dx + dy * dy); }
function FVP_prepSafe(s) { return run(s, function (p) {
  var d = D(), safe = (p.safe || 3) * MM, lines = [], i, k, pi, pts, segs = [], tfs = [], bad = 0, checked = 0, lay;
  var ps = fvpDielinePaths();
  for (i = 0; i < ps.length; i++) { pi = ps[i]; if (!p.allLines && !(fvpIsCrease(pi) || /cut|die|knife/i.test(fvpLayerName(pi)) || pi.closed)) continue; lines.push(pi); }
  for (i = 0; i < lines.length && segs.length < 4000; i++) {
    pts = lines[i].pathPoints;
    for (k = 0; k < pts.length - 1; k++) segs.push([pts[k].anchor, pts[k + 1].anchor]);
    if (lines[i].closed && pts.length > 1) segs.push([pts[pts.length - 1].anchor, pts[0].anchor]);
  }
  if (!segs.length) throw new Error("NOSEL");
  var items = selItems();
  if (!items.length) { for (i = 0; i < d.textFrames.length; i++) { if (!fvpIsAux(fvpLayerName(d.textFrames[i]))) items.push(d.textFrames[i]); } }
  lay = getLayer("Safe check");
  try { lay.printable = false; } catch (e0) {}
  var red = cmyk(0, 100, 100, 0);
  for (i = 0; i < items.length; i++) {
    var it = items[i], r = it.geometricBounds, md = 1e9, a, b, len, steps, j, t;
    if (fvpIsAux(fvpLayerName(it))) continue;
    var skip = false;
    for (k = 0; k < lines.length; k++) if (lines[k] === it) skip = true;
    if (skip) continue;
    checked++;
    for (k = 0; k < segs.length && md > 0; k++) {
      a = segs[k][0]; b = segs[k][1]; len = Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)); steps = Math.max(1, Math.min(300, Math.ceil(len / (1 * MM))));
      for (j = 0; j <= steps; j++) { t = j / steps; var dd = fvpPtRectDist(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r); if (dd < md) md = dd; if (md === 0) break; }
    }
    if (md < safe) {
      bad++;
      var bx = lay.pathItems.rectangle(r[1] + safe * 0.0, r[0], r[2] - r[0], r[1] - r[3]); bx.filled = false; bx.stroked = true; bx.strokeColor = red; bx.strokeWidth = 1; bx.name = "Safe check";
    }
  }
  return { ok: true, checked: checked, bad: bad, safeMm: Math.round(safe / MM * 10) / 10, lines: lines.length };
}); }

function fvpIsDark(c) {
  try {
    if (c.typename === "CMYKColor") return c.black >= 85 && (c.cyan + c.magenta + c.yellow) <= 120;
    if (c.typename === "GrayColor") return c.gray >= 85;
    if (c.typename === "RGBColor") return c.red <= 45 && c.green <= 45 && c.blue <= 45;
  } catch (e) {}
  return false;
}
function FVP_prepBlack(s) { return run(s, function (p) {
  var d = D(), n = 0, i, sel = selItems(), list = [], k;
  function walk(it) {
    var t = it.typename, j;
    if (t === "GroupItem") { for (j = 0; j < it.pageItems.length; j++) walk(it.pageItems[j]); }
    else if (t === "CompoundPathItem") { for (j = 0; j < it.pathItems.length; j++) list.push(it.pathItems[j]); }
    else if (t === "PathItem" || t === "TextFrame") list.push(it);
  }
  if (sel.length) { for (i = 0; i < sel.length; i++) walk(sel[i]); }
  else { for (i = 0; i < d.pathItems.length; i++) list.push(d.pathItems[i]); for (i = 0; i < d.textFrames.length; i++) list.push(d.textFrames[i]); }
  var K100 = cmyk(0, 0, 0, 100);
  for (i = 0; i < list.length; i++) {
    var it = list[i];
    if (fvpIsAux(fvpLayerName(it))) continue;
    try {
      if (it.typename === "TextFrame") {
        var ca = it.textRange.characterAttributes;
        if (fvpIsDark(ca.fillColor)) { ca.fillColor = K100; ca.overprintFill = true; n++; }
        continue;
      }
      if (it.filled && fvpIsDark(it.fillColor)) { it.fillColor = K100; it.fillOverprint = true; n++; }
      if (it.stroked && fvpIsDark(it.strokeColor)) { it.strokeColor = K100; it.strokeOverprint = true; n++; }
    } catch (e) {}
  }
  return { ok: true, changed: n, scope: sel.length ? "selection" : "document" };
}); }

function FVP_prepLayers(s) { return run(s, function (p) {
  var d = D(), names = ["Client", "Montage", "Die-cut"], i, made = 0, moved = 0, L, dc, k;
  for (i = 0; i < names.length; i++) { try { d.layers.getByName(names[i]); } catch (e) { L = d.layers.add(); L.name = names[i]; made++; } }
  dc = d.layers.getByName("Die-cut");
  if (p.move) {
    var srcs = ["Dieline - Cut", "Dieline - Crease", "Dieline"];
    for (i = 0; i < srcs.length; i++) {
      var sl = null; try { sl = d.layers.getByName(srcs[i]); } catch (e2) { sl = null; }
      if (!sl) continue;
      try { sl.locked = false; } catch (e3) {}
      for (k = sl.pageItems.length - 1; k >= 0; k--) { try { sl.pageItems[k].move(dc, ElementPlacement.PLACEATEND); moved++; } catch (e4) {} }
    }
  }
  try { dc.color = new RGBColor(); dc.color.red = 255; dc.color.green = 0; dc.color.blue = 0; } catch (e5) {}
  return { ok: true, created: made, moved: moved };
}); }

function FVP_prepSide(s) { return run(s, function (p) {
  var d = D(), lay = getLayer("Info"), ab = d.artboards[d.artboards.getActiveArtboardIndex()].artboardRect;
  var tf = lay.textFrames.add(); tf.contents = p.text || "PRINT SIDE / FACE SIDE UP"; tf.position = [ab[0] + 4 * MM, ab[1] - 4 * MM];
  try { tf.textRange.characterAttributes.size = 9; tf.textRange.characterAttributes.fillColor = cmyk(0, 100, 100, 0); } catch (e) {}
  try { lay.printable = false; } catch (e2) {}
  return { ok: true };
}); }

function FVP_prepMontage(s) { return run(s, function (p) {
  var d = D(), it = selItems(); if (!it.length) throw new Error("NOSEL");
  var u = unionBounds(it), cw = u[2] - u[0], ch = u[1] - u[3];
  var gx = (p.gapx || 0) * MM, gy = (p.gapy || 0) * MM, cols = Math.max(1, Math.floor(p.cols || 1)), rows = Math.max(1, Math.floor(p.rows || 1)), mg = 10 * MM;
  if (cols * rows > 400) throw new Error("TOOMANY");
  var last = d.artboards[d.artboards.length - 1].artboardRect, nl = last[2] + 50 * MM, nt = last[1];
  var gw = cols * cw + (cols - 1) * gx, gh = rows * ch + (rows - 1) * gy;
  d.artboards.add([nl, nt, nl + gw + 2 * mg, nt - gh - 2 * mg]);
  var lay = getLayer("Montage"), master = lay.groupItems.add(), i, r, c, cnt = 0, rot = 0;
  for (i = 0; i < it.length; i++) it[i].duplicate(master, ElementPlacement.PLACEATEND);
  var mb = master.geometricBounds;
  for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
    var g = master.duplicate(), turn = false;
    if (p.mode === "hh") turn = (r % 2 === 1); else if (p.mode === "tt") turn = (c % 2 === 1);
    if (turn) { g.rotate(180, true, true, true, true, Transformation.CENTER); rot++; }
    var gb = g.geometricBounds, x = nl + mg + c * (cw + gx), y = nt - mg - r * (ch + gy);
    g.translate(x - gb[0], y - gb[1]); cnt++;
  }
  master.remove();
  return { ok: true, total: cnt, rotated: rot, cols: cols, rows: rows };
}); }
