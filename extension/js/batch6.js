/* FV Pack Studio v1.6.6 batch 6 - the full FEFCO code list. Original code, ES5.
   One catalogue entry per FEFCO code. Each code is built from one of our own constructions (see "built as" in the English name).
   The basic codes (02xx slotted, 03xx telescope, 04xx folders, 07xx auto-lock) follow the usual definitions. Codes marked (تقديري) are our own
   reading of the code name: make a paper proof first. Needs closures, batch2..batch5. */
(function (root) {
  var G = root.FVGeo; if (!G || !G._b5) throw new Error('FVGeo/batch5 missing');
  var B = G._b2, K = G._b5, prev = G.build, P = B.P, wrap = B.wrap, rect = B.rect, r1 = B.r1, base = K.base;
  function sheet(p, layers) {
    var q = P(p), w = q.L, h = q.W, cuts = [rect(0, 0, w, h)], cr = [];
    for (var i = 1; i < layers; i++) cr.push([[0, h * i / layers], [w, h * i / layers]]);
    return wrap(cuts, [], [K.hd(0, w, -8, 'L ' + r1(w)), K.vd(0, h, w + 8, 'W ' + r1(h))], q.L, q.W, q.bad);
  }
  /* one-piece folder: base, two side walls, front/back lid with tuck tongue. dust = side dust flaps (corner tabs), dbl = double walls */
  function opf(p, dbl, tuck) {
    var q = P(p), eh = q.W + q.tk, o = { eh: eh, lid: 1, tk: q.tk, dbl: dbl ? 1 : 0, slots: tuck ? 0 : 0 };
    if (!dbl) o.top = [[q.H, eh], [q.H, q.tk], [q.H + 4, 0], [q.H + q.L - 4, 0], [q.H + q.L, q.tk], [q.H + q.L, eh]];
    var t = B.tray(q.L, q.W, q.H, q.H, q.H, o), cuts = [], cr = [];
    B.place(t, 0, 0, cuts, cr);
    return wrap(cuts, cr, [K.hd(t.x0, t.x1, t.y3 + 8, 'L ' + r1(q.L)), K.vd(t.y0, t.y1, t.x1 + q.H + 8, 'W ' + r1(q.W))], q.L, q.W, q.bad);
  }
  function twoCell(p) {
    var q = P(p), r = base(p, 'rsc'), dv = wrap([rect(0, 0, q.W - 2, q.H - 2), rect(q.W / 2 - 2, 0, 4, (q.H - 2) / 2)], [], [K.hd(0, q.W - 2, -8, 'Divider ' + r1(q.W - 2) + 'x' + r1(q.H - 2))], q.L, q.W, false);
    return K.combine([r, dv], true);
  }
  function two(p, a, b) { return K.combine([base(p, a), base(p, b)], false); }
  /* [id, code, arabic, english, builder] ; builder is a type string (built through prev) or a function */
  var T = [
    ['b6_0110', '0110', 'لوح كرتون مسطح', 'Corrugated board sheet', function (p) { return sheet(p, 1); }],
    ['b6_0111', '0111', 'لوح كرتون (فلوت واحد - مفصّل)', 'Single crimped sheet (flute lines)', function (p) { return sheet(p, 2); }],
    ['b6_0112', '0112', 'لوح كرتون (فلوت مزدوج)', 'Double crimped sheet', function (p) { return sheet(p, 3); }],
    ['b6_0113', '0113', 'لوح كرتون (3 طبقات)', 'Three crimped sheet', function (p) { return sheet(p, 4); }],
    ['b6_0204', '0204', 'كرتونة بدون لسانات علوية (تقديري)', 'Carton without top flaps (built as open top + slotted bottom)', 'c_open_slot'],
    ['b6_0204c', '0204 CSSC', 'CSSC لسانات تتقابل في المنتصف (تقديري)', 'Center special slotted (built as RSC)', 'rsc'],
    ['b6_0205', '0205', 'CSO سلوتد مركزي بتراكب', 'Center special overlap (built as overlap slotted)', 'c_fefco0202'],
    ['b6_0206', '0206', 'SFF سلوتد مركزي بتراكب كامل', 'Center special full overlap (built as FOL)', 'fol'],
    ['b6_0208', '0208', 'علبة 6 خلايا سلوتد', '6-cell slotted box', 'b5_f0207'],
    ['b6_0209', '0209', 'علبة بفلانج علوي + قاع RSC (تقديري)', 'Flange top, RSC bottom (built as overlap top)', 'c_ovl_open'],
    ['b6_0210', '0210', 'علبة تاك ستريت (احتكاك)', 'Straight friction tuck', 'tuck'],
    ['b6_0211', '0211', 'علبة تاك عكسي (احتكاك)', 'Reverse friction tuck', 'rte'],
    ['b6_0212', '0212', 'تاك علوي + قاع سلوتد', 'Friction tuck + RS bottom', 'c_tuck_slot'],
    ['b6_0216', '0216', 'غطاء RSC + قاع أوتو لوك', 'RSC top + snap-lock bottom', 'c_slot_crash'],
    ['b6_0220', '0220', 'قاع وغطاء أوتو لوك', 'Top and bottom snap-lock', 'c_crash_crash'],
    ['b6_0221', '0221', 'قاع أوتو لوك (أعلى مفتوح)', 'Snap-lock bottom, open top', 'c_crash_open'],
    ['b6_0225', '0225', 'قاع كامل (أعلى مفتوح)', 'Full bottom box', 'c_open_full'],
    ['b6_0226', '0226', 'علبة منفاخ جانبي (تقديري)', 'Bellows style box (built as RSC)', 'rsc'],
    ['b6_0227', '0227', 'غطاء وقاع كاملين', 'Full top and bottom', 'c_full_full'],
    ['b6_0228', '0228', 'علبة RSC بخليتين', '2-cell RSC', twoCell],
    ['b6_0229', '0229', 'علبة كرتون مموج', 'Corrugated box (RSC)', 'rsc'],
    ['b6_0230', '0230', 'RSC لحام على الجنب', 'RSC centre seam on sides', 'rsc'],
    ['b6_0231', '0231', 'RSC', 'Regular slotted container', 'rsc'],
    ['b6_0240', '0240', 'تاك + أوتو لوك مع علاقة', 'Tuck top, snap-lock with hanger', 'c_hang_crash'],
    ['b6_0301', '0301', 'FTD تلسكوب كامل', 'Full telescope design', 'hd_tele'],
    ['b6_0302', '0302', 'صينية بغطاء ملصوق', 'Taped tray with lid', 'b2_lid_shallow'],
    ['b6_0303', '0303', 'علبة غطاء وقاع', 'Top and bottom box', 'b2_lid_deep'],
    ['b6_0306', '0306', 'DSC صينية سلوتد + غطاء', 'Side slotted tray + end slotted cover', 'b5_f0312'],
    ['b6_0307', '0307', 'علبة غطاء وقاع (عميق)', 'Top and bottom box (deep)', 'b2_lid_shoe'],
    ['b6_0310', '0310', 'DC غطاء مزدوج', 'Double cover container', function (p) { return two(p, 'c_open_slot', 'c_slot_open'); }],
    ['b6_0313', '0313', 'RSC + صينية وغطاء', 'RSC with tray and lid', 'b5_f0312'],
    ['b6_0314', '0314', 'علبة بأغطية', 'Box with covers', 'b2_lid_shoe'],
    ['b6_0320', '0320', 'FTHS تلسكوب HSC', 'Full telescope half slotted', 'hd_tele'],
    ['b6_0330', '0330', 'تلسكوب بجدار قفل ذاتي (تقديري)', 'Full telescope self-locking wall', 'hd_tele'],
    ['b6_0331', '0331', 'حاوية تلسكوب كاملة', 'Full telescope container', 'hd_tele'],
    ['b6_0400', '0400', 'OPF فولدر قطعة واحدة', 'One piece folder', function (p) { return opf(p, 0); }],
    ['b6_0401', '0401', 'OPF قطعة واحدة', 'One piece folder', function (p) { return opf(p, 0); }],
    ['b6_0402', '0402', 'OPF شكل L (تقديري)', 'One piece folder (L)', function (p) { return opf(p, 0); }],
    ['b6_0403', '0403', 'OPF بسدّادات نهايات', 'One piece folder with end buffers', function (p) { return opf(p, 1); }],
    ['b6_0404', '0404', 'فولدر قطعتين', 'Two-piece folder', function (p) { return two(p, 'b2_tray_hand', 'b2_lid_deep'); }],
    ['b6_0405', '0405', 'علبة Bliss', 'Bliss style container', function (p) { return opf(p, 1); }],
    ['b6_0406', '0406', 'شيت لف حول المنتج', 'Wrap around blank', 'sleeve'],
    ['b6_0407', '0407', 'علبة لف بلسانات متداخلة', 'Wrap-around with interlocking flaps', 'mailer'],
    ['b6_0409', '0409', 'FPF فولدر 5 أوجه', 'Five panel folder', 'c_full_full'],
    ['b6_0410', '0410', 'FPF فولدر 5 أوجه', 'Five panel folder box', 'c_full_full'],
    ['b6_0411', '0411', 'FPF لحام في المنتصف', 'Five panel folder, centre seam', 'c_full_full'],
    ['b6_0413', '0413', 'OPF بأجنحة تراب', 'One piece folder with dust flaps', function (p) { return opf(p, 0); }],
    ['b6_0414', '0414', 'علبة بريد بغطاء قلاب', 'Flip-top mailing box', 'b5_f0412'],
    ['b6_0415', '0415', 'OPF بأجنحة تراب', 'OPF with dust flaps', function (p) { return opf(p, 0); }],
    ['b6_0416', '0416', 'OPF بأجنحة تراب وتاك', 'OPF with dust and tuck flaps', function (p) { return opf(p, 0, 1); }],
    ['b6_0418', '0418', 'علبة ورق مطوية', 'Folding paper packaging box', 'tuck'],
    ['b6_0420', '0420', 'ميلر قلاب وتاك أمامي', 'Flip-top tuck-front mailer', 'c_flip_tuck'],
    ['b6_0421', '0421', 'صينية بجدار نهاية قفل ذاتي + غطاء', 'Tray, self-locking end wall + hinged lid', function (p) { return K.trayLock(p, 1); }],
    ['b6_0424', '0424', 'صينية بجدار قفل ذاتي', 'Tray with self-locking wall', function (p) { return K.trayLock(p, 0); }],
    ['b6_0425', '0425', 'صينية جدار مزدوج وأقفال', 'Tray with double walls and locks', 'b2_tray_dbl'],
    ['b6_0428', '0428', 'صينية بقفل قدم + غطاء', 'Tray with foot-lock and hinged lid', function (p) { return K.trayLock(p, 1); }],
    ['b6_0431', '0431', 'صينية عرض', 'Display tray box', 'tray_low'],
    ['b6_0433', '0433', 'علبة عرض', 'Display box', 'b3_disp_header'],
    ['b6_0435', '0435', 'صينية بجدار قفل ذاتي', 'Tray with self-locking wall', function (p) { return K.trayLock(p, 0); }],
    ['b6_0436', '0436', 'صينية كرتون قابلة للتكديس', 'Stackable corrugated tray', 'b2_tray_dbl'],
    ['b6_0436b', '0436.2', 'صينية عرض', 'Display tray box (0436.2)', 'b2_tray_lowhand'],
    ['b6_0443', '0443', 'تاك أمامي بدون غراء (تقديري)', 'Unglued tuck to front (built as tuck)', 'tuck'],
    ['b6_0444', '0444', 'تاك خلفي بدون غراء (تقديري)', 'Unglued tuck to back (built as reverse tuck)', 'rte'],
    ['b6_0447', '0447', 'صينية بلسانات تاك', 'Tray with tuck flaps', function (p) { return opf(p, 0, 1); }],
    ['b6_0450', '0450', 'صينية 4 أركان قابلة للطي', 'Foldable 4-corner tray', 'tray'],
    ['b6_0451', '0451', 'صينية جانبية بجدار قابل للطي', 'Side slotted tray with folding wall', 'b2_tray_dbl'],
    ['b6_0452', '0452', 'صينية سلوتد جانبي', 'Side slotted tray', 'hsc'],
    ['b6_0453', '0453', 'صينية سلوتد عادية', 'Regular slotted tray', 'hsc'],
    ['b6_0454', '0454', 'صينية سلوتد جدار مزدوج', 'Regular slotted tray, double walls', 'hd_hsc'],
    ['b6_0455', '0455', 'صينية سلوتد جدار مزدوج', 'Regular slotted tray, double walls', 'hd_hsc'],
    ['b6_0457', '0457', 'صينية قفل ذاتي', 'Self-locking tray', function (p) { return K.trayLock(p, 0); }],
    ['b6_0458', '0458', 'علبة بدون لسانات', 'Regular box without flaps', 'c_open_open'],
    ['b6_0460', '0460', 'صينية عرض بجدار عالي', 'Display tray with high wall', 'b3_disp_header'],
    ['b6_0470', '0470', 'صينية رول إند + تاك علوي', 'Roll end tray, tuck top, interior bottom flaps', 'mailer'],
    ['b6_0471', '0471', 'ميلر قلاب مضلع (تقديري)', 'Flip-top polygonal mailer', 'b5_f0412'],
    ['b6_0472', '0472', 'صينية قفل ذاتي بأجنحة قاع داخلية', 'Self-locking tray, interior bottom flaps', function (p) { return K.trayLock(p, 0); }],
    ['b6_0473', '0473', 'فولدر بنهايات غاطسة (تقديري)', 'Recessed end folder', function (p) { return opf(p, 1); }],
    ['b6_0480', '0480', 'صينية سلوتد بفلانج', 'Slotted tray with flange', 'hsc'],
    ['b6_0501', '0501', 'علبة منزلقة (L x W x H)', 'Slide type box (LWH)', 'b4_drawer'],
    ['b6_0503', '0503', 'علبة منزلقة (W x H x L)', 'Slide type box (WHL)', 'b4_drawer'],
    ['b6_0700', '0700', 'حاوية أوتو لوك (أعلى مفتوح)', 'Open container, auto-lock bottom', 'c_crash_open'],
    ['b6_0701', '0701', 'RSC + قاع أوتو لوك', 'RSC with auto-lock bottom', 'c_slot_crash'],
    ['b6_0703', '0703', 'غطاء تراب كامل + قاع أوتو لوك', 'Full overlap top, auto-lock bottom', 'c_full_crash'],
    ['b6_0712', '0712', 'غطاء مركزي + كراش لوك', 'Center special top, crash lock', 'c_slot_crash'],
    ['b6_0715', '0715', 'علبة 6 خلايا بغطاء عادي', 'Six cells container, regular top', 'b5_f0207'],
    ['b6_0716', '0716', 'علبة عرض بخليتين', 'Two cells display box', 'b3_disp_header'],
    ['b6_0770', '0770', 'صينية جانب مفتوح', 'Open sided tray', 'tray_low'],
    ['b6_0801', '0801', 'علبة عرض قابلة للطي', 'Folding display box', 'b3_disp_header'],
    ['b6_0802', '0802', 'علبة عرض كرتون', 'Cardboard display box', 'b3_disp_hand'],
    ['b6_0804', '0804', 'علبة عرض', 'Display box', 'b3_disp_scoop'],
    ['b6_0808', '0808', 'علبة عرض كرتون', 'Cardboard display box', 'b3_disp_header'],
    ['b6_0885', '0885', 'علبة قلاب بسوستة (تقديري)', 'Flip-top zipper box (built as hinged-lid shipper)', 'b5_f0412'],
    ['b6_0914', '0914', 'ليز أفقي', 'Full overlap horizontal liner', 'sleeve'],
    ['b6_0930', '0930', 'فاصل 4 خلايا', '4-cell partition', 'b2_ins_2x2'],
    ['b6_0938', '0938', 'فاصل بالطي', 'Fold the divider', 'b2_ins_u'],
    ['b6_0955', '0955', 'حشوة امتصاص صدمات (تقديري)', 'Buffer insert', 'b2_ins_u'],
    ['b6_0960', '0960', 'ستاند عرض 3 خطوات (تقديري)', '3-step display stand', 'b5_f0840']
  ];
  var X = {};
  T.forEach(function (t) { var b = t[4]; X[t[0]] = typeof b === 'function' ? b : function (p) { return base(p, b); }; });
  G.build = function (p) { var f = p && X[p.type]; return f ? f(p) : prev(p); };
  var items = T.map(function (t) { var tag = /\(built as/.test(t[3]) ? '' : ''; return [t[0], 'FEFCO ' + t[1] + ' - ' + t[2], 'FEFCO ' + t[1] + ' ' + t[3] + (typeof t[4] === 'string' && !/built as/.test(t[3]) ? ' [built as ' + t[4] + ']' : '')]; });
  G.CATALOG.push({ ar: 'FEFCO كل الأكواد (دفعة 6 - بعضها تقديري: بروفة ورق)', en: 'FEFCO full code list (batch 6)', items: items });
  G.STYLES = G.STYLES.concat(Object.keys(X));
})(this);
