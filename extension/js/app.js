/* FV Pack Studio - panel logic (original code). */
(function () {
  var T = {
    ar: {
      title: 'استوديو الباكيدج', subtitle: 'داي كت • علامات • مونتاج • فحص • 3D',
      tab_dieline: 'داي كت', tab_marks: 'علامات وبليد', tab_impose: 'مونتاج', tab_align: 'محاذاة ونسخ', tab_pre: 'فحص', tab_3d: 'معاينة 3D', tab_about: 'عن الإضافة',
      tab_prep: 'تجهيز الملف', h_prep: 'تجهيز الملف للطباعة (مونتاج العلب)', d_prep: 'خطوات تجهيز الداي لاين قبل المونتاج. الأدوات دي مكتوبة بدون إليستريتور ومش متجربة جواه: جرّب على نسخة من الملف الأول.', h_p1: '١) فك الملف وتنظيفه', d_p1: 'فك الماسكات والجروبات والكومباوند. التنظيف يحفظ نسخة أصلية مقفولة ومخفية ثم يمسح النصوص والأرقام (وحروف محولة لأوتلاين صغيرة) من الشغل.', b_p1: 'فك الكل (Release All)', b_p2: 'نضّف الداي لاين', h_p3: '٢) ضبط الأرت بورد على الداي لاين', f_pmg: 'هامش (مم)', b_p3: 'اضبط الأرت بورد', h_p4: '٣) بليد تلقائي (شكل بزوايا دائرية)', d_p4: 'يرسم شكل حول الداي لاين بزيادة 1 سم (نص سم لكل جهة) بحواف Round join. حدد الشكل الخارجي أو اتركه لاختيار أكبر مسار مقفول.', f_pbl: 'الزيادة الكلية (مم)', b_p4: 'ارسم البليد', h_p5: '٤) فحص المنطقة الآمنة', d_p5: 'يعلّم بمستطيل أحمر أي عنصر أقرب من المسافة دي لخطوط القص والثني. حدد العناصر أو اتركها لكل النصوص.', f_psf: 'المسافة الآمنة (مم)', b_p5: 'افحص', h_p6: '٥) الأسود 100K أوفربرنت', d_p6: 'يحوّل الأسود الداكن إلى K100 صافي ويفعّل الأوفربرنت (على التحديد أو المستند).', b_p6: 'أسود K100 أوفربرنت', h_p7: '٦) وش الطباعة والطبقات', d_p7: 'ملاحظة وش الطباعة لا تُطبع، وقالب طبقات: Client / Montage / Die-cut.', b_p7: 'اكتب ملاحظة وش الطباعة', b_p8: 'قالب الطبقات', h_p9: '٧) مونتاج (ستيب آند ريبيت)', d_p9: 'حدد التصميم + الداي لاين ثم كرّره في أرت بورد جديد. رأس لرأس / ذيل لذيل بيقلب كل صف أو عمود 180 درجة.', f_pc: 'أعمدة', f_pr: 'صفوف', f_pgx: 'فراغ أفقي (مم)', f_pgy: 'فراغ رأسي (مم)', f_pmode: 'الاتجاه', o_hh: 'رأس لرأس (كل صف تاني مقلوب)', o_tt: 'ذيل لذيل (كل عمود تاني مقلوب)', o_nn: 'بدون قلب', b_p9: 'اعمل المونتاج', d_ptest: 'غير متجرب داخل إليستريتور: راجع النتيجة قبل الإرسال للمطبعة.', r_pdone: 'تم. ', r_pfit: 'الأرت بورد (مم): ', r_pbad: 'عناصر قريبة من القص: ', r_pok: 'عناصر تم فحصها: ', r_pmont: 'عدد النسخ: ', w_none: '',
      h_win: 'نافذة (على أي علبة)', f_win: 'شكل النافذة', wn_none: 'بدون نافذة', wn_rect: 'مستطيل', wn_round: 'مستطيل بزوايا دائرية', wn_oval: 'بيضاوي', wn_circle: 'دائرة', wn_arch: 'قوس', wn_hex: 'سداسي', wn_diamond: 'معين', wn_heart: 'قلب', wn_star: 'نجمة', wn_house: 'بيت', wn_cross: 'صليب', f_winw: 'عرض النافذة %', f_winh: 'ارتفاع النافذة %', f_winx: 'إزاحة أفقية %', f_winy: 'إزاحة رأسية %', d_win: 'تُقص النافذة في أكبر وش للعلبة (حد أدنى 8 مم من الحواف) ومعاها مقاس الفيلم (+5 مم كل جهة). لو العلبة أصلاً بنافذة هتتعمل نافذة تانية.', w_winnone: 'لم أجد وش مناسب للنافذة', info_l: 'طول القص: ', info_c: ' | طول الثني: ', info_a: ' | مساحة الفرخ مم: ',
      h_parts: 'الأجزاء: أعلى وأسفل مستقلين', d_parts: 'اختار تقفيلة الأعلى والأسفل لوحدها على جسم العلبة الكرتون (الطول/العرض/الارتفاع). "تلقائي" = زي النوع المختار. القيم التقديرية غير مجربة في إليستريتور.', f_top: 'الأعلى', f_bot: 'الأسفل', f_hand: 'فتحات يد (RSC/HSC/FOL)', f_sw: 'طول الفتحة (مم)', pt_std: 'تلقائي (حسب النوع)', pt_tuck: 'تاك', pt_rte: 'تاك عكسي', pt_round: 'لسان مدوّر', pt_notch: 'فتحة إبهام', pt_hang: 'لسان تعليق', pt_crash: 'أوتو لوك (كراش)', pt_buckle: 'كباسة', pt_slot: 'ألسنة RSC', pt_full: 'ألسنة كاملة', pt_open: 'مفتوح', pt_flip: 'غطاء قلاب', pt_arc: 'قوس', pt_house: 'بيت', pt_ovl: 'تداخل', 
      h_edge: 'حواف الميلر (علبة الشحن)', d_edge: 'يعمل على علبة الشحن (Mailer) فقط: فتحة إبهام، لسان قفل، أو مقبض. تقديري وغير مجرب في إليستريتور.', f_edge: 'نوع الحافة', ed_std: 'عادي', ed_thumb: 'فتحة إبهام', ed_tab: 'لسان قفل', ed_handle: 'مقبض', ed_tear: 'شريط تمزيق', f_ka: 'نصف قطر الفتحة', f_sw1: 'عرض لسان القفل', f_sw5: 'طول فتحة المقبض', f_tr1: 'عرض فتحة المقبض',
      tab_tools: 'أدوات', tab_mine: 'سكاكيني', f_mat: 'الخامة', mat_white: 'كرتون أبيض مطفي', mat_kraft: 'كرافت مموج', mat_gloss: 'أبيض لامع (سيلوفان)', b_anim: 'طي / فرد تلقائي', o_fol: 'FEFCO 0203 تداخل كامل (FOL)', o_hsc: 'FEFCO 0200 نصف مفتوحة (HSC)', o_rte: 'تاك إند عكسي (Reverse tuck)', o_sleeve: 'غلاف مفتوح (Sleeve)',
      f_thick: 'سمك الكرتون (مم)', f_margin2: 'هامش لوحة العمل (مم)', f_fold: 'نسبة الطي', f_dmargin: 'هامش لوحة الداي كت في الصورة (مم)', b_wrap: 'لُف التصميم على العلبة تلقائياً', b_fit: 'ملء الإطار',
      h_tools: 'أدوات الطباعة المتقدمة', h_tag: 'تعيين خطوط قص وكسر', d_tag: 'حدّد خطوط داي كت موجودة واضغط: تتحول إلى لون سبوت Cut أو Crease وتُنقل إلى طبقتها الخاصة.', b_tagcut: 'عيّن كقص', b_tagcrease: 'عيّن ككسر',
      h_dxfin: 'استيراد داي كت DXF', d_dxfin: 'يقرأ LINE وLWPOLYLINE من ملف DXF. الطبقات التي يحتوي اسمها على crease أو fold أو score أو perf تُعتبر خطوط كسر، والباقي قص. يقرأ أيضاً ARC وCIRCLE وSPLINE والأقواس في الخطوط المتعددة، ويراعي وحدة الملف.', b_dxfin: 'اختر ملف DXF...',
      h_bar: 'باركود EAN-13', f_code: 'الرقم (12 أو 13)', f_mod: 'عرض الموديول (مم)', f_bh: 'الارتفاع (مم)', b_bar: 'ارسم الباركود',
      h_var: 'نسخ متغيرة من CSV', d_var: 'حدّد التصميم. اكتب في النصوص {{name}} (اسم العمود بحروف إنجليزية) وسيُستبدل بقيم كل صف من الـ CSV، مع نسخة لكل صف. السطر الأول = أسماء الأعمدة.', f_gapv: 'المسافة بين النسخ (مم)', b_csv: 'اختر ملف CSV...', b_var: 'أنشئ النسخ',
      h_trap: 'ترابينج أساسي وأوفربرنت الأسود', d_trap: 'يضيف حداً بأوفربرنت بنفس لون التعبئة (تضخيم منتظم) إلى العناصر المحددة. هذا ليس ترابينج آلياً، راجع المطبعة. زر الأسود يطبّق الأوفربرنت على الأسود النقي في المستند كله.', f_trapw: 'التضخيم (مم)', b_trap: 'طبّق الترابينج', b_blackover: 'أوفربرنت لكل الأسود K100',
      h_inks: 'الأحبار (Inks)', b_inks: 'اعرض الأحبار', b_conv: 'حوّل لـ CMYK',
      s_badean: 'رقم EAN غير صحيح (رقم الاختيار لا يطابق).', s_baddxf: 'لم أجد خطوط في ملف DXF.', s_nocsv: 'اكتب CSV: سطر العناوين ثم الصفوف.',
      r_tag: 'تم تعيين: ', r_bar: 'تم رسم الباركود: ', r_var: 'نسخ مضافة: ', r_trap: 'عناصر بتضخيم: ', r_bo: 'تم تعديل: ', r_dxf: 'تم الاستيراد: ',
      p3_none: 'لا توجد صورة. اضغط «لُف التصميم» بعد رسم الداي كت.', p3_wrapped: 'تم لف التصميم.',
      h_dieline: 'مولّد الداي كت', d_dieline: 'ارسم ملف داي كت لعلبة بأبعادك. القص والكسر بألوان سبوت (Cut / Crease) على طبقات منفصلة وأوفربرنت.',
      f_type: 'نوع العلبة', o_rsc: 'FEFCO 0201 كرتونة مموجة RSC', o_tuck: 'تاك إند مستقيم (Straight tuck)',
      f_L: 'الطول (مم)', f_W: 'العرض (مم)', f_H: 'الارتفاع (مم)', f_glue: 'لسان اللزق', f_slot: 'عرض الشق', f_tuck: 'لسان الإدخال',
      f_newdoc: 'افتح مستند جديد بحجم الداي كت', fit_label: 'عدد القطع على الفرخ (سم، تقريبي بدون تعشيق، مع 1 سم مسكة): ', w_dims: 'الأبعاد صغيرة جداً', w_glue: 'لسان اللزق اتقلّص لمقاس العلبة', w_slot: 'عرض الشق اتقلّص', w_taper: 'القطر العلوي = السفلي، رسمت غلاف مستقيم', f_dims: 'اطبع المقاسات على الداي كت (طبقة منفصلة)',  b_dieline: 'ارسم الداي كت في إليستريتور',
      h_marks: 'علامات الطباعة', d_marks: 'علامات قص وتسجيل وشريط ألوان CMYK وسطر معلومات. على المقاس النهائي (Trim) للمستند أو للعنصر المحدد.',
      f_source: 'المقاس النهائي من', o_artboard: 'لوحة العمل', o_selection: 'العناصر المحددة',
      f_off: 'بُعد العلامة (مم)', f_len: 'طول العلامة (مم)', f_bleed: 'البليد (مم)',
      f_reg: 'علامات تسجيل (Registration)', f_bar: 'شريط ألوان CMYK', f_info: 'سطر اسم الملف والتاريخ', f_fit: 'كبّر لوحة العمل لتشمل العلامات',
      b_marks: 'ارسم العلامات',
      h_bleed: 'البليد', f_blguide: 'ارسم صندوق البليد (دليل ماجنتا)', f_blcover: 'كبّر العنصر المحدد ليملأ البليد', b_bleed: 'طبّق البليد',
      h_impose: 'مونتاج على الفرخ', d_impose: 'يكرّر العنصر المحدد على فرخ جديد بأقصى عدد ممكن، مع تدوير تلقائي وحساب نسبة الهالك.',
      f_sheetW: 'عرض الفرخ (مم)', f_sheetH: 'طول الفرخ (مم)', f_margin: 'الهامش (مم)', f_gutter: 'المسافة بين القطع (مم)',
      f_autorot: 'دوّر القطعة تلقائياً إذا زاد العدد', f_cellmarks: 'علامات قص لكل قطعة', b_impose: 'نفّذ المونتاج',
      h_align: 'محاذاة وتوزيع', d_align: 'محاذاة العناصر المحددة على بعضها أو على لوحة العمل، وتوزيع بمسافات متساوية.', f_alignto: 'حاذي على',
      f_gap: 'المسافة (مم)', b_disth: 'وزّع أفقي', b_distv: 'وزّع رأسي',
      h_grid: 'نسخ بشبكة', f_nx: 'عدد الأعمدة', f_ny: 'عدد الصفوف', f_gapx: 'مسافة أفقية (مم)', f_gapy: 'مسافة رأسية (مم)', b_grid: 'انسخ بالشبكة',
      h_pre: 'فحص قبل الطباعة', d_pre: 'يفحص المستند: RGB، الخطوط الرفيعة، الأبيض بأوفربرنت، الروابط المفقودة، النصوص الصغيرة، والنصوص غير المحوّلة إلى منحنيات.', b_pre: 'افحص المستند',
      h_3d: 'معاينة علبة 3D بالطي', d_3d: 'العلبة بأبعاد تبويب الداي كت، تنطوي من الفرخ المفرود. اسحب للتدوير، Shift+سحب للتحريك، العجلة للتكبير. «لُف التصميم» يصدّر لوحة العمل (بدون طبقات الداي كت والعلامات) ويوزعها على الأوجه.',
      f_face: 'الوجه', o_all: 'كل الأوجه', o_front: 'أمامي', o_back: 'خلفي', o_left: 'يسار', o_right: 'يمين', o_top: 'علوي', o_bottom: 'سفلي',
      f_color: 'لون العلبة', b_artboard: 'استخدم لوحة العمل الحالية', b_file: 'اختر صورة...', b_reset: 'إعادة', b_spin: 'دوران',
      h_about: 'عن الإضافة',
      a_text: 'FV Pack Studio إضافة أصلية لإليستريتور لتجهيز العبوات والمطبوعات: ملفات الداي كت، علامات الطباعة، المونتاج، الفحص، ومعاينة 3D. الواجهة بالعربي والإنجليزي.',
      a_note: 'النسخة 1.2 لم تُجرَّب داخل إليستريتور حتى الآن. جرّب على ملف نسخة وأبلغنا بأي خطأ.',
      s_nodoc: 'افتح مستنداً في إليستريتور أولاً.', s_nosel: 'حدّد عنصراً أو أكثر أولاً.', s_need3: 'التوزيع يحتاج 3 عناصر على الأقل.', s_toobig: 'القطعة أكبر من الفرخ.', s_toomany: 'عدد النسخ كبير جداً.',
      s_done: 'تم.', s_err: 'خطأ: ', s_mock: 'وضع المعاينة: لا يوجد إليستريتور متصل.',
      r_dieline: 'تم رسم الداي كت: قص / كسر = ', r_marks: 'تم رسم العلامات: ', r_impose: 'المونتاج: ', r_grid: 'نسخ مضافة: ',
      pf_rgbdoc: 'المستند RGB. حوّله إلى CMYK (File > Document Color Mode).', pf_rgbobj: 'عناصر بألوان RGB: ', pf_thin: 'خطوط أرفع من 0.25 نقطة: ', pf_whiteover: 'أبيض بأوفربرنت (سيختفي): ',
      pf_missing: 'صور مرتبطة مفقودة: ', pf_linked: 'صور مرتبطة (تأكد من إرفاقها): ', pf_live: 'إطارات نص حي (حوّل لـ Outlines قبل الإرسال): ', pf_tinytext: 'نص أصغر من 5 نقاط: ',
      pf_multi: 'عدد لوحات العمل: ', pf_nocut: 'لا يوجد لون سبوت باسم Cut في المستند.', pf_capped: 'عناصر لم تُفحص (تجاوزت الحد): ', s_protected: 'لا يمكن تحويل ألوان Cut وCrease والتسجيل.', s_nosize: 'العناصر المحددة بلا مساحة.', s_nohost: 'لم يُحمَّل سكربت إليستريتور (host.jsx). تحقق من التثبيت ومن PlayerDebugMode.', pf_clean: 'لا توجد مشاكل ظاهرة.',
      sz_label: 'العلبة: ', save_svg: 'حفظ SVG', save_dxf: 'حفظ DXF', loaded: 'تم تحميل الصورة.', total: 'الإجمالي: ', est: 'تقدير: '
    },
    en: {
      title: 'FV Pack Studio', subtitle: 'Dieline • Marks • Imposition • Preflight • 3D',
      tab_dieline: 'Dieline', tab_marks: 'Marks & Bleed', tab_impose: 'Imposition', tab_align: 'Align & Copy', tab_pre: 'Preflight', tab_3d: '3D Preview', tab_about: 'About',
      tab_prep: 'File prep', h_prep: 'File prep for print (box montage)', d_prep: 'Steps to prepare a dieline before montage. Written without Illustrator access and untested inside it: try on a copy of the file first.', h_p1: '1) Release and clean', d_p1: 'Release clipping masks, groups and compound paths. Clean saves a hidden locked original copy, then deletes text and numbers (and small outlined glyphs) from the working layers.', b_p1: 'Release All', b_p2: 'Clean dieline', h_p3: '2) Fit artboard to dieline', f_pmg: 'Margin (mm)', b_p3: 'Fit artboard', h_p4: '3) Auto bleed (round-join shape)', d_p4: 'Draws a shape around the dieline, 1 cm larger (0.5 cm per side) with round joins. Select the outer shape, or leave empty to use the largest closed path.', f_pbl: 'Total growth (mm)', b_p4: 'Draw bleed', h_p5: '4) Safe-area check', d_p5: 'Marks with a red box any object closer than this to cut or crease lines. Select objects, or leave empty to check all text.', f_psf: 'Safe distance (mm)', b_p5: 'Check', h_p6: '5) Black 100K overprint', d_p6: 'Turns dark black into pure K100 and turns on overprint (selection or whole document).', b_p6: 'K100 black overprint', h_p7: '6) Print-side note and layers', d_p7: 'A non-printing print-side note, and a Client / Montage / Die-cut layer template.', b_p7: 'Add print-side note', b_p8: 'Layer template', h_p9: '7) Montage (step and repeat)', d_p9: 'Select the design + dieline and repeat it on a new artboard. Head-to-head / tail-to-tail turns every other row / column 180 degrees.', f_pc: 'Columns', f_pr: 'Rows', f_pgx: 'Gap X (mm)', f_pgy: 'Gap Y (mm)', f_pmode: 'Orientation', o_hh: 'Head to head (every other row turned)', o_tt: 'Tail to tail (every other column turned)', o_nn: 'No rotation', b_p9: 'Build montage', d_ptest: 'Untested inside Illustrator: check the result before sending to the printer.', r_pdone: 'Done. ', r_pfit: 'Artboard (mm): ', r_pbad: 'Objects too close to cuts: ', r_pok: 'Objects checked: ', r_pmont: 'Copies: ', w_none: '',
      h_win: 'Window (on any box)', f_win: 'Window shape', wn_none: 'No window', wn_rect: 'Rectangle', wn_round: 'Rounded rectangle', wn_oval: 'Oval', wn_circle: 'Circle', wn_arch: 'Arch', wn_hex: 'Hexagon', wn_diamond: 'Diamond', wn_heart: 'Heart', wn_star: 'Star', wn_house: 'House', wn_cross: 'Cross', f_winw: 'Window width %', f_winh: 'Window height %', f_winx: 'Offset X %', f_winy: 'Offset Y %', d_win: 'The window is cut in the largest face of the box (8 mm minimum from the edges) with the film patch size (+5 mm per side). On a style that already has a window you get a second one.', w_winnone: 'No suitable face found for the window', info_l: 'Cut length: ', info_c: ' | Crease length: ', info_a: ' | Sheet mm: ',
      h_parts: 'Parts: independent Top and Bottom', d_parts: 'Pick the top and bottom closure separately on the carton body (L/W/H). Default = as the selected style. Estimated geometry, untested in Illustrator.', f_top: 'Top', f_bot: 'Bottom', f_hand: 'Hand holes (RSC/HSC/FOL)', f_sw: 'Slot length (mm)', pt_std: 'Default (by style)', pt_tuck: 'Tuck', pt_rte: 'Reverse tuck', pt_round: 'Round tongue', pt_notch: 'Thumb notch', pt_hang: 'Hang tab', pt_crash: 'Auto-lock (crash)', pt_buckle: 'Buckle', pt_slot: 'Slotted flaps', pt_full: 'Full flaps', pt_open: 'Open', pt_flip: 'Flip lid', pt_arc: 'Arc', pt_house: 'House', pt_ovl: 'Overlap', 
      h_edge: 'Mailer edge styles', d_edge: 'Works on the Mailer box only: thumb notch, tab lock or handle. Estimated, untested in Illustrator.', f_edge: 'Edge style', ed_std: 'Standard', ed_thumb: 'Thumb notch', ed_tab: 'Tab lock', ed_handle: 'Handle', ed_tear: 'Tear strip', f_ka: 'Notch radius', f_sw1: 'Lock tab width', f_sw5: 'Handle slot length', f_tr1: 'Handle slot width',
      tab_tools: 'Tools', tab_mine: 'My dielines', f_mat: 'Material', mat_white: 'White board (matte)', mat_kraft: 'Kraft corrugated', mat_gloss: 'White gloss (laminated)', b_anim: 'Fold / unfold animation', o_fol: 'FEFCO 0203 full overlap (FOL)', o_hsc: 'FEFCO 0200 half slotted (HSC)', o_rte: 'Reverse tuck end', o_sleeve: 'Open sleeve',
      f_thick: 'Board thickness (mm)', f_margin2: 'Artboard margin (mm)', f_fold: 'Fold amount', f_dmargin: 'Dieline margin in the image (mm)', b_wrap: 'Wrap artwork on the box automatically', b_fit: 'Fit in window',
      h_tools: 'Advanced print tools', h_tag: 'Tag cut and crease lines', d_tag: 'Select existing dieline paths and click: they become Cut or Crease spot colors on their own layer .', b_tagcut: 'Tag as cut', b_tagcrease: 'Tag as crease',
      h_dxfin: 'Import DXF dieline', d_dxfin: 'Reads LINE and LWPOLYLINE entities. Layers named crease/fold/score become creases, the rest cuts.', b_dxfin: 'Choose DXF file...',
      h_bar: 'EAN-13 barcode', f_code: 'Number (12 or 13)', f_mod: 'Module width (mm)', f_bh: 'Height (mm)', b_bar: 'Draw barcode',
      h_var: 'CSV variants', d_var: 'Select the artwork. Put {{column_name}} in text and it is replaced with each CSV row, one copy per row. First line = column names.', f_gapv: 'Gap between copies (mm)', b_csv: 'Choose CSV file...', b_var: 'Make variants',
      h_trap: 'Basic trapping and black overprint', d_trap: 'Adds an overprinting stroke in the fill color (spread) to the selection. Pure black: overprint for the whole document.', f_trapw: 'Spread (mm)', b_trap: 'Apply trap', b_blackover: 'Overprint all K100 black',
      h_inks: 'Inks', b_inks: 'List inks', b_conv: 'Convert to CMYK',
      s_badean: 'Invalid EAN number (check digit does not match).', s_baddxf: 'No lines found in the DXF file.', s_nocsv: 'Enter CSV: header line then rows.',
      r_tag: 'Tagged: ', r_bar: 'Barcode drawn: ', r_var: 'Copies made: ', r_trap: 'Objects trapped: ', r_bo: 'Changed: ', r_dxf: 'Imported: ',
      p3_none: 'No image yet. Click Wrap after drawing the dieline.', p3_wrapped: 'Artwork wrapped.',
      h_dieline: 'Dieline generator', d_dieline: 'Draw a ready dieline for a box with your sizes. Cut and Crease use spot colors on separate layers with overprint.',
      f_type: 'Box style', o_rsc: 'FEFCO 0201 RSC corrugated', o_tuck: 'Straight tuck end',
      f_L: 'Length (mm)', f_W: 'Width (mm)', f_H: 'Height (mm)', f_glue: 'Glue flap', f_slot: 'Slot width', f_tuck: 'Tuck flap',
      f_newdoc: 'Open a new document sized to the dieline', fit_label: 'Pieces per sheet (cm, rough, no nesting, 1 cm gripper): ', w_dims: 'Dimensions too small', w_glue: 'Glue flap reduced to fit the box', w_slot: 'Slot width reduced', w_taper: 'Top = bottom diameter, drew a straight sleeve', f_dims: 'Show dimensions on the dieline (separate layer)',  b_dieline: 'Draw dieline in Illustrator',
      h_marks: 'Print marks', d_marks: 'Crop marks, registration targets, CMYK color bar and an info line, around the trim of the artboard or selection.',
      f_source: 'Trim size from', o_artboard: 'Artboard', o_selection: 'Selection',
      f_off: 'Mark offset (mm)', f_len: 'Mark length (mm)', f_bleed: 'Bleed (mm)',
      f_reg: 'Registration targets', f_bar: 'CMYK color bar', f_info: 'File name and date line', f_fit: 'Enlarge artboard to fit the marks',
      b_marks: 'Draw marks',
      h_bleed: 'Bleed', f_blguide: 'Draw bleed box (magenta guide)', f_blcover: 'Scale selection to cover the bleed', b_bleed: 'Apply bleed',
      h_impose: 'Sheet imposition', d_impose: 'Step and repeat the selection on a new sheet with maximum count, auto rotation and waste percentage.',
      f_sheetW: 'Sheet width (mm)', f_sheetH: 'Sheet height (mm)', f_margin: 'Margin (mm)', f_gutter: 'Gutter (mm)',
      f_autorot: 'Auto-rotate if it fits more', f_cellmarks: 'Crop marks per piece', b_impose: 'Impose',
      h_align: 'Align & distribute', d_align: 'Align the selection to itself or to the artboard and distribute with equal gaps.', f_alignto: 'Align to',
      f_gap: 'Gap (mm)', b_disth: 'Distribute H', b_distv: 'Distribute V',
      h_grid: 'Grid duplicate', f_nx: 'Columns', f_ny: 'Rows', f_gapx: 'Horizontal gap (mm)', f_gapy: 'Vertical gap (mm)', b_grid: 'Duplicate in grid',
      h_pre: 'Preflight', d_pre: 'Checks the document: RGB, hairlines, white overprint, missing links, tiny text, live text.', b_pre: 'Check document',
      h_3d: '3D box preview with folding', d_3d: 'The box uses the Dieline tab sizes and folds up from the flat sheet. Drag to rotate, Shift+drag to pan, wheel to zoom. Wrap takes the artboard image and maps it onto the faces.',
      f_face: 'Face', o_all: 'All faces', o_front: 'Front', o_back: 'Back', o_left: 'Left', o_right: 'Right', o_top: 'Top', o_bottom: 'Bottom',
      f_color: 'Box color', b_artboard: 'Use current artboard', b_file: 'Choose image...', b_reset: 'Reset', b_spin: 'Spin',
      h_about: 'About',
      a_text: 'FV Pack Studio is an original Illustrator extension for packaging and print prep: dielines, print marks, imposition, preflight and 3D preview. Arabic and English interface.',
      a_note: 'Version 1.2 has not been run inside Illustrator yet. Try it on a copy of a file and report any error.',
      s_nodoc: 'Open a document in Illustrator first.', s_nosel: 'Select one or more objects first.', s_need3: 'Distribute needs at least 3 objects.', s_toobig: 'The piece is larger than the sheet.', s_toomany: 'Too many copies.',
      s_done: 'Done.', s_err: 'Error: ', s_mock: 'Preview mode: Illustrator is not connected.',
      r_dieline: 'Dieline drawn: cuts / creases = ', r_marks: 'Marks drawn: ', r_impose: 'Imposition: ', r_grid: 'Copies added: ',
      pf_rgbdoc: 'Document is RGB. Convert to CMYK (File > Document Color Mode).', pf_rgbobj: 'Objects with RGB colors: ', pf_thin: 'Strokes thinner than 0.25 pt: ', pf_whiteover: 'White set to overprint (will vanish): ',
      pf_missing: 'Missing linked images: ', pf_linked: 'Linked images (make sure they are included): ', pf_live: 'Live text frames (outline before sending): ', pf_tinytext: 'Text smaller than 5 pt: ',
      pf_multi: 'Artboards: ', pf_nocut: 'No spot color named Cut in this document.', pf_capped: 'Objects not checked (over the scan limit): ', s_protected: 'Cut, Crease and Registration cannot be converted.', s_nosize: 'The selection has no area.', s_nohost: 'The Illustrator host script (host.jsx) did not load. Check the install and PlayerDebugMode.', pf_clean: 'No obvious problems.',
      sz_label: 'Box: ', save_svg: 'Save SVG', save_dxf: 'Save DXF', loaded: 'Image loaded.', total: 'Total: ', est: 'Estimate: '
    }
  };
  var lang = 'ar', $ = function (id) { return document.getElementById(id); };
  var TABS = [['dieline', 'tab_dieline'], ['marks', 'tab_marks'], ['impose', 'tab_impose'], ['align', 'tab_align'], ['pre', 'tab_pre'], ['3d', 'tab_3d'], ['mine', 'tab_mine'], ['tools', 'tab_tools'], ['prep', 'tab_prep'], ['about', 'tab_about']];
  var FEATS = {
    ar: ['6 أنواع علب (FEFCO 0200/0201/0203، تاك إند مستقيم وعكسي، غلاف) مع تعويض سمك الكرتون', 'معاينة 3D تنطوي من الفرخ المفرود وتلف تصميمك تلقائياً على الأوجه', 'استيراد DXF، تعيين خطوط القص والكسر، باركود EAN-13، نسخ متغيرة من CSV', 'ترابينج أساسي، أوفربرنت الأسود، إدارة الأحبار', 'علامات قص وتسجيل وشريط ألوان وبليد', 'مونتاج تلقائي على الفرخ مع تدوير وحساب الهالك', 'محاذاة وتوزيع ونسخ بشبكة', 'فحص قبل الطباعة (RGB، خطوط رفيعة، أوفربرنت، روابط، نصوص)', 'معاينة 3D للعلبة بتصميمك', 'تصدير الداي كت SVG وDXF', 'واجهة عربي/إنجليزي'],
    en: ['6 box styles (FEFCO 0200/0201/0203, straight and reverse tuck, sleeve) with board thickness compensation', '3D preview that folds up from the flat sheet and wraps your artwork on the faces automatically', 'DXF import, tag cut/crease lines, EAN-13 barcode, CSV variants', 'Basic trapping, black overprint, ink manager', 'Crop marks, registration, color bar and bleed', 'Automatic sheet imposition with rotation and waste calculation', 'Align, distribute and grid duplicate', 'Preflight (RGB, hairlines, overprint, links, text)', '3D box preview with your artwork', 'Dieline export to SVG and DXF', 'Arabic/English interface']
  };
  var PRESETS = [['50×70', 500, 700], ['70×100', 700, 1000], ['35×50', 350, 500], ['SRA3', 320, 450], ['A3', 297, 420]];
  var hasHost = !!(window.__adobe_cep__ && window.__adobe_cep__.evalScript);
  var T3 = { rx: -22, ry: -30, px: 0, py: 0, zoom: 1, img: null, spin: null, base: '' };

  function iso(x) { return '\u2066' + x + '\u2069'; }
  function t(k) { return T[lang][k] || k; }
  function setStatus(msg, ok) { var s = $('status'); s.className = 'status ' + (ok ? 'ok' : 'err'); s.textContent = msg; if (ok) setTimeout(function () { if (s.textContent === msg) s.className = 'status'; }, 6000); }
  function applyLang() {
    var ph = $('al_gap'); if (ph) ph.placeholder = lang === 'ar' ? 'تلقائي' : 'auto';
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('langBtn').textContent = lang === 'ar' ? 'EN' : 'عربي';
    var els = document.querySelectorAll('[data-i]'); fillTypes();
    for (var i = 0; i < els.length; i++) els[i].textContent = t(els[i].getAttribute('data-i'));
    renderTabs(); renderFeat(); renderAlignBtns(); calcDieline(); calcImpose(); if (window.FVLib) FVLib.render();
    try { localStorage.setItem('fvp_lang', lang); } catch (e) {}
  }
  var cur = 'dieline';
  function renderTabs() {
    var n = $('tabs'); n.innerHTML = '';
    TABS.forEach(function (x) { var b = document.createElement('button'); b.textContent = t(x[1]); b.className = x[0] === cur ? 'on' : ''; b.onclick = function () { show(x[0]); }; n.appendChild(b); });
  }
  var stopSpin = function () {};
  function show(id) {
    stopSpin(); cur = id; TABS.forEach(function (x) { $('t-' + x[0]).className = x[0] === id ? 'on' : ''; }); renderTabs();
    if (id === '3d') build3d();
  }
  function renderFeat() { $('feat').innerHTML = FEATS[lang].map(function (x) { return '<li>' + x + '</li>'; }).join(''); }
  var ALN = [['left', '⇤', 'يسار', 'Left'], ['hcenter', '↔', 'وسط أفقي', 'H center'], ['right', '⇥', 'يمين', 'Right'], ['top', '⤒', 'أعلى', 'Top'], ['vcenter', '↕', 'وسط رأسي', 'V center'], ['bottom', '⤓', 'أسفل', 'Bottom']];
  function renderAlignBtns() {
    var n = $('al_btns'); n.innerHTML = '';
    ALN.forEach(function (a) { var b = document.createElement('button'); b.textContent = a[1] + ' ' + (lang === 'ar' ? a[2] : a[3]); b.onclick = function () { call('FVP_align', { op: a[0], to: $('al_to').value }, function () { setStatus(t('s_done'), true); }); }; n.appendChild(b); });
  }

  /* ---- host bridge ---- */
  var busy = false;
  function call(fn, args, cb) {
    var script = fn + '(' + JSON.stringify(JSON.stringify(args || {})) + ')';
    if (!hasHost) { setStatus(t('s_mock'), false); if (window.FVMock) window.FVMock(fn, args, cb); return; }
    if (busy) return; busy = true;
    var bt = setTimeout(function () { busy = false; }, 60000);
    window.__adobe_cep__.evalScript(script, function (res) {
      busy = false; clearTimeout(bt);
      if (res === 'EvalScript error.') { setStatus(t('s_nohost'), false); return; }
      var r; try { r = JSON.parse(res); } catch (e) { setStatus(t('s_err') + res, false); return; }
      if (r && r.ok === false) {
        var map = { PROTECTED: 's_protected', NOSIZE: 's_nosize', NODOC: 's_nodoc', NOSEL: 's_nosel', NEED3: 's_need3', TOOBIG: 's_toobig', TOOMANY: 's_toomany' };
        setStatus(map[r.error] ? t(map[r.error]) : t('s_err') + r.error + (r.line ? ' (' + r.line + ')' : ''), false); return;
      }
      cb(r);
    });
  }
  function num(id) { return parseFloat($(id).value) || 0; }

  /* ---- dieline ---- */
  function dlParams() { return { type: $('dl_type').value, L: num('dl_L'), W: num('dl_W'), H: num('dl_H'), glue: num('dl_glue'), slot: num('dl_slot'), tuck: num('dl_tuck'), thick: num('dl_thick'), edge: $('dl_edge').value, ka: num('dl_ka'), sw1: num('dl_sw1'), sw1t: 16, sw5: num('dl_sw5'), tr1: num('dl_tr1'), top: $('dl_top').value, bot: $('dl_bot').value, hand: $('dl_hand').checked, sw: num('dl_sw'), win: $('dl_win').value, winW: num('dl_winw'), winH: num('dl_winh'), winX: num('dl_winx'), winY: num('dl_winy') }; }
  function dimsFor(r) {
    var d = [], i, f = function (v) { return Math.round(v * 10) / 10; };
    if (r.dims && r.dims.length) d = r.dims.slice();
    else if (r.xs && r.xs.length === 6) {
      var nm = ['G', 'L', 'W', 'L', 'W'];
      for (i = 0; i < 5; i++) d.push({ a: [r.xs[i], -8], b: [r.xs[i + 1], -8], text: nm[i] + ' ' + f(r.xs[i + 1] - r.xs[i]), side: 'h' });
      d.push({ a: [r.width + 8, r.top], b: [r.width + 8, r.body], text: 'H ' + f(r.body - r.top), side: 'v' });
    }
    d.push({ a: [0, r.height + 16], b: [r.width, r.height + 16], text: f(r.width) + ' x ' + f(r.height) + ' mm', side: 'h' });
    return d;
  }
  function fillTypes() {
    var sel = $('dl_type'), cat = window.FVGeo && FVGeo.CATALOG; if (!sel || !cat) return;
    var v = window.__fvType || sel.value || 'rsc'; sel.innerHTML = '';
    cat.forEach(function (c) {
      var og = document.createElement('optgroup'); og.label = lang === 'ar' ? c.ar : c.en;
      c.items.forEach(function (it) { var o = document.createElement('option'); o.value = it[0]; o.textContent = lang === 'ar' ? it[1] : it[2]; og.appendChild(o); });
      sel.appendChild(og);
    });
    sel.value = v; if (sel.value !== v) sel.selectedIndex = 0;
  }
  var SHEETS = [[700, 1000], [660, 880], [610, 860], [500, 700]];
  function fitCount(w, h, sw, sh) {
    var U = sw, V = sh - 10, gap = 3, best = 0;
    function n(a, b) { return Math.max(0, Math.floor((U + gap) / (a + gap))) * Math.max(0, Math.floor((V + gap) / (b + gap))); }
    best = Math.max(n(w, h), n(h, w)); return best;
  }
  var FKEYS = ['dl_dims', 'dl_new', 'dl_L', 'dl_W', 'dl_H', 'dl_glue', 'dl_slot', 'dl_tuck', 'dl_thick', 'dl_margin', 'dl_win', 'dl_winw', 'dl_winh', 'dl_winx', 'dl_winy', 'dl_top', 'dl_bot', 'dl_hand', 'dl_sw', 'dl_edge', 'dl_ka', 'dl_sw1', 'dl_sw5', 'dl_tr1'];
  function saveSettings() {
    try { var o = { type: $('dl_type').value }; FKEYS.forEach(function (k) { var e = $(k); o[k] = e.type === 'checkbox' ? e.checked : e.value; }); localStorage.setItem('fvp_dl', JSON.stringify(o)); } catch (e) {}
  }
  function loadSettings() {
    try {
      var o = JSON.parse(localStorage.getItem('fvp_dl') || 'null'); if (!o) return;
      FKEYS.forEach(function (k) { var e = $(k); if (!e || !(k in o)) return; if (e.type === 'checkbox') e.checked = !!o[k]; else e.value = o[k]; });
      if (o.type) window.__fvType = o.type;
    } catch (e) {}
  }
  function calcDieline() {
    var p = dlParams(); if (p.L < 1 || p.W < 1 || p.H < 1) return;
    var r = FVGeo.build(p), pad = $("dl_dims").checked ? 26 : 8;
    $('dl_dim').textContent = t('sz_label') + iso(p.L + '×' + p.W + '×' + p.H + '  |  ' + Math.round(r.width) + '×' + Math.round(r.height) + ' mm');
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (-pad) + ' ' + (-pad) + ' ' + (r.width + 2 * pad) + ' ' + (r.height + 2 * pad) + '" preserveAspectRatio="xMidYMid meet">';
    function pl(a, c, d) { return '<polyline fill="none" stroke="' + c + '" stroke-width="0.9"' + (d ? ' stroke-dasharray="4 3"' : '') + ' points="' + a.map(function (q) { return q[0] + ',' + q[1]; }).join(' ') + '"/>'; }
    r.cuts.forEach(function (c) { s += pl(c, '#e0007a'); }); r.creases.forEach(function (c) { s += pl(c, '#00a0e0', 1); });
    if ($('dl_dims').checked) dimsFor(r).forEach(function (d) { s += pl([d.a, d.b], '#777'); s += '<text x="' + ((d.a[0] + d.b[0]) / 2) + '" y="' + ((d.a[1] + d.b[1]) / 2 - 1.5) + '" font-size="' + Math.max(r.width, r.height) / 35 + '" text-anchor="middle" direction="ltr" fill="#444">' + d.text + '</text>'; });
    if ($('dl_info') && FVGeo.info) { var inf = FVGeo.info(r); $('dl_info').textContent = t('info_l') + iso(inf.cut) + t('info_c') + iso(inf.crease) + t('info_a') + iso(inf.w + '×' + inf.h); }
    var fit = SHEETS.map(function (sh) { return (sh[0] / 10) + '×' + (sh[1] / 10) + ': ' + fitCount(r.width, r.height, sh[0], sh[1]); }).join('  |  ');
    if ($('dl_fit')) $('dl_fit').textContent = t('fit_label') + iso(fit);
    if (r.warnings && r.warnings.length) { setStatus(r.warnings.map(function (w) { return t('w_' + w); }).join(' | '), false); window.__fvWarn = 1; } else if (window.__fvWarn) { window.__fvWarn = 0; $('status').className = 'status'; $('status').textContent = ''; }
    $('dl_svg').innerHTML = s + '</svg>';
    return r;
  }
  function exportText(name, text) {
    if (window.cep && window.cep.fs && window.cep.fs.showSaveDialogEx) {
      var r = window.cep.fs.showSaveDialogEx('Save', '', [name.split('.').pop()], name);
      if (r && r.data) { var w = window.cep.fs.writeFile(r.data, text); if (w && w.err) setStatus(t('s_err') + 'write ' + w.err, false); else setStatus(t('s_done'), true); }
    } else { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  }
  function toSVG(r) {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + r.width + 'mm" height="' + r.height + 'mm" viewBox="0 0 ' + r.width + ' ' + r.height + '">';
    function pl(a, c, d) { return '<polyline fill="none" stroke="' + c + '" stroke-width="0.3"' + (d ? ' stroke-dasharray="4 3"' : '') + ' points="' + a.map(function (q) { return q[0] + ',' + q[1]; }).join(' ') + '"/>'; }
    r.cuts.forEach(function (c) { s += pl(c, '#ff00ff'); }); r.creases.forEach(function (c) { s += pl(c, '#00ffff', 1); });
    return s + '</svg>';
  }
  function toDXF(r) {
    var o = ['0', 'SECTION', '2', 'ENTITIES'];
    function pl(a, layer, color) {
      for (var i = 0; i < a.length - 1; i++) o.push('0', 'LINE', '8', layer, '62', String(color), '10', a[i][0].toFixed(3), '20', (r.height - a[i][1]).toFixed(3), '11', a[i + 1][0].toFixed(3), '21', (r.height - a[i + 1][1]).toFixed(3));
    }
    r.cuts.forEach(function (c) { pl(c, 'CUT', 1); }); r.creases.forEach(function (c) { pl(c, 'CREASE', 5); });
    o.push('0', 'ENDSEC', '0', 'EOF'); return o.join('\n');
  }
  function bindDieline() {
    ['dl_dims', 'dl_type', 'dl_L', 'dl_W', 'dl_H', 'dl_glue', 'dl_slot', 'dl_tuck', 'dl_thick', 'dl_win', 'dl_winw', 'dl_winh', 'dl_winx', 'dl_winy', 'dl_top', 'dl_bot', 'dl_hand', 'dl_sw', 'dl_edge', 'dl_ka', 'dl_sw1', 'dl_sw5', 'dl_tr1'].forEach(function (id) { $(id).addEventListener('input', function () { if (id === 'dl_type') window.__fvType = $('dl_type').value; saveSettings(); calcDieline(); T3.img = null; if (cur === '3d') build3d(); }); });
    $('dl_go').onclick = function () {
      var r = FVGeo.build(dlParams()), p = dlParams();
      call('FVP_drawDieline', { width: r.width, height: r.height, margin: num('dl_margin'), cuts: r.cuts, creases: r.creases, dims: $('dl_dims').checked ? dimsFor(r) : [], newDoc: $('dl_new').checked, label: p.type.toUpperCase() + ' ' + p.L + 'x' + p.W + 'x' + p.H + ' mm' },
        function (x) { setStatus(t('r_dieline') + x.cuts + ' / ' + x.creases, true); });
    };
    $('dl_svgb').onclick = function () { exportText('dieline.svg', toSVG(FVGeo.build(dlParams()))); };
    $('dl_dxfb').onclick = function () { exportText('dieline.dxf', toDXF(FVGeo.build(dlParams()))); };
  }

  /* ---- marks ---- */
  function bindMarks() {
    $('mk_go').onclick = function () {
      call('FVP_marks', { source: $('mk_source').value, off: Math.max(num('mk_off'), num('mk_bleed')), len: num('mk_len'), reg: $('mk_reg').checked, bar: $('mk_bar').checked, info: $('mk_info').checked, fit: $('mk_fit').checked },
        function (x) { setStatus(t('r_marks') + x.marks, true); });
    };
    $('bl_go').onclick = function () { call('FVP_bleed', { bleed: num('mk_bleed'), guide: $('bl_guide').checked, cover: $('bl_cover').checked }, function () { setStatus(t('s_done'), true); }); };
  }

  /* ---- imposition ---- */
  function calcImpose() {
    var p = $('im_presets'); if (!p.children.length) PRESETS.forEach(function (x) { var b = document.createElement('button'); b.textContent = x[0]; b.onclick = function () { $('im_w').value = x[1]; $('im_h').value = x[2]; }; p.appendChild(b); });
  }
  function bindImpose() {
    $('im_go').onclick = function () {
      call('FVP_impose', { sheetW: num('im_w'), sheetH: num('im_h'), margin: num('im_m'), gutter: num('im_g'), rotate: $('im_rot').checked, marks: $('im_marks').checked },
        function (x) { $('im_calc').textContent = x.cols + '×' + x.rows + ' = ' + x.total + (x.rotated ? ' (90°)' : '') + '  |  waste ' + x.waste + '%'; setStatus(t('r_impose') + x.total, true); });
    };
  }

  /* ---- align / grid ---- */
  function bindAlign() {
    $('al_dh').onclick = function () { dist('dist-h'); }; $('al_dv').onclick = function () { dist('dist-v'); };
    function dist(op) { var g = $('al_gap').value; call('FVP_align', { op: op, to: $('al_to').value, gap: g === '' ? null : parseFloat(g) }, function () { setStatus(t('s_done'), true); }); }
    $('gr_go').onclick = function () { call('FVP_grid', { nx: num('gr_nx'), ny: num('gr_ny'), gapX: num('gr_gx'), gapY: num('gr_gy') }, function (x) { setStatus(t('r_grid') + x.copies, true); }); };
  }

  /* ---- preflight ---- */
  function bindPre() {
    $('pf_go').onclick = function () {
      call('FVP_preflight', {}, function (x) {
        $('pf_list').innerHTML = x.issues.map(function (i) { return '<li class="' + i.level + '">' + t('pf_' + i.key) + (i.n !== null && i.n !== undefined ? i.n : '') + '</li>'; }).join('');
      });
    };
  }

  /* ---- 3D (folding, automatic wrapping) ---- */
  function build3d() {
    var p = dlParams(); if (p.L < 1 || p.W < 1 || p.H < 1) return;
    var g = FVGeo.build(p), fold = (parseFloat($('p3_fold').value) || 0) / 100, m = num('p3_margin');
    $('p3_foldv').textContent = Math.round(fold * 100) + '%';
    $('p3_info').textContent = (T3.img ? t('p3_wrapped') : t('p3_none')) + '  |  ' + iso(p.type.toUpperCase() + ' ' + p.L + '×' + p.W + '×' + p.H);
    var flatK = 300 / Math.max(g.width, g.height), boxK = 170 / Math.max(g.Lp, g.Wp, p.H + g.Wp), k = flatK + (boxK - flatK) * fold;
    var byId = {}; g.regions.forEach(function (r) { byId[r.id] = r; });
    var col = $('p3_color').value, box = $('box'); box.innerHTML = '';
    var Wt = g.width + 2 * m, Ht = g.height + 2 * m, ang = fold * 90, els = {}, mat = $('p3_mat') ? $('p3_mat').value : 'white';
    function shadeFor(r) { var b = { right: 0.14, left: 0.24, top: 0.06, bottom: 0.2 }[r.hinge] || 0; if (!r.parent) b = 0; if (/^(LID|SK)/.test(r.id)) b = 0; return b * fold; }
    function overlay(r) {
      var parts = [], sh = shadeFor(r);
      if (sh > 0) parts.push('linear-gradient(rgba(0,0,0,' + sh + '),rgba(0,0,0,' + sh + '))');
      if (mat === 'gloss') parts.push('linear-gradient(115deg,rgba(255,255,255,.5) 0%,rgba(255,255,255,0) 38%,rgba(255,255,255,0) 62%,rgba(255,255,255,.22) 100%)');
      if (mat === 'kraft') parts.push('repeating-linear-gradient(90deg,rgba(60,35,10,.07) 0px,rgba(60,35,10,.07) 1px,rgba(0,0,0,0) 1px,rgba(0,0,0,0) 3px)');
      parts.push('linear-gradient(135deg,rgba(255,255,255,.12),rgba(0,0,0,.08))');
      return parts;
    }
    g.regions.forEach(function (r) {
      var d = document.createElement('div'); d.className = 'rg';
      d.style.width = (r.w * k) + 'px'; d.style.height = (r.h * k) + 'px'; d.style.backgroundColor = col; d.style.transformStyle = 'preserve-3d';
      var ov = overlay(r), sizes = ov.map(function () { return 'auto'; }), poss = ov.map(function () { return '0 0'; }), imgs = ov.slice();
      if (T3.img) {
        imgs.unshift('url("' + T3.img + '")');
        sizes.unshift((Wt / r.w * 100) + '% ' + (Ht / r.h * 100) + '%');
        poss.unshift((Wt - r.w > 0 ? (r.x + m) / (Wt - r.w) * 100 : 0) + '% ' + (Ht - r.h > 0 ? (r.y + m) / (Ht - r.h) * 100 : 0) + '%');
        /* artwork under the shading overlays: image last in the list */
        imgs.push(imgs.shift()); sizes.push(sizes.shift()); poss.push(poss.shift());
      }
      d.style.backgroundImage = imgs.join(','); d.style.backgroundSize = sizes.join(','); d.style.backgroundPosition = poss.join(',');
      if (r.poly) { var cps = 'polygon(' + r.poly.map(function (q) { return q[0] + '% ' + q[1] + '%'; }).join(',') + ')'; d.style.webkitClipPath = cps; d.style.clipPath = cps; }
      els[r.id] = d;
    });
    var root = byId.P1, rootEl = els.P1;
    g.regions.forEach(function (r) {
      var el = els[r.id]; if (!r.parent) return;
      var par = byId[r.parent], pe = els[r.parent];
      if (r.hinge === 'right') { el.style.left = (par.w * k) + 'px'; el.style.top = ((r.y - par.y) * k) + 'px'; el.style.transformOrigin = '0 0'; el.style.transform = 'rotateY(' + (ang * (r.fa || 90) / 90) + 'deg)'; }
      if (r.hinge === 'left') { el.style.left = (-r.w * k) + 'px'; el.style.top = ((r.y - par.y) * k) + 'px'; el.style.transformOrigin = '100% 0'; el.style.transform = 'rotateY(' + (-ang) + 'deg)'; }
      if (r.hinge === 'top') { el.style.left = ((r.x - par.x) * k) + 'px'; el.style.top = (-r.h * k) + 'px'; el.style.transformOrigin = '0 100%'; el.style.transform = 'rotateX(' + ang + 'deg)'; }
      if (r.hinge === 'bottom') { el.style.left = ((r.x - par.x) * k) + 'px'; el.style.top = (par.h * k) + 'px'; el.style.transformOrigin = '0 0'; el.style.transform = 'rotateX(' + (-ang) + 'deg)'; }
      pe.appendChild(el);
    });
    rootEl.style.left = (-root.w * k / 2) + 'px'; rootEl.style.top = (-root.h * k / 2) + 'px';
    var offx = ((g.width / 2) - (root.x + root.w / 2)) * k * (1 - fold), zoff = g.Wp * k * fold / 2;
    box.appendChild(rootEl); T3.base = 'translate3d(' + (-offx) + 'px,0,' + zoff + 'px)'; rot();
  }
  function rot() { $('box').style.transform = 'translate3d(' + T3.px + 'px,' + T3.py + 'px,0) scale(' + T3.zoom + ') rotateX(' + T3.rx + 'deg) rotateY(' + T3.ry + 'deg) ' + (T3.base || ''); }
  function bind3d() {
    ['p3_fold', 'p3_color', 'p3_margin', 'p3_mat'].forEach(function (id) { $(id).addEventListener('input', build3d); });
    var sc = $('scene'), down = false, lx = 0, ly = 0, pan = false;
    sc.onmousedown = function (e) { down = true; pan = e.shiftKey || e.button === 2; lx = e.clientX; ly = e.clientY; if (T3.spin) toggleSpin(); };
    sc.oncontextmenu = function (e) { e.preventDefault(); };
    window.addEventListener('mouseup', function () { down = false; });
    window.addEventListener('mousemove', function (e) {
      if (!down) return; var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      if (pan) { T3.px += dx; T3.py += dy; } else { T3.ry += dx * 0.6; T3.rx -= dy * 0.6; } rot();
    });
    sc.addEventListener('wheel', function (e) { e.preventDefault(); T3.zoom = Math.min(4, Math.max(0.3, T3.zoom * (e.deltaY < 0 ? 1.1 : 0.9))); rot(); }, { passive: false });
    $('p3_fit').onclick = function () { T3.zoom = 1; T3.px = 0; T3.py = 0; T3.rx = -22; T3.ry = -30; rot(); };
    $('p3_reset').onclick = function () { T3.img = null; $('p3_fold').value = 100; $('p3_fit').onclick(); build3d(); };
    function toggleSpin() { if (T3.spin) { clearInterval(T3.spin); T3.spin = null; } else T3.spin = setInterval(function () { T3.ry += 1.2; rot(); }, 30); }
    stopSpin = function () { if (T3.spin) toggleSpin(); };
    $('p3_spin').onclick = toggleSpin;
    $('p3_mat').addEventListener('change', function () { var c = { white: '#f4efe6', kraft: '#c9a66b', gloss: '#ffffff' }[this.value]; if (c) $('p3_color').value = c; build3d(); });
    var animT = null;
    $('p3_anim').onclick = function () {
      if (animT) { clearInterval(animT); animT = null; }
      var from = parseFloat($('p3_fold').value) || 0, to = from > 50 ? 0 : 100, t0 = new Date().getTime(), dur = 1100;
      animT = setInterval(function () {
        var u = Math.min(1, (new Date().getTime() - t0) / dur), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        $('p3_fold').value = Math.round(from + (to - from) * e); build3d();
        if (u >= 1) { clearInterval(animT); animT = null; }
      }, 40);
    };
    $('p3_file').onclick = function () { $('p3_input').click(); };
    $('p3_input').onchange = function () { var f = this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { T3.img = r.result; build3d(); setStatus(t('p3_wrapped'), true); }; r.readAsDataURL(f); };
    $('p3_art').onclick = function () {
      call('FVP_exportPreview', { scale: 100 }, function (x) {
        var g = FVGeo.build(dlParams());
        if (x.abW && x.abH) { var mg = (x.abW - g.width) / 2; if (mg >= 0 && Math.abs(mg - (x.abH - g.height) / 2) < 1) $('p3_margin').value = Math.round(mg * 10) / 10; }
        if (window.cep && window.cep.fs && window.cep.encoding) {
          var rd = window.cep.fs.readFile(x.path, window.cep.encoding.Base64);
          if (rd && rd.err === 0) { T3.img = 'data:image/png;base64,' + rd.data; build3d(); setStatus(t('p3_wrapped'), true); return; }
        }
        T3.img = encodeURI('file:///' + x.path.replace(/^\//, '')) + '?t=' + Date.now(); build3d(); setStatus(t('p3_wrapped'), true);
      });
    };
  }

  /* ---- tools ---- */
  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, '');
    var first = text.split(/\r?\n/)[0] || '', delim = ',', best = (first.match(/,/g) || []).length;
    [';', '\t'].forEach(function (d) { var n = first.split(d).length - 1; if (n > best) { best = n; delim = d; } });
    var rows = [], row = [], f = '', q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true; else if (c === delim) { row.push(f); f = ''; }
      else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else if (c !== '\r') f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows.filter(function (r) { return r.join('').trim() !== ''; });
  }
  function bindPrep() {
    function dn(x) { setStatus(t('r_pdone') + (x && x.msg ? x.msg : ''), true); }
    $('pp_rel').onclick = function () { call('FVP_prepRelease', { groups: true, compound: true }, function (x) { setStatus(t('r_pdone') + x.groupsBefore + '>' + x.groupsAfter + ' / ' + x.compoundBefore + '>' + x.compoundAfter, true); }); };
    $('pp_clean').onclick = function () { call('FVP_prepClean', { outlines: true }, function (x) { setStatus(t('r_pdone') + 'text ' + x.text + ', outlines ' + x.outlines, true); }); };
    $('pp_fit').onclick = function () { call('FVP_prepFit', { margin: num('pp_mg') }, function (x) { setStatus(t('r_pfit') + x.w + ' x ' + x.h, true); }); };
    $('pp_bleed').onclick = function () { call('FVP_prepBleed', { bleed: num('pp_bl') || 10 }, function (x) { setStatus(t('r_pdone') + x.bleedMm + ' mm', true); }); };
    $('pp_safe').onclick = function () { call('FVP_prepSafe', { safe: num('pp_sf') || 3 }, function (x) { setStatus(t('r_pok') + x.checked + ' | ' + t('r_pbad') + x.bad, x.bad === 0); }); };
    $('pp_blk').onclick = function () { call('FVP_prepBlack', {}, function (x) { setStatus(t('r_pdone') + x.changed, true); }); };
    $('pp_side').onclick = function () { call('FVP_prepSide', {}, dn); };
    $('pp_lay').onclick = function () { call('FVP_prepLayers', { move: true }, function (x) { setStatus(t('r_pdone') + x.created + ' / ' + x.moved, true); }); };
    $('pp_mont').onclick = function () { call('FVP_prepMontage', { cols: num('pp_c'), rows: num('pp_r'), gapx: num('pp_gx'), gapy: num('pp_gy'), mode: $('pp_mode').value }, function (x) { setStatus(t('r_pmont') + x.total + ' (' + x.rotated + ' turned)', true); }); };
  }
  function bindTools() {
    $('tg_cut').onclick = function () { call('FVP_tagLines', { kind: 'cut' }, function (x) { setStatus(t('r_tag') + x.tagged, true); }); };
    $('tg_crease').onclick = function () { call('FVP_tagLines', { kind: 'crease' }, function (x) { setStatus(t('r_tag') + x.tagged, true); }); };
    $('dx_go').onclick = function () { $('dx_input').click(); };
    $('dx_input').onchange = function () {
      var f = this.files[0]; if (!f) return; var r = new FileReader();
      r.onload = function () {
        var d = FVGeo.parseDXF(r.result); if (!d) { setStatus(t('s_baddxf'), false); return; }
        call('FVP_drawDieline', { width: d.width, height: d.height, margin: num('dl_margin'), cuts: d.cuts, creases: d.creases, newDoc: true, label: f.name }, function () { setStatus(t('r_dxf') + d.count, true); });
      };
      r.readAsText(f);
    };
    $('bc_go').onclick = function () {
      var e = FVGeo.ean13($('bc_code').value); if (!e) { setStatus(t('s_badean'), false); return; }
      call('FVP_barcode', { bars: e.bars, digits: e.digits, module: num('bc_mod'), height: num('bc_h') }, function (x) { setStatus(t('r_bar') + e.digits, true); });
    };
    $('vr_file').onclick = function () { $('vr_input').click(); };
    $('vr_input').onchange = function () { var f = this.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { $('vr_csv').value = r.result; }; r.readAsText(f, 'utf-8'); };
    $('vr_go').onclick = function () {
      var rows = parseCSV($('vr_csv').value); if (rows.length < 2) { setStatus(t('s_nocsv'), false); return; }
      var head = rows[0].map(function (h) { return h.trim(); }), data = rows.slice(1).map(function (r) { var o = {}; head.forEach(function (h, i) { o[h] = r[i] !== undefined ? r[i] : ''; }); return o; });
      call('FVP_variants', { rows: data, gap: num('vr_gap') }, function (x) { setStatus(t('r_var') + x.made, true); });
    };
    $('tr_go').onclick = function () { call('FVP_trap', { width: num('tr_w') }, function (x) { setStatus(t('r_trap') + x.trapped, true); }); };
    $('bo_go').onclick = function () { call('FVP_blackOver', {}, function (x) { setStatus(t('r_bo') + x.changed, true); }); };
    $('ik_go').onclick = function () {
      call('FVP_inks', {}, function (x) {
        var ul = $('ik_list'); ul.innerHTML = '';
        x.inks.forEach(function (i) {
          var li = document.createElement('li'); li.className = i.type === 'spot' ? 'info' : 'ok'; li.textContent = i.name + '  [' + i.type + '] ' + (i.model || '') + ' ' + (i.values || []).join(' ') + '  ';
          if (i.type === 'spot' && i.name !== 'Cut' && i.name !== 'Crease') { var b = document.createElement('button'); b.textContent = t('b_conv'); b.onclick = function () { call('FVP_convertSpot', { name: i.name }, function () { setStatus(t('s_done'), true); $('ik_go').onclick(); }); }; li.appendChild(b); }
          ul.appendChild(li);
        });
      });
    };
  }

  /* ---- init ---- */
  var qs = location.search + location.hash;
  try { lang = localStorage.getItem('fvp_lang') || 'ar'; } catch (e) {}
  if (/lang=en/.test(qs)) lang = 'en'; if (/lang=ar/.test(qs)) lang = 'ar';
  function safe(name, fn) { try { fn(); } catch (e) { window.__fvpErr.push(name + ': ' + (e && e.message ? e.message : e) + (e && e.stack ? ' | ' + String(e.stack).split('\n').slice(0, 2).join(' / ') : '')); try { showDiag(); } catch (x) {} } }
  window.FVApp = { call: call, setStatus: setStatus, iso: iso, num: num, dimsFor: dimsFor, fitCount: fitCount, lang: function () { return lang; } };
  safe('bindMine', function () { if (window.FVLib) FVLib.bind(window.FVApp); });
  safe('bindDieline', bindDieline); safe('bindMarks', bindMarks); safe('bindImpose', bindImpose); safe('bindAlign', bindAlign); safe('bindPre', bindPre); safe('bind3d', bind3d); safe('bindTools', bindTools); safe('bindPrep', bindPrep);
  $('langBtn').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; applyLang(); };
  var m = /tab=(\w+)/.exec(qs); if (m) { var okTab = TABS.some(function (x) { return x[0] === m[1]; }); if (okTab) cur = m[1]; }
  safe('loadSettings', loadSettings); safe('applyLang', applyLang); safe('show', function () { show(cur); }); window.__fvpReady = true;
  
})();
