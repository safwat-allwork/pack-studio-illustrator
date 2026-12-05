/* FV Pack Studio v1.4 - SVG importer + "My dielines" library. Original code, ES5. */
(function (root) {
  var G = root.FVGeo; if (!G) throw new Error('FVGeo missing');

  /* ---------- SVG importer ---------- */
  function mmul(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
  function parseTransform(s) {
    var m = [1, 0, 0, 1, 0, 0], re = /(\w+)\s*\(([^)]*)\)/g, r, v, t;
    while ((r = re.exec(s || ''))) {
      v = r[2].split(/[\s,]+/).filter(function (x) { return x !== ''; }).map(parseFloat); t = null;
      if (r[1] === 'translate') t = [1, 0, 0, 1, v[0] || 0, v[1] || 0];
      else if (r[1] === 'scale') t = [v[0], 0, 0, v.length > 1 ? v[1] : v[0], 0, 0];
      else if (r[1] === 'matrix' && v.length === 6) t = v;
      else if (r[1] === 'rotate') { var a = (v[0] || 0) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a); t = [c, sn, -sn, c, 0, 0]; if (v.length === 3) t = mmul(mmul([1, 0, 0, 1, v[1], v[2]], t), [1, 0, 0, 1, -v[1], -v[2]]); }
      else if (r[1] === 'skewX') t = [1, 0, Math.tan((v[0] || 0) * Math.PI / 180), 1, 0, 0];
      else if (r[1] === 'skewY') t = [1, Math.tan((v[0] || 0) * Math.PI / 180), 0, 1, 0, 0];
      if (t) m = mmul(m, t);
    }
    return m;
  }
  function arcPoints(x1, y1, rx, ry, phi, fa, fs, x2, y2) {
    var out = [], i;
    if (rx === 0 || ry === 0) return [[x2, y2]];
    rx = Math.abs(rx); ry = Math.abs(ry);
    var cp = Math.cos(phi), sp = Math.sin(phi), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, x1p = cp * dx + sp * dy, y1p = -sp * dx + cp * dy;
    var lam = x1p * x1p / (rx * rx) + y1p * y1p / (ry * ry); if (lam > 1) { var sl = Math.sqrt(lam); rx *= sl; ry *= sl; }
    var num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p, den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
    var co = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, num / den)), cxp = co * rx * y1p / ry, cyp = -co * ry * x1p / rx;
    var cx = cp * cxp - sp * cyp + (x1 + x2) / 2, cy = sp * cxp + cp * cyp + (y1 + y2) / 2;
    function ang(ux, uy, vx, vy) { var a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a; }
    var th1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry), dth = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
    if (!fs && dth > 0) dth -= 2 * Math.PI; if (fs && dth < 0) dth += 2 * Math.PI;
    var n = Math.max(6, Math.ceil(Math.abs(dth) / (Math.PI / 18)));
    for (i = 1; i <= n; i++) { var a = th1 + dth * i / n; out.push([cp * rx * Math.cos(a) - sp * ry * Math.sin(a) + cx, sp * rx * Math.cos(a) + cp * ry * Math.sin(a) + cy]); }
    return out;
  }
  /* returns [{pts, closed}] in local coordinates */
  function parsePathD(d) {
    var subs = [], cur = null, pos = 0, s = d || '', cmd = '', x = 0, y = 0, sx = 0, sy = 0, lcx = 0, lcy = 0, lastC = '';
    function skip() { while (pos < s.length && /[\s,]/.test(s.charAt(pos))) pos++; }
    function hasNum() { skip(); return pos < s.length && /[-+.\d]/.test(s.charAt(pos)); }
    function num() {
      skip(); var m = /^[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/.exec(s.substr(pos)); if (!m) throw new Error('svgpath'); pos += m[0].length; return parseFloat(m[0]);
    }
    function flag() { skip(); var c = s.charAt(pos); if (c !== '0' && c !== '1') throw new Error('svgpath'); pos++; return c === '1'; }
    function start(px, py) { cur = { pts: [[px, py]], closed: false }; subs.push(cur); }
    function bez(p0, p1, p2, p3) { var i, n = 14, o = []; for (i = 1; i <= n; i++) { var t = i / n, u = 1 - t; o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return o; }
    while (true) {
      skip(); if (pos >= s.length) break;
      var ch = s.charAt(pos);
      if (/[A-Za-z]/.test(ch)) { cmd = ch; pos++; if (cmd === 'Z' || cmd === 'z') { if (cur) { cur.closed = true; x = sx; y = sy; cur.pts.push([sx, sy]); } lastC = 'z'; continue; } }
      else if (!cmd) throw new Error('svgpath');
      else if (!hasNum()) break;
      var rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), a, b, c, e, f, g, h, p, k;
      if (C === 'M') { a = num(); b = num(); if (rel) { a += x; b += y; } x = a; y = b; sx = a; sy = b; start(x, y); cmd = rel ? 'l' : 'L'; lastC = 'M'; }
      else if (C === 'L') { a = num(); b = num(); if (rel) { a += x; b += y; } if (!cur) start(x, y); cur.pts.push([a, b]); x = a; y = b; lastC = 'L'; }
      else if (C === 'H') { a = num(); if (rel) a += x; if (!cur) start(x, y); cur.pts.push([a, y]); x = a; lastC = 'L'; }
      else if (C === 'V') { a = num(); if (rel) a += y; if (!cur) start(x, y); cur.pts.push([x, a]); y = a; lastC = 'L'; }
      else if (C === 'C' || C === 'S') {
        if (C === 'C') { a = num(); b = num(); if (rel) { a += x; b += y; } } else { a = (lastC === 'C') ? 2 * x - lcx : x; b = (lastC === 'C') ? 2 * y - lcy : y; }
        c = num(); e = num(); f = num(); g = num(); if (rel) { c += x; e += y; f += x; g += y; }
        if (!cur) start(x, y); p = bez([x, y], [a, b], [c, e], [f, g]); for (k = 0; k < p.length; k++) cur.pts.push(p[k]); lcx = c; lcy = e; x = f; y = g; lastC = 'C';
      } else if (C === 'Q' || C === 'T') {
        if (C === 'Q') { a = num(); b = num(); if (rel) { a += x; b += y; } } else { a = (lastC === 'Q') ? 2 * x - lcx : x; b = (lastC === 'Q') ? 2 * y - lcy : y; }
        c = num(); e = num(); if (rel) { c += x; e += y; }
        if (!cur) start(x, y); p = bez([x, y], [x + 2 / 3 * (a - x), y + 2 / 3 * (b - y)], [c + 2 / 3 * (a - c), e + 2 / 3 * (b - e)], [c, e]); for (k = 0; k < p.length; k++) cur.pts.push(p[k]); lcx = a; lcy = b; x = c; y = e; lastC = 'Q';
      } else if (C === 'A') {
        a = num(); b = num(); c = num(); g = flag(); h = flag(); e = num(); f = num(); if (rel) { e += x; f += y; }
        if (!cur) start(x, y); p = arcPoints(x, y, a, b, c * Math.PI / 180, g, h, e, f); for (k = 0; k < p.length; k++) cur.pts.push(p[k]); x = e; y = f; lastC = 'A';
      } else throw new Error('svgpath');
    }
    return subs;
  }
  function colorRGB(c) {
    if (!c) return null; c = String(c).replace(/^\s+|\s+$/g, '').toLowerCase();
    var named = { red: [255, 0, 0], blue: [0, 0, 255], cyan: [0, 255, 255], green: [0, 128, 0], lime: [0, 255, 0], magenta: [255, 0, 255], black: [0, 0, 0], aqua: [0, 255, 255], fuchsia: [255, 0, 255], orange: [255, 165, 0] };
    if (named[c]) return named[c];
    var m = /^#([0-9a-f]{3})$/.exec(c); if (m) return [parseInt(m[1].charAt(0) + m[1].charAt(0), 16), parseInt(m[1].charAt(1) + m[1].charAt(1), 16), parseInt(m[1].charAt(2) + m[1].charAt(2), 16)];
    m = /^#([0-9a-f]{6})$/.exec(c); if (m) return [parseInt(m[1].substr(0, 2), 16), parseInt(m[1].substr(2, 2), 16), parseInt(m[1].substr(4, 2), 16)];
    m = /^rgb\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(c); if (m) return [+m[1], +m[2], +m[3]];
    return null;
  }
  function lenMM(v) {
    var m = /^\s*([-+]?[\d.]+(?:e[-+]?\d+)?)\s*([a-z%]*)/i.exec(v || ''); if (!m) return null;
    var f = { '': 25.4 / 96, px: 25.4 / 96, mm: 1, cm: 10, 'in': 25.4, pt: 25.4 / 72, pc: 25.4 / 6 }[m[2].toLowerCase()]; return f === undefined ? null : parseFloat(m[1]) * f;
  }
  function parseSVG(text) {
    var doc; try { doc = new DOMParser().parseFromString(text, 'image/svg+xml'); } catch (e) { return null; }
    var svg = doc && doc.documentElement; if (!svg || String(svg.nodeName).toLowerCase() !== 'svg' || doc.getElementsByTagName('parsererror').length) return null;
    var vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(parseFloat), wattr = svg.getAttribute('width'), wmm = wattr && wattr.indexOf('%') < 0 ? lenMM(wattr) : null, scale = 25.4 / 96, vbx = 0, vby = 0;
    if (vb.length === 4 && vb[2] > 0) { vbx = vb[0]; vby = vb[1]; if (wmm) scale = wmm / vb[2]; }
    var segs = [], skipped = 0, SKIP = { defs: 1, clippath: 1, mask: 1, symbol: 1, style: 1, metadata: 1, title: 1, desc: 1, marker: 1, pattern: 1, 'sodipodi:namedview': 1 };
    function styleOf(el) { var o = {}, st = el.getAttribute('style'), i, kv; if (st) { st = st.split(';'); for (i = 0; i < st.length; i++) { kv = st[i].split(':'); if (kv.length > 1) o[kv[0].replace(/^\s+|\s+$/g, '')] = kv.slice(1).join(':').replace(/^\s+|\s+$/g, ''); } } return o; }
    function prop(el, st, name, inh) { if (st[name] !== undefined) return st[name]; var a = el.getAttribute(name); return a !== null ? a : inh[name]; }
    function walk(el, M, inh) {
      var nm = String(el.nodeName).toLowerCase().replace(/^svg:/, '');
      if (SKIP[nm]) return; if (el.nodeType !== 1) return;
      var st = styleOf(el); if (st.display === 'none' || el.getAttribute('display') === 'none') return;
      var tr = el.getAttribute('transform'); if (tr) M = mmul(M, parseTransform(tr));
      var cp = { stroke: prop(el, st, 'stroke', inh), 'stroke-dasharray': prop(el, st, 'stroke-dasharray', inh), label: (inh.label || '') + ' ' + (el.getAttribute('id') || '') + ' ' + (el.getAttribute('class') || '') + ' ' + (el.getAttribute('inkscape:label') || '') };
      var subs = null, a;
      try {
        if (nm === 'path') subs = parsePathD(el.getAttribute('d'));
        else if (nm === 'line') subs = [{ pts: [[+el.getAttribute('x1') || 0, +el.getAttribute('y1') || 0], [+el.getAttribute('x2') || 0, +el.getAttribute('y2') || 0]], closed: false }];
        else if (nm === 'polyline' || nm === 'polygon') { a = (el.getAttribute('points') || '').split(/[\s,]+/).filter(function (v) { return v !== ''; }).map(parseFloat); var pp = [], i; for (i = 0; i + 1 < a.length; i += 2) pp.push([a[i], a[i + 1]]); if (nm === 'polygon' && pp.length) pp.push(pp[0].slice()); subs = [{ pts: pp, closed: nm === 'polygon' }]; }
        else if (nm === 'rect') { var rx = +el.getAttribute('x') || 0, ry = +el.getAttribute('y') || 0, rw = +el.getAttribute('width') || 0, rh = +el.getAttribute('height') || 0; subs = [{ pts: [[rx, ry], [rx + rw, ry], [rx + rw, ry + rh], [rx, ry + rh], [rx, ry]], closed: true }]; }
        else if (nm === 'circle' || nm === 'ellipse') {
          var cx = +el.getAttribute('cx') || 0, cy = +el.getAttribute('cy') || 0, ex = nm === 'circle' ? +el.getAttribute('r') : +el.getAttribute('rx'), ey = nm === 'circle' ? ex : +el.getAttribute('ry'), pc = [], j;
          for (j = 0; j <= 48; j++) pc.push([cx + ex * Math.cos(j * Math.PI / 24), cy + ey * Math.sin(j * Math.PI / 24)]); subs = [{ pts: pc, closed: true }];
        }
      } catch (e2) { skipped++; return; }
      if (subs) {
        var dash = cp['stroke-dasharray'] && cp['stroke-dasharray'] !== 'none', rgb = colorRGB(cp.stroke);
        var crease = !!dash || /crease|fold|score|perf|ريج|كسر/i.test(cp.label) || (rgb && ((rgb[2] > 150 && rgb[0] < 120) || (rgb[1] > 150 && rgb[0] < 120)));
        subs.forEach(function (sb) {
          if (sb.pts.length < 2) return;
          segs.push({ crease: crease, pts: sb.pts.map(function (q) { var X = M[0] * q[0] + M[2] * q[1] + M[4], Y = M[1] * q[0] + M[3] * q[1] + M[5]; return [(X - vbx) * scale, (Y - vby) * scale]; }) });
        });
      }
      if (nm === 'use') { skipped++; }
      var k; for (k = 0; k < el.childNodes.length; k++) walk(el.childNodes[k], M, cp);
    }
    walk(svg, [1, 0, 0, 1, 0, 0], { stroke: null, label: '' });
    segs = segs.filter(function (sg) { return sg.pts.every(function (q) { return isFinite(q[0]) && isFinite(q[1]); }); });
    if (!segs.length) return null;
    var minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
    segs.forEach(function (sg) { sg.pts.forEach(function (q) { if (q[0] < minx) minx = q[0]; if (q[0] > maxx) maxx = q[0]; if (q[1] < miny) miny = q[1]; if (q[1] > maxy) maxy = q[1]; }); });
    var out = { cuts: [], creases: [], width: maxx - minx, height: maxy - miny, count: segs.length, skipped: skipped, units: 'mm' };
    segs.forEach(function (sg) { (sg.crease ? out.creases : out.cuts).push(sg.pts.map(function (q) { return [q[0] - minx, q[1] - miny]; })); });
    return out;
  }
  G.parseSVG = parseSVG;
  function plen(list) { var s = 0; list.forEach(function (l) { var i; for (i = 1; i < l.length; i++) s += Math.sqrt(Math.pow(l[i][0] - l[i - 1][0], 2) + Math.pow(l[i][1] - l[i - 1][1], 2)); }); return s; }
  G.pathLength = plen;

  /* ---------- library UI ---------- */
  var KEY = 'fvp_lib', app = null, SEL = null;
  var S = {
    ar: { h: 'سكاكيني (قوالبك الجاهزة)', d: 'اختار ملف سكينة: DXF أو SVG أو PDF أو AI. بيتحفظ في القايمة وتستخدمه تاني بضغطة. ملفات ArtiosCAD/ARD الأصلية مش مدعومة: صدّرها DXF أو PDF.', add: 'اختار ملف سكينة...', empty: 'مفيش سكاكين محفوظة لسه.', place: 'ضعها في Illustrator', del: 'حذف', neu: 'افتح مستند جديد بحجم السكينة', dims: 'اطبع المقاسات (طبقة منفصلة)', saved: 'اتحفظت: ', bad: 'الملف مفيهوش خطوط أقدر أقراها.', nofile: 'الملف مش موجود.', placed: 'اتحطت. ', cut: 'قص', cre: 'ريجة', full: 'ذاكرة القايمة امتلأت، احذف سكينة قديمة.', pdfnote: 'PDF وAI بيتفتحوا بواسطة Illustrator نفسه، والمقاس بيظهر بعد أول استخدام.', skipped: 'عناصر اتخطت: ', nopath: 'مش قادر أقرا مسار الملف.', sheet: 'عدد القطع على الفرخ 70×100: ' },
    en: { h: 'My dielines (your own knives)', d: 'Pick a knife file: DXF, SVG, PDF or AI. It is saved to the list for one-click reuse. Native ArtiosCAD/ARD files are not supported: export DXF or PDF.', add: 'Choose a knife file...', empty: 'No saved dielines yet.', place: 'Place in Illustrator', del: 'Delete', neu: 'Open a new document sized to the knife', dims: 'Show dimensions (separate layer)', saved: 'Saved: ', bad: 'No readable lines found in the file.', nofile: 'File not found.', placed: 'Placed. ', cut: 'cut', cre: 'crease', full: 'Library storage is full, delete an old one.', pdfnote: 'PDF and AI are opened by Illustrator itself; the size shows after the first placement.', skipped: 'Skipped elements: ', nopath: 'Cannot read the file path.', sheet: 'Pieces on 70x100 sheet: ' }
  };
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch (e) { return false; } }
  function rnd(a) { return a.map(function (l) { return l.map(function (q) { return [Math.round(q[0] * 100) / 100, Math.round(q[1] * 100) / 100]; }); }); }
  function L() { return S[app.lang()]; }
  function f1(v) { return Math.round(v * 10) / 10; }
  function describe(e) {
    var o = L(), s = e.kind.toUpperCase();
    if (e.w) s += '  ' + app.iso(f1(e.w) + '×' + f1(e.h) + ' mm');
    if (e.cutLen) s += '  |  ' + o.cut + ' ' + app.iso(f1(e.cutLen / 1000) + ' m');
    if (e.creLen) s += '  |  ' + o.cre + ' ' + app.iso(f1(e.creLen / 1000) + ' m');
    if (e.w && app.fitCount) s += '  |  ' + o.sheet + app.iso(app.fitCount(e.w, e.h, 700, 1000));
    return s;
  }
  function render() {
    var box = document.getElementById('t-mine'); if (!box) return;
    var o = L(), lib = load(), h = '<h3>' + o.h + '</h3><p class="hint">' + o.d + '</p>';
    h += '<button class="primary" id="mn_add">' + o.add + '</button><input type="file" id="mn_input" accept=".dxf,.svg" hidden>';
    h += '<label class="chk"><input type="checkbox" id="mn_new" checked><span>' + o.neu + '</span></label><label class="chk"><input type="checkbox" id="mn_dims" checked><span>' + o.dims + '</span></label>';
    h += '<p class="hint">' + o.pdfnote + '</p><div id="mn_list">';
    if (!lib.length) h += '<div class="dim">' + o.empty + '</div>';
    lib.forEach(function (e, i) {
      h += '<div class="mnitem"><b></b><div class="dim"></div><div class="grid2"><button data-act="place" data-i="' + i + '">' + o.place + '</button><button data-act="del" data-i="' + i + '">' + o.del + '</button></div></div>';
    });
    box.innerHTML = h + '</div>';
    var items = box.querySelectorAll('.mnitem');
    lib.forEach(function (e, i) { items[i].getElementsByTagName('b')[0].textContent = e.name; items[i].getElementsByTagName('div')[0].textContent = describe(e); });
    document.getElementById('mn_add').onclick = pick;
    document.getElementById('mn_input').onchange = function () { var f = this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { addEntry(f.name, null, r.result); }; r.readAsText(f); };
    var bs = box.querySelectorAll('button[data-act]'), k;
    for (k = 0; k < bs.length; k++) bs[k].onclick = function () { var i = +this.getAttribute('data-i'); if (this.getAttribute('data-act') === 'del') del(i); else place(i); };
  }
  function base(p) { return String(p).replace(/\\/g, '/').split('/').pop(); }
  function extOf(n) { var m = /\.([a-z0-9]+)$/i.exec(n); return m ? m[1].toLowerCase() : ''; }
  function pick() {
    var o = L();
    if (window.cep && window.cep.fs && window.cep.fs.showOpenDialogEx) {
      var r = window.cep.fs.showOpenDialogEx(false, false, o.add, '', ['dxf', 'svg', 'pdf', 'ai']);
      if (!r || !r.data || !r.data[0]) return;
      var p = r.data[0], ex = extOf(p);
      if (ex === 'dxf' || ex === 'svg') { var rd = window.cep.fs.readFile(p, window.cep.encoding.UTF8); if (!rd || rd.err) { app.setStatus(o.nopath, false); return; } addEntry(base(p), p, rd.data); }
      else addEntry(base(p), p, null);
    } else document.getElementById('mn_input').click();
  }
  function copyToLib(p) {
    try {
      var sp = window.__adobe_cep__.getSystemPath('userData'); if (!sp) return p;
      var dir = decodeURI(String(sp).replace(/^file:\/\//, '')).replace(/^\/([A-Za-z]:)/, '$1') + '/FV-PackStudio/library';
      window.cep.fs.makedir(dir.replace(/\/library$/, '')); window.cep.fs.makedir(dir);
      var rd = window.cep.fs.readFile(p, window.cep.encoding.Base64); if (!rd || rd.err || !rd.data || rd.data.length > 28000000) return p;
      var dest = dir + '/' + new Date().getTime() + '_' + base(p).replace(/[^\w.\-]/g, '_'), w = window.cep.fs.writeFile(dest, rd.data, window.cep.encoding.Base64);
      return (w && !w.err) ? dest : p;
    } catch (e) { return p; }
  }
  function addEntry(name, path, text) {
    var o = L(), ex = extOf(name), e = { id: new Date().getTime(), name: name.replace(/\.[^.]+$/, ''), kind: ex, added: new Date().getTime() };
    if (ex === 'dxf' || ex === 'svg') {
      var d = ex === 'dxf' ? G.parseDXF(text) : parseSVG(text);
      if (!d || (!d.cuts.length && !d.creases.length)) { app.setStatus(o.bad, false); return; }
      e.w = d.width; e.h = d.height; e.cutLen = plen(d.cuts); e.creLen = plen(d.creases); e.geo = { cuts: rnd(d.cuts), creases: rnd(d.creases) };
      if (d.skipped) app.setStatus(o.skipped + d.skipped, false);
    } else if (ex === 'pdf' || ex === 'ai') { if (!path) { app.setStatus(o.nopath, false); return; } e.path = copyToLib(path); }
    else { app.setStatus(o.bad, false); return; }
    var lib = load(); lib.unshift(e);
    if (!save(lib)) { app.setStatus(o.full, false); return; }
    render(); app.setStatus(o.saved + e.name, true);
  }
  function del(i) { var lib = load(); lib.splice(i, 1); save(lib); render(); }
  function place(i) {
    var o = L(), lib = load(), e = lib[i]; if (!e) return;
    var nw = document.getElementById('mn_new').checked, dm = document.getElementById('mn_dims').checked, mg = app.num('dl_margin');
    if (e.geo) {
      var r = { width: e.w, height: e.h };
      app.call('FVP_drawDieline', { width: e.w, height: e.h, margin: mg, cuts: e.geo.cuts, creases: e.geo.creases, dims: dm ? app.dimsFor(r) : [], newDoc: nw, label: e.name }, function () { app.setStatus(o.placed + describe(e), true); });
    } else {
      app.call('FVP_placeFile', { path: e.path, margin: mg, newDoc: nw, label: e.name, dims: dm }, function (x) {
        var lib2 = load(), j; for (j = 0; j < lib2.length; j++) if (lib2[j].id === e.id) { lib2[j].w = x.width; lib2[j].h = x.height; lib2[j].cutLen = x.cutLen; lib2[j].creLen = x.creLen; }
        save(lib2); render(); app.setStatus(o.placed + (x.cuts || 0) + ' ' + o.cut + ' / ' + (x.creases || 0) + ' ' + o.cre, true);
      });
    }
  }
  root.FVLib = { bind: function (a) { app = a; render(); }, render: function () { if (app) render(); } };
})(this);
