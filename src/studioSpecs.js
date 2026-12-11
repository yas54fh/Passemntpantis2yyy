const clamp01 = (v) => Math.max(0, Math.min(1, v));

const TOPIC_STUDIOS = {
  "p1-t1": {
    topicId: "p1-t1",
    simId: "p1-structural-marginal",
    imageUrl: "/src/assets/images/p1_t1_structural_marginal_1796850183893.jpg",
    supportsXray: false,
    imageAlt: "Four dental restorations comparing fracture line amalgam marginal ditching composite marginal gap and GI marginal staining",
    hudTitleAr: "تقييم الحشوات الموجودة: المتانة الهيكلية وفتح الحواف",
    hudBadgeEn: "Structural Integrity · Marginal Opening · Amalgam · Composite · GI Cement",
    interactiveParam: {
      labelAr: "تقدير شدة تلف الحافة أو التصبغ السريري",
      minLabel: "مستقر 0%",
      maxLabel: "استبدال فوري 100%",
      defaultVal: 35,
      formatReadout: (val) => {
        if (val < 38) return { text: `تآكل حافي مستقر (${val}%) لا يحتاج تبديل بالـ Amalgam`, tone: "ok" };
        if (val < 72) return { text: `فراغ حافي متوسط (${val}%) قيّم الـ Repair أو التبديل بالـ Composite`, tone: "info" };
        return { text: `خط كسر أو تسوس أو تصبغ مزعج (${val}%) يحتاج Replacement`, tone: "warn" };
      }
    },
    dragGizmo: {
      kind: "line",
      p0: { x: 0.16, y: 0.78 },
      p1: { x: 0.86, y: 0.78 },
      handleLabel: "اسحب للمقارنة بين الحشوات"
    },
    targets: [
      {
        id: "p1-t1-fracture",
        labelAr: "خط الكسر وفقدان المتانة الهيكلية",
        titleEn: "Structural Integrity & Fracture Line",
        descIq: "نفحص الحشوة هل هي سليمة لو مكسورة جزئياً أو كلياً ومجرد وجود fracture line يعني لازم تبدل الحشوة فوراً",
        posPct: { x: 16, y: 38 },
        syncKeywords: ["fracture line", "Structural integrity"]
      },
      {
        id: "p1-t1-amalgam",
        labelAr: "خندق الـ Amalgam ونواتج التآكل",
        titleEn: "Amalgam Marginal Ditching & Corrosion Products",
        descIq: "الـ marginal ditching بالـ Amalgam ما يستدعي التبديل لأن تراكم corrosion products يسد الحافة نسبياً إلا إذا ظهر recurrent caries",
        posPct: { x: 38, y: 33 },
        syncKeywords: ["marginal ditching", "corrosion products", "recurrent caries"]
      },
      {
        id: "p1-t1-composite",
        labelAr: "فجوة حافة الـ Composite",
        titleEn: "Composite Restoration Marginal Gap",
        descIq: "بالـ composite restoration أي marginal gap واضح لازم نفكر نعالجه يا إما بـ repair أو replacement",
        posPct: { x: 61, y: 35 },
        syncKeywords: ["composite restoration", "marginal gap", "repair or replacement"]
      },
      {
        id: "p1-t1-gi",
        labelAr: "حشوة GI Cement والتصبغ الأمامي",
        titleEn: "Glass Ionomer Cement & Marginal Staining",
        descIq: "الـ GI cement عنده خصائص anticariogenic وما نبدله إلا إذا صار تسوس يم الحافة أو marginal staining غير مقبول جمالياً بالأسنان الأمامية",
        posPct: { x: 85, y: 40 },
        syncKeywords: ["anticariogenic properties", "marginal staining", "anterior teeth"]
      }
    ],
    scenarios: [
      {
        id: "sc-fracture",
        labelAr: "1. خط الكسر بالـ Integrity",
        badgeEn: "Fracture Line -> Replace",
        duration: 7,
        highlightTargetId: "p1-t1-fracture",
        defaultParam: 88,
        focus: { cx: 0.16, cy: 0.45, scale: 1.85 },
        seeIq: "جاي تشوف طاحن مكسورة حشوته ويمر بنصها خط كسر غامق عمودي مع جزء مفقود من الحشوة",
        whyIq: "بسبب فقدان المتانة الهيكلية وبقاء فراغ يسمح بدخول اللعاب والبكتيريا وتكسر بقية السن",
        tipIq: "أول ما تشوف fracture line بالحشوة القرار مباشرة هو replacement",
        tipEn: "The presence of fracture line indicates replacement of the restoration."
      },
      {
        id: "sc-amalgam-ditch",
        labelAr: "2. خندق حافة الـ Amalgam",
        badgeEn: "Corrosion Products Seal",
        duration: 8,
        highlightTargetId: "p1-t1-amalgam",
        defaultParam: 24,
        focus: { cx: 0.385, cy: 0.44, scale: 1.85 },
        seeIq: "جاي تلاحظ انحسار بسيط على حافة الـ Amalgam لكن الطبقة السفلية مسدودة بمواد تآكل داكنة تحيط بالحشوة",
        whyIq: "تراكم الـ corrosion products يقفل حافة الـ Amalgam تلقائياً ويحميها إلا إذا طلعت علامات recurrent caries",
        tipIq: "الـ marginal ditching بالـ Amalgam لا يوجب التبديل بدون recurrent caries",
        tipEn: "the existence of marginal ditching does not indicate the replacement of the restoration"
      },
      {
        id: "sc-composite-gap",
        labelAr: "3. فجوة الـ Composite",
        badgeEn: "Repair or Replacement",
        duration: 7,
        highlightTargetId: "p1-t1-composite",
        defaultParam: 60,
        focus: { cx: 0.615, cy: 0.44, scale: 1.85 },
        seeIq: "جاي تشوف فراغ داكن مفتوح على جانب حشوة الـ Composite البيضاء ويا جدار السن",
        whyIq: "الـ Composite ما يفرز مواد تسد الفراغ ولا يحمي من التسوس فالمجال مفتوح للتسرب البكتيري",
        tipIq: "بحشوة الـ Composite نضع خيار الـ repair أو replacement فوراً عند وجود marginal gap",
        tipEn: "For composite restoration, the marginal gap should be considered for repair or replacement"
      },
      {
        id: "sc-gi-cement",
        labelAr: "4. حشوة GI وتصبغها الأمامي",
        badgeEn: "Anticariogenic & Esthetics",
        duration: 8,
        highlightTargetId: "p1-t1-gi",
        defaultParam: 74,
        focus: { cx: 0.855, cy: 0.45, scale: 1.85 },
        seeIq: "سن أمامي بيه حشوة GI cement واضحة ويا تصبغ بني بسيط على حافتها بدون تسوس عميق",
        whyIq: "الـ GI cement عنده خاصية anticariogenic تقلل تسوس السن المجاور لذلك قرار التبديل فقط عند التسوس أو التصبغ المزعج جمالياً",
        tipIq: "الـ GI cement أبطأ خطورة ونبدله فقط لو صار تسوس أو marginal staining مرفوض بالأمام",
        tipEn: "less critical for restorations with anticariogenic properties, e.g. glass ionomer cement"
      }
    ],
    drawOverlay(ctx, vw, vh, tNorm, st, toPx, helpers) {
      const sc = st.scenario;
      helpers.drawFocusAperture(ctx, { x: sc.focus.cx, y: sc.focus.cy }, 0.16, 0.26);
      const u = clamp01(st.paramVal / 100);
      if (sc.id === "sc-fracture") {
        const p1 = toPx(0.153, 0.29);
        const p2 = toPx(0.158, 0.56);
        helpers.drawFlowTrack(ctx, [p1, toPx(0.159, 0.42), p2], tNorm, "#EF4444", { width: 2.4, speed: 1.2, showTip: true });
        helpers.drawShockRings(ctx, p2.x, (p1.y + p2.y) * 0.5, tNorm, 24, "#F87171");
        helpers.drawCanvasPill(ctx, p1.x, toPx(0.15, 0.21).y, "Fracture Line -> Replace", "#EF4444");
      } else if (sc.id === "sc-amalgam-ditch") {
        const pt = toPx(0.385, 0.34);
        helpers.drawShockRings(ctx, pt.x, pt.y, tNorm, 26, "#10B981");
        const tag = u > 0.72 ? "Recurrent Caries -> Replace" : "Corrosion Seal Active";
        helpers.drawCanvasPill(ctx, pt.x, toPx(0.385, 0.22).y, tag, u > 0.72 ? "#F59E0B" : "#10B981");
      } else if (sc.id === "sc-composite-gap") {
        const top = toPx(0.592, 0.30);
        const bot = toPx(0.605, 0.43);
        helpers.drawFlowTrack(ctx, [top, bot], tNorm, "#FBBF24", { width: 2.3, showTip: true, dashed: true });
        helpers.drawCanvasPill(ctx, toPx(0.615, 0.22).x, toPx(0.615, 0.22).y, "Marginal Gap: Repair/Replace", "#FBBF24");
      } else {
        const pt = toPx(0.855, 0.40);
        helpers.drawShockRings(ctx, pt.x, pt.y, tNorm, 24, "#38BDF8");
        const tag = u > 0.65 ? "Marginal Staining (Anterior)" : "Anticariogenic Protection";
        helpers.drawCanvasPill(ctx, pt.x, toPx(0.855, 0.21).y, tag, "#38BDF8");
      }
    }
  },

  "p1-t2": {
    topicId: "p1-t2",
    simId: "p1-caries-perio",
    imageUrl: "/src/assets/images/p1_t2_caries_biologic_width_1796850184369.jpg",
    supportsXray: false,
    imageAlt: "Caries tactile probe examination rough surface with interproximal overhang and biologic width impingement",
    hudTitleAr: "كشف التسوس وصحة اللثة والـ Biologic Width",
    hudBadgeEn: "Visual + Tactile + Radiographic · Overhang · Biologic Width (2-3mm)",
    interactiveParam: {
      labelAr: "عمق تجاوز الحشوة باتجاه الـ Biologic Width",
      minLabel: "فوق اللثة 0mm",
      maxLabel: "تجاوز كامل 3mm",
      defaultVal: 78,
      formatReadout: (val) => {
        const mm = ((val / 100) * 3.2).toFixed(1);
        if (val < 30) return { text: `عمق آمن (${mm}mm) بعيد عن حزام الارتباط`, tone: "ok" };
        if (val < 60) return { text: `قريب من الـ Junctional epithelium (${mm}mm)`, tone: "info" };
        return { text: `تعدّي على الـ Biologic width (${mm}mm) يسبب التهاب مزمن`, tone: "warn" };
      }
    },
    dragGizmo: {
      kind: "line",
      p0: { x: 0.84, y: 0.34 },
      p1: { x: 0.84, y: 0.56 },
      handleLabel: "اسحب لتغيير عمق الحشوة"
    },
    targets: [
      {
        id: "p1-t2-caries",
        labelAr: "كشف التسوس الثلاثي والليونة",
        titleEn: "Visual + Tactile + Radiographic Caries Detection",
        descIq: "نستخدم فحص بصري ويا بروب (tactile) وأشعة حتى نلزم soft tooth structure أو radiolucent area يم حشوة radiopaque",
        posPct: { x: 18, y: 42 },
        syncKeywords: ["visual, tactile and radiographic", "soft tooth structure", "radiolucent area"]
      },
      {
        id: "p1-t2-rough",
        labelAr: "خشونة سطح الحشوة",
        titleEn: "Surface Roughness",
        descIq: "خشونة السطح (Surface roughness) وحدة من المشاكل الشائعة اللي تأذي الـ periodontium المجاور وتجمع بليك",
        posPct: { x: 42, y: 38 },
        syncKeywords: ["Surface roughness"]
      },
      {
        id: "p1-t2-overhang",
        labelAr: "الزيادة الجانبية للحشوة (Overhang)",
        titleEn: "Interproximal Overhangs",
        descIq: "بروز مادة الحشوة لبرة بين سنين (Interproximal overhangs) يضغط على الحليمة اللثوية ويجمع أكل والتهاب",
        posPct: { x: 51, y: 48 },
        syncKeywords: ["Interproximal overhangs"]
      },
      {
        id: "p1-t2-bw",
        labelAr: "تعدي الـ Biologic Width (2-3mm)",
        titleEn: "Impingement on Biologic Width (2-3mm)",
        descIq: "تجاوز منطقة الارتباط البالغة تقريباً 2-3mm بالاتجاه العمودي apicocoronal اللي تشغلها junctional epithelium و connective tissue attachment",
        posPct: { x: 83, y: 50 },
        syncKeywords: ["biologic width", "2-3mm", "junctional epithelium"]
      }
    ],
    scenarios: [
      {
        id: "sc-caries-triad",
        labelAr: "1. فحص التسوس الثلاثي",
        badgeEn: "Visual + Tactile + Radiographic",
        duration: 7,
        highlightTargetId: "p1-t2-caries",
        defaultParam: 25,
        focus: { cx: 0.18, cy: 0.48, scale: 1.8 },
        seeIq: "جاي تشوف رأس الـ Explorer المعدني يتحسس منطقة عاج طرية بنية داكنة تحت حافة الحشوة المعدنية",
        whyIq: "الفحص البصري واللمسي والشعاعي سوة يكتشف الـ soft tooth structure والـ radiolucent area المحيطة بالحشوة",
        tipIq: "علامة التسوس بالأشعة هي بقعة radiolucent حول حشوة radiopaque والحل repair أو replace",
        tipEn: "A radiolucent area surrounding a radiopaque restoration or the presence of soft tooth structure generally indicates caries"
      },
      {
        id: "sc-roughness",
        labelAr: "2. خشونة السطح والـ Overhang",
        badgeEn: "Surface Roughness & Overhang",
        duration: 8,
        highlightTargetId: "p1-t2-overhang",
        defaultParam: 55,
        focus: { cx: 0.49, cy: 0.47, scale: 1.8 },
        seeIq: "طاحن خشونة سطحه واضحة ويا زيادة حادة بارزة جانبياً داخل اللثة الحمراء المتورمة بين السنين",
        whyIq: "كل من Surface roughness و Interproximal overhangs يأذي اللثة القريبة ويولد استجابة التهابية موضعية",
        tipIq: "تأكد إن سطح الحشوة ناعم وما بيه أي زيادة interproximal تضغط عاللثة",
        tipEn: "Problems commonly encountered in this area are: Surface roughness. Interproximal overhangs."
      },
      {
        id: "sc-biologic-width",
        labelAr: "3. تجاوز الـ Biologic Width",
        badgeEn: "Biologic Width 2-3mm",
        duration: 8,
        highlightTargetId: "p1-t2-bw",
        defaultParam: 84,
        focus: { cx: 0.825, cy: 0.50, scale: 1.8 },
        seeIq: "حافة حشوة أو تاج نازلة عميقاً داخل الأنسجة الرخوة واخترقت طبقة الـ Junctional epithelium فوق العظم",
        whyIq: "تجاوز الـ 2-3mm بالاتجاه apicocoronal يضرب حزام الأمان اللثوي المكوّن من junctional epithelium و connective tissue attachment",
        tipIq: "رقم امتحان ثابت: قياس الـ Biologic width تقريباً 2-3mm بالـ apicocoronal dimension",
        tipEn: "approximately 2-3mm in the apicocoronal dimension, occupied by the junctional epithelium and the connective tissue attachment"
      }
    ],
    drawOverlay(ctx, vw, vh, tNorm, st, toPx, helpers) {
      const sc = st.scenario;
      helpers.drawFocusAperture(ctx, { x: sc.focus.cx, y: sc.focus.cy }, 0.18, 0.26);
      const u = clamp01(st.paramVal / 100);
      if (sc.id === "sc-caries-triad") {
        const tip = toPx(0.18, 0.44);
        helpers.drawShockRings(ctx, tip.x, tip.y, tNorm, 24, "#FBBF24");
        helpers.drawCanvasPill(ctx, tip.x, toPx(0.18, 0.23).y, "Soft Structure / Radiolucent", "#FBBF24");
      } else if (sc.id === "sc-roughness") {
        const roughPt = toPx(0.42, 0.36);
        const ovPt = toPx(0.50, 0.49);
        helpers.drawShockRings(ctx, ovPt.x, ovPt.y, tNorm, 26, "#EF4444");
        helpers.drawCanvasPill(ctx, roughPt.x, toPx(0.42, 0.22).y, "Surface Roughness", "#38BDF8");
        helpers.drawCanvasPill(ctx, ovPt.x, toPx(0.50, 0.72).y, "Interproximal Overhang", "#EF4444");
      } else {
        const topBw = toPx(0.875, 0.42);
        const botBw = toPx(0.875, 0.56);
        const curY = topBw.y + u * (botBw.y - topBw.y);
        helpers.drawFixedGuide(ctx, topBw, botBw, "2-3mm BW", "#2DD4BF", true);
        helpers.drawShockRings(ctx, topBw.x - 14, curY, tNorm, 22, u > 0.6 ? "#EF4444" : "#10B981");
      }
    }
  },

  "p2-t1": {
    topicId: "p2-t1",
    simId: "p2-contacts-esthetics",
    imageUrl: "/src/assets/images/p2_t1_contacts_esthetics_1796850186164.jpg",
    supportsXray: false,
    imageAlt: "Subgingival plaque dental floss test infra-occlusal tooth with opposing super eruption and anterior esthetic defects",
    hudTitleAr: "التهاب اللثة ونقاط التماس الإطباقية والجانبية والجمالية",
    hudBadgeEn: "Subgingival Plaque · Thin Dental Floss · Occlusal Trauma · Esthetics",
    interactiveParam: {
      labelAr: "حالة التماس أو مستوى ارتفاع الحشوة الإطباقي",
      minLabel: "نازلة Infra-occlusal",
      maxLabel: "عالية Trauma",
      defaultVal: 20,
      formatReadout: (val) => {
        if (val < 35) return { text: `حشوة نازلة (${val}%) تسمح بـ Super eruption للسن المقابل`, tone: "warn" };
        if (val <= 68) return { text: `مستوى إطباق وتمـاس متوازن (${val}%) يمر الخيط بسلاسة`, tone: "ok" };
        return { text: `تماس عالي (${val}%) يسبب Primary occlusal trauma ويحتاج تعديل`, tone: "warn" };
      }
    },
    dragGizmo: {
      kind: "line",
      p0: { x: 0.62, y: 0.64 },
      p1: { x: 0.62, y: 0.44 },
      handleLabel: "اسحب لضبط مستوى الحشوة"
    },
    targets: [
      {
        id: "p2-t1-plaque",
        labelAr: "البليك تحت اللثة وحساسية التاج",
        titleEn: "Subgingival Plaque & Crown Allergy",
        descIq: "الحواف المفتوحة أو الخشنة تحت اللثة تجمع bacterial plaque وتسوي التهاب أو أحياناً يصير allergic reaction لمادة التاج",
        posPct: { x: 14, y: 55 },
        syncKeywords: ["subgingival margins", "bacterial plaque", "allergic reaction"]
      },
      {
        id: "p2-t1-floss",
        labelAr: "فحص التماس بـ Thin Dental Floss",
        titleEn: "Interproximal Contacts & Thin Dental Floss",
        descIq: "لازم نفحص التماس الجانبي بـ thin dental floss للتأكد من مروره بسلاسة لأن المفتوح أو المشدود يسوي food impaction أو pathosis",
        posPct: { x: 38, y: 47 },
        syncKeywords: ["thin dental floss", "food impaction", "excessively tight"]
      },
      {
        id: "p2-t1-infra",
        labelAr: "الـ Infra-occlusal و Super Eruption",
        titleEn: "Primary Occlusal Trauma vs Super Eruption",
        descIq: "اللي تسوي primary occlusal trauma نعدلها أو نبدلها أما النازلة significant infra-occlusal فتسمح بـ super eruption للسن المقابل",
        posPct: { x: 62, y: 44 },
        syncKeywords: ["primary occlusal trauma", "infra-occlusal", "super eruption"]
      },
      {
        id: "p2-t1-esthetics",
        labelAr: "المشاكل الجمالية الأربع للحشوات",
        titleEn: "Esthetic Problems (Metal, Shade, Contour, Tissue)",
        descIq: "تشمل بروز المعدن وتغير اللون أو عدم تطابق الدرجة وسوء الـ contour واستجابة اللثة السيئة بالحشوات الأمامية",
        posPct: { x: 86, y: 48 },
        syncKeywords: ["Display of metal", "poor shade match", "Poor contour", "anterior restoration"]
      }
    ],
    scenarios: [
      {
        id: "sc-plaque-allergy",
        labelAr: "1. بليك تحت اللثة وحساسية التاج",
        badgeEn: "Subgingival Margins & Allergy",
        duration: 7,
        highlightTargetId: "p2-t1-plaque",
        defaultParam: 50,
        focus: { cx: 0.145, cy: 0.50, scale: 1.85 },
        seeIq: "تاج أسنان حافته تحت اللثة عليها ترسبات بليك مصفرة وحواف اللثة حمراء ومتورمة داير ما دايره",
        whyIq: "الحافة الخشنة أو المفتوحة تحت اللثة تحضن الـ bacterial plaque أو قد تكون اللثة متحسسة allergic reaction لمادة التاج",
        tipIq: "الالتهاب حول التاج له مصدران رئيسيان: تراكم بليك على حافة خشنة أو حساسية لمادة التاج",
        tipEn: "Gingival inflammation around crown may also due to an allergic reaction to material in the crown."
      },
      {
        id: "sc-floss",
        labelAr: "2. اختبار الخيط السني الرفيع",
        badgeEn: "Thin Dental Floss Test",
        duration: 7,
        highlightTargetId: "p2-t1-floss",
        defaultParam: 52,
        focus: { cx: 0.38, cy: 0.49, scale: 1.85 },
        seeIq: "خيط أسنان أبيض رفيع ينزل بسلاسة بين السن المجاور والضرس لفحص منطقة التماس الجانبي",
        whyIq: "الخيط يكشف إذا كان التماس مفتوح ويحشر أكل (food impaction) لو مشدود زيادة ويؤذي المريض",
        tipIq: "الأداة القياسية لفحص التماسات الجانبية هي thin dental floss ويجب أن يمر بسلاسة",
        tipEn: "all interproximal contacts should be assessed with thin dental floss by the dentist"
      },
      {
        id: "sc-occlusal-error",
        labelAr: "3. أخطاء الإطباق و Super Eruption",
        badgeEn: "Trauma vs Infra-occlusal",
        duration: 8,
        highlightTargetId: "p2-t1-infra",
        defaultParam: 18,
        focus: { cx: 0.62, cy: 0.48, scale: 1.85 },
        seeIq: "حشوة سفلية نازلة جوا مستوى المضغ (Infra-occlusal) والسن المقابل العلوي نازل ومتطاول باتجاهها",
        whyIq: "فقدان التماس الإطباقي يسمح للسن المقابل بالـ super eruption بينما الحشوة العالية تسوي primary occlusal trauma",
        tipIq: "العالية تسوي primary occlusal trauma وتُعدّل أو تُبدّل والنازلة تسمح بـ super eruption وتُبدّل",
        tipEn: "Restorations that are in significant infra-occlusal may permit the super eruption of opposing teeth"
      },
      {
        id: "sc-esthetics-4",
        labelAr: "4. العيوب الجمالية الأربع",
        badgeEn: "4 Esthetic Failures",
        duration: 8,
        highlightTargetId: "p2-t1-esthetics",
        defaultParam: 50,
        focus: { cx: 0.855, cy: 0.48, scale: 1.78 },
        seeIq: "أسنان أمامية تبين لمعة معدن على الطرف ويمها حشوة متغيرة اللون بشكل منتفخ ولثة متهيجة",
        whyIq: "عدم مراعاة شفافية السن واللون والـ contour ونعومة الحافة ينتج عنه هاي العيوب الأربعة",
        tipIq: "احفظ الـ 4 مشاكل جمالية: display of metal و discoloration/shade و poor contour و poor tissue response",
        tipEn: "Display of metal. Discoloration or poor shade match. Poor contour. Poor periodontal tissue response"
      }
    ],
    drawOverlay(ctx, vw, vh, tNorm, st, toPx, helpers) {
      const sc = st.scenario;
      helpers.drawFocusAperture(ctx, { x: sc.focus.cx, y: sc.focus.cy }, 0.17, 0.26);
      const u = clamp01(st.paramVal / 100);
      if (sc.id === "sc-plaque-allergy") {
        const pt = toPx(0.145, 0.56);
        helpers.drawShockRings(ctx, pt.x, pt.y, tNorm, 26, "#EF4444");
        helpers.drawCanvasPill(ctx, pt.x, toPx(0.145, 0.25).y, "Plaque / Crown Allergy", "#EF4444");
      } else if (sc.id === "sc-floss") {
        const top = toPx(0.398, 0.28);
        const bot = toPx(0.365, 0.65);
        helpers.drawFlowTrack(ctx, [top, toPx(0.382, 0.47), bot], tNorm, "#2DD4BF", { width: 2.2, reciprocate: true, showTip: true });
        helpers.drawCanvasPill(ctx, toPx(0.38, 0.22).x, toPx(0.38, 0.22).y, "Smooth Floss Passage", "#2DD4BF");
      } else if (sc.id === "sc-occlusal-error") {
        const up = toPx(0.62, 0.43);
        const low = toPx(0.62, 0.56);
        const lbl = u < 0.35 ? "Super Eruption Risk" : u > 0.68 ? "Primary Occlusal Trauma" : "Balanced Contact";
        const col = u < 0.35 || u > 0.68 ? "#F59E0B" : "#10B981";
        helpers.drawFixedGuide(ctx, up, low, lbl, col, true);
        helpers.drawShockRings(ctx, low.x, low.y, tNorm, 22, col);
      } else {
        helpers.drawShockRings(ctx, toPx(0.748, 0.50).x, toPx(0.748, 0.50).y, tNorm, 18, "#38BDF8");
        helpers.drawShockRings(ctx, toPx(0.885, 0.47).x, toPx(0.885, 0.47).y, tNorm, 22, "#FBBF24");
        helpers.drawCanvasPill(ctx, toPx(0.85, 0.25).x, toPx(0.85, 0.25).y, "4 Esthetic Restoration Problems", "#FBBF24");
      }
    }
  },

  "p2-t2": {
    topicId: "p2-t2",
    simId: "p2-occlusion-attrition",
    imageUrl: "/src/assets/images/p2_t2_occlusion_attrition_1796850186065.jpg",
    supportsXray: false,
    imageAlt: "Centric relation TMJ sagittal view matching bruxism wear facets and clear occlusal resin night guard appliance",
    hudTitleAr: "تقييم الإطباق وتآكل الأسنان (Attrition)",
    hudBadgeEn: "CR vs MI Interference · Occlusal Contacts · Matching Facets · Night Guard",
    interactiveParam: {
      labelAr: "شدة الـ Bruxism وتآكل الحدبات (Attrition)",
      minLabel: "طبيعي 0%",
      maxLabel: "تآكل شديد 100%",
      defaultVal: 70,
      formatReadout: (val) => {
        if (val < 30) return { text: `تآكل فسيولوجي خفيف (${val}%)`, tone: "ok" };
        if (val < 65) return { text: `تطابق Facets ملحوظ (${val}%) يحتاج مراقبة`, tone: "info" };
        return { text: `Bruxism شديد (${val}%) يتطلب Night guard و Patient education`, tone: "warn" };
      }
    },
    dragGizmo: {
      kind: "line",
      p0: { x: 0.45, y: 0.72 },
      p1: { x: 0.85, y: 0.72 },
      handleLabel: "اسحب لمقارنة التآكل والواقي"
    },
    targets: [
      {
        id: "p2-t2-cr-mi",
        labelAr: "التداخل بين CR و Maximum Intercuspation",
        titleEn: "CR vs Maximum Intercuspation Interferences",
        descIq: "نفحص وجود occlusal interferences بين إطباق الـ centric relation وإطباق الـ maximum intercuspation",
        posPct: { x: 18, y: 46 },
        syncKeywords: ["centric relation", "maximum intercuspation", "Occlusal interferences"]
      },
      {
        id: "p2-t2-contacts",
        labelAr: "عدد ومكان نقاط التماس و الـ Interarch Space",
        titleEn: "Occlusal Contacts & Interarch Space",
        descIq: "عدد ومكان نقاط التماس والضغط عليها والـ interarch space يأثرون بقوة على اختيار مادة الحشوة وتصميم التحضير",
        posPct: { x: 42, y: 49 },
        syncKeywords: ["selection of restorative materials", "design of the preparation", "interarch space"]
      },
      {
        id: "p2-t2-facets",
        labelAr: "الـ Attrition وتطابق الـ Facets",
        titleEn: "Attrition & Matching Opposing Facets",
        descIq: "الـ Attrition تآكل مفرط سببه occlusal parafunction (bruxism) وبهاي الحالة الأسطح المتآكلة facets على الأسنان المتقابلة تتطابق جيداً",
        posPct: { x: 52, y: 47 },
        syncKeywords: ["Attrition", "bruxism", "facets on opposing teeth match well"]
      },
      {
        id: "p2-t2-guard",
        labelAr: "الوقاية: Night Guard وتثقيف المريض",
        titleEn: "Occlusal Resin Appliance (Night Guard / Bite Plane)",
        descIq: "الوقاية تصير بلبس جهاز راتنجي إطباقي (night guard أو bite plane) مع تثقيف وتوعية المريض",
        posPct: { x: 82, y: 49 },
        syncKeywords: ["occlusal resin appliance", "night guard", "education of the patients"]
      }
    ],
    scenarios: [
      {
        id: "sc-cr-mi",
        labelAr: "1. تداخل CR و MI",
        badgeEn: "CR vs MI Interference",
        duration: 7,
        highlightTargetId: "p2-t2-cr-mi",
        defaultParam: 45,
        focus: { cx: 0.185, cy: 0.48, scale: 1.72 },
        seeIq: "مفصل الفك والأسنان الخلفية بالمنظر الجانبي توضح شلون التماس المبكر يزحف الفك عن مسار الـ Centric relation",
        whyIq: "أي occlusal interference بين الـ Centric relation والـ Maximum intercuspation لازم يتسجل قبل التخطيط للحشوات",
        tipIq: "التقييم الإطباقي يفحص 4 أمور أهمها تداخل CR vs MI وكمية التآكل والـ interarch space",
        tipEn: "Occlusal interferences between the occlusion of centric relation and that of maximum intercuspation."
      },
      {
        id: "sc-attrition-facets",
        labelAr: "2. تآكل الـ Bruxism وتطابق Facets",
        badgeEn: "Bruxism Matching Facets",
        duration: 8,
        highlightTargetId: "p2-t2-facets",
        defaultParam: 82,
        focus: { cx: 0.50, cy: 0.48, scale: 1.85 },
        seeIq: "أسطح مضغ ممسوحة ومصقولة بشكل متطابق تماماً بين الأضراس الفوق والجوة مع انكشاف خط العاج الأصفر",
        whyIq: "بسبب الـ occlusal parafunction (bruxism) تتحكك الحدبات ببعضها وتترك facets متطابقة تماماً وتقلل الـ interarch space",
        tipIq: "ميزة تشخيصية ثابتة: بالـ attrition الناتج عن bruxism تكون الـ facets على الأسنان المتقابلة متطابقة بدقة",
        tipEn: "In these instances, facets on opposing teeth match well."
      },
      {
        id: "sc-night-guard",
        labelAr: "3. الوقاية بالـ Night Guard",
        badgeEn: "Night Guard & Patient Education",
        duration: 7,
        highlightTargetId: "p2-t2-guard",
        defaultParam: 15,
        focus: { cx: 0.815, cy: 0.49, scale: 1.8 },
        seeIq: "جهاز راتنجي شفاف أملس يلبس على الأسنان حتى يفصل الحدبات ويمنع الاحتكاك المباشر بين الفكين",
        whyIq: "يعمل كدرع ماص للصدمات الإطباقية ويحمي الحشوات ومينا الأسنان مع استمرار توعية المريض",
        tipIq: "الوقاية من الـ Attrition تتم بـ occlusal resin appliance (night guard / bite plane) + education of patients",
        tipEn: "Prevention is accomplished with use an occlusal resin appliance (night guard, bite plane), and education of the patients."
      }
    ],
    drawOverlay(ctx, vw, vh, tNorm, st, toPx, helpers) {
      const sc = st.scenario;
      helpers.drawFocusAperture(ctx, { x: sc.focus.cx, y: sc.focus.cy }, 0.19, 0.26);
      if (sc.id === "sc-cr-mi") {
        const tmj = toPx(0.105, 0.39);
        const occ = toPx(0.24, 0.52);
        helpers.drawFlowTrack(ctx, [tmj, toPx(0.17, 0.47), occ], tNorm, "#38BDF8", { width: 2.3, showTip: true });
        helpers.drawFixedAngleArc(ctx, tmj, -0.3, 0.5, 22, "CR -> MI", "#FBBF24");
      } else if (sc.id === "sc-attrition-facets") {
        const fL = toPx(0.43, 0.47);
        const fR = toPx(0.57, 0.47);
        helpers.drawFixedGuide(ctx, fL, fR, "Matching Wear Facets", "#F59E0B", false);
        helpers.drawShockRings(ctx, toPx(0.51, 0.47).x, toPx(0.51, 0.47).y, tNorm, 26, "#EF4444");
      } else {
        const g1 = toPx(0.71, 0.49);
        const g2 = toPx(0.92, 0.49);
        helpers.drawFlowTrack(ctx, [g1, g2], tNorm, "#10B981", { width: 2.5, reciprocate: true, showTip: true });
        helpers.drawCanvasPill(ctx, toPx(0.815, 0.24).x, toPx(0.815, 0.24).y, "Night Guard / Bite Plane", "#10B981");
      }
    }
  },

  "p3-t1": {
    topicId: "p3-t1",
    simId: "p3-cracked-tooth",
    imageUrl: "/src/assets/images/p3_t1_cracked_tooth_1796850201939.jpg",
    supportsXray: false,
    imageAlt: "Incomplete tooth fracture nonfunctional cusp transillumination light cutoff biting test wooden stick and onlay cuspal coverage",
    hudTitleAr: "متلازمة السن المشقوق (Cracked-tooth syndrome)",
    hudBadgeEn: "Nonfunctional Cusps · 33-50 Yrs · Transillumination · Biting Test · Splinting",
    interactiveParam: {
      labelAr: "قوة العض أو اختبار التثبيت بالتشخيص",
      minLabel: "راحة 0%",
      maxLabel: "ذروة العض 100%",
      defaultVal: 65,
      formatReadout: (val) => {
        if (val < 30) return { text: `سكون (${val}%) بدون ألم حتى عند الطرق أو الأشعة`, tone: "info" };
        if (val < 75) return { text: `ضغط Biting test (${val}%) يكشف الألم الحاد القصير`, tone: "warn" };
        return { text: `تغطية Cuspal coverage (${val}%) تربط الشق وتمنع الفتح`, tone: "ok" };
      }
    },
    dragGizmo: {
      kind: "line",
      p0: { x: 0.16, y: 0.77 },
      p1: { x: 0.85, y: 0.77 },
      handleLabel: "اسحب لمتابعة مراحل التشخيص والعلاج"
    },
    targets: [
      {
        id: "p3-t1-crack",
        labelAr: "الكسر غير المكتمل بـ Nonfunctional Cusp",
        titleEn: "Incomplete Fracture & Nonfunctional Cusps (33-50 yrs)",
        descIq: "كسر غير مكتمل يكثر بحدبات الـ nonfunctional cusps وأعمار 33-50 سنة مع cold sensitivity وألم حاد قصير مع المضغ بينما الأشعة وpercussion غالباً non diagnostic",
        posPct: { x: 18, y: 40 },
        syncKeywords: ["nonfunctional cusps", "33-50 years", "non diagnostic"]
      },
      {
        id: "p3-t1-trans",
        labelAr: "اختبار تمرير الضوء (Transillumination)",
        titleEn: "Transillumination Light Interruption",
        descIq: "عند توجيه الضوء من جهة facial أو lingual ينقطع انتقال الضوء عند الشق ويبدو الطرف المقابل داكناً جداً (quite dark)",
        posPct: { x: 39, y: 46 },
        syncKeywords: ["Transillumination", "interrupted at the point of the crack", "quite dark"]
      },
      {
        id: "p3-t1-bite",
        labelAr: "اختبار العض (الأكثر قطعية)",
        titleEn: "Biting Test (Most Definitive Means)",
        descIq: "أدق وسيلة لتحديد مكان الشق بواسطة عض المريض على wooden stick أو rubber wheel لإعادة إنتاج العرض وتحديد السن",
        posPct: { x: 63, y: 42 },
        syncKeywords: ["Biting test", "most definitive means", "wooden stick, rubber wheel"]
      },
      {
        id: "p3-t1-splint",
        labelAr: "تغطية الحدبات (Cuspal Coverage)",
        titleEn: "Cuspal Coverage Splinting Restoration",
        descIq: "بالعلاج نربط أجزاء السن المشقوق سوة (splinted together) بحشوة تغطي الحدبات مثل amalgam أو composite أو crown أو onlay مختبري",
        posPct: { x: 85, y: 35 },
        syncKeywords: ["splinted together", "cuspal coverage restoration", "indirectly fabricated onlay"]
      }
    ],
    scenarios: [
      {
        id: "sc-crack-profile",
        labelAr: "1. الكسر غير المكتمل وأعراضه",
        badgeEn: "Nonfunctional Cusps · 33-50 Yrs",
        duration: 7,
        highlightTargetId: "p3-t1-crack",
        defaultParam: 25,
        focus: { cx: 0.155, cy: 0.45, scale: 1.82 },
        seeIq: "ضرس بيه خط شق دقيق نازل من الـ nonfunctional cusp باتجاه العاج العميق تحت الحشوة",
        whyIq: "الفحوصات الأربعة الاعتيادية (radiograph و visual و percussion و pulp tests) تفشل غالباً لأن الشق دقيق وغير منفصل",
        tipIq: "تنكسر أكثر شيء الـ nonfunctional cusps بعمر 33-50 سنة مع ألم حاد قصير وحساسية للبارد",
        tipEn: "The cusps most commonly fractured are the nonfunctional cusps. greatest occurrence between 33-50 years"
      },
      {
        id: "sc-transillumination",
        labelAr: "2. اختبار الـ Transillumination",
        badgeEn: "Light Cutoff at Crack",
        duration: 8,
        highlightTargetId: "p3-t1-trans",
        defaultParam: 50,
        focus: { cx: 0.385, cy: 0.46, scale: 1.85 },
        seeIq: "حزمة ضوئية من جهة الخد تضيء النصف القريب بقوة وتتوقف فجأة عند خط الشق فيظهر النصف البعيد مظلم تماماً",
        whyIq: "الفراغ الهوائي داخل الشق يكسر ويمنع مرور الفوتونات الضوئية إلى الجانب الآخر من السن",
        tipIq: "الـ Transillumination من جهة facial أو lingual يقطع الضوء بالشق فتصير الجهة البعيدة quite dark",
        tipEn: "light transmission is interrupted at the point of the crack. portion on the side away from the light appearing quite dark"
      },
      {
        id: "sc-biting-test",
        labelAr: "3. اختبار العض (Biting Test)",
        badgeEn: "Most Definitive Test",
        duration: 7,
        highlightTargetId: "p3-t1-bite",
        defaultParam: 68,
        focus: { cx: 0.625, cy: 0.45, scale: 1.85 },
        seeIq: "عود خشبي يضغط مباشرة على الحدبة المشقوقة فيفتح الشق مجهرياً لثانية ويعيد ألم المريض فوراً",
        whyIq: "الضغط الانتقائي على حدبة واحدة يحرّك الجدار المشقوق ويعيد إنتاج الشكوى بدقة مطلقة",
        tipIq: "أكثر فحص حاسم لتشخيص السن المشقوق هو الـ Biting test بـ wooden stick أو rubber wheel",
        tipEn: "Biting test: it is the most definitive means of localizing the crack, by having the patient bite a wooden stick, rubber wheel"
      },
      {
        id: "sc-cuspal-coverage",
        labelAr: "4. العلاج بالـ Cuspal Coverage",
        badgeEn: "Splinted Together",
        duration: 8,
        highlightTargetId: "p3-t1-splint",
        defaultParam: 92,
        focus: { cx: 0.855, cy: 0.46, scale: 1.85 },
        seeIq: "تغطية كاملة للحدبات بـ Onlay أو تاج تحضن قمة السن وتمنع تمدد الشق وفتحه",
        whyIq: "ربط أجزاء السن سوة بترميم يغطي الحدبات (cuspal coverage) يوزع قوى المضغ ويوقف حركة الشق",
        tipIq: "علاج السن المشقوق بـ splinting الأجزاء بـ cuspal coverage restoration (amalgam / composite / crown / onlay)",
        tipEn: "the tooth sections are splinted together with a cuspal coverage restoration."
      }
    ],
    drawOverlay(ctx, vw, vh, tNorm, st, toPx, helpers) {
      const sc = st.scenario;
      helpers.drawFocusAperture(ctx, { x: sc.focus.cx, y: sc.focus.cy }, 0.16, 0.26);
      if (sc.id === "sc-crack-profile") {
        const p1 = toPx(0.184, 0.34);
        const p2 = toPx(0.170, 0.50);
        helpers.drawFlowTrack(ctx, [p1, p2], tNorm, "#EF4444", { width: 2.3, showTip: true });
        helpers.drawCanvasPill(ctx, toPx(0.155, 0.20).x, toPx(0.155, 0.20).y, "Nonfunctional Cusp (33-50 yrs)", "#F87171");
      } else if (sc.id === "sc-transillumination") {
        const beamStart = toPx(0.27, 0.56);
        const stopCrack = toPx(0.39, 0.43);
        helpers.drawFlowTrack(ctx, [beamStart, stopCrack], tNorm, "#38BDF8", { width: 2.8, showTip: true });
        helpers.drawCanvasPill(ctx, toPx(0.385, 0.21).x, toPx(0.385, 0.21).y, "Light Blocked -> Dark Half", "#38BDF8");
      } else if (sc.id === "sc-biting-test") {
        const stick = toPx(0.642, 0.28);
        const cusp = toPx(0.630, 0.41);
        helpers.drawFlowTrack(ctx, [stick, cusp], tNorm, "#FBBF24", { width: 2.4, reciprocate: true, showTip: true });
        helpers.drawShockRings(ctx, cusp.x, cusp.y, tNorm, 24, "#EF4444");
        helpers.drawCanvasPill(ctx, toPx(0.625, 0.20).x, toPx(0.625, 0.20).y, "Most Definitive: Biting Test", "#FBBF24");
      } else {
        const arcCenter = toPx(0.855, 0.35);
        helpers.drawFixedAngleArc(ctx, arcCenter, Math.PI, Math.PI * 2, 34, "Splint", "#10B981");
        helpers.drawCanvasPill(ctx, toPx(0.855, 0.20).x, toPx(0.855, 0.20).y, "Cuspal Coverage Restoration", "#10B981");
      }
    }
  },

  "p3-t2": {
    topicId: "p3-t2",
    simId: "p3-esthetic-eval",
    imageUrl: "/src/assets/images/p3_t2_esthetic_eval_1796850203818.jpg",
    supportsXray: false,
    imageAlt: "Anterior dentition esthetic evaluation discoloration gummy smile conservative micro abrasion bleaching and ceramic veneers",
    hudTitleAr: "التقييم الجمالي الشامل للأسنان والابتسامة اللثوية",
    hudBadgeEn: "Discoloration · Contours · Gummy Smile · Bleaching -> Veneers & Crowns",
    interactiveParam: {
      labelAr: "التدرج العلاجي من المحافظ للتداخلي",
      minLabel: "محافظ 0%",
      maxLabel: "تداخلي كامل 100%",
      defaultVal: 45,
      formatReadout: (val) => {
        if (val < 40) return { text: `علاج محافظ (${val}%): Micro abrasion أو Bleaching`, tone: "ok" };
        if (val < 75) return { text: `تداخل متوسط (${val}%): Resin veneers أو Ceramic veneers`, tone: "info" };
        return { text: `تداخل كامل (${val}%): Complete coverage crowns + Perio/Ortho`, tone: "warn" };
      }
    },
    dragGizmo: {
      kind: "line",
      p0: { x: 0.19, y: 0.72 },
      p1: { x: 0.82, y: 0.72 },
      handleLabel: "اسحب لمتابعة التدرج التجميلي"
    },
    targets: [
      {
        id: "p3-t2-defects",
        labelAr: "تصبغ الأسنان وسوء الـ Contours والفراغات",
        titleEn: "Stained Teeth, Contours, Spacing & Caries",
        descIq: "تشمل تصبغ الأسنان الأمامية وسوء الطول والعرض وشكل الحافة القاطعة والانحناء الجانبي والفراغات والتسوس",
        posPct: { x: 18, y: 49 },
        syncKeywords: ["Stained or discolored", "incisal edge shape", "spacing of anterior teeth"]
      },
      {
        id: "p3-t2-gummy",
        labelAr: "الابتسامة اللثوية (Gummy Smile)",
        titleEn: "Excessive Gingival Display (Gummy Smile)",
        descIq: "مشكلة لون أو شكل اللثة المجاورة للأسنان الأمامية ومن ضمنها زيادة ظهور اللثة المعروفة باسم gummy smile",
        posPct: { x: 20, y: 39 },
        syncKeywords: ["excessive gingival display", "gummy smile"]
      },
      {
        id: "p3-t2-conservative",
        labelAr: "العلاج المحافظ (Micro Abrasion / Bleaching)",
        titleEn: "Conservative Therapy: Micro Abrasion & Bleaching",
        descIq: "البداية المحافظة لعلاج التصبغات بدون برد شديد للسن عبر الـ micro abrasion أو التبييض bleaching",
        posPct: { x: 52, y: 49 },
        syncKeywords: ["conservative therapy", "micro abrasion", "bleaching"]
      },
      {
        id: "p3-t2-invasive",
        labelAr: "العلاج التداخلي والتخصصات المساعدة",
        titleEn: "Veneers, Complete Crowns & Adjunctive Care",
        descIq: "التدرج الأكثر تداخلاً يشمل resin veneers و ceramic veneers و complete coverage crowns مع دعم periodontal أو endodontic أو orthodontic",
        posPct: { x: 82, y: 48 },
        syncKeywords: ["resin veneers", "ceramic veneers", "complete coverage crowns", "orthodontic procedures"]
      }
    ],
    scenarios: [
      {
        id: "sc-esthetic-problems",
        labelAr: "1. المشاكل الخمسة والـ Gummy Smile",
        badgeEn: "5 Esthetic Problems + Gummy Smile",
        duration: 8,
        highlightTargetId: "p3-t2-defects",
        defaultParam: 15,
        focus: { cx: 0.185, cy: 0.47, scale: 1.78 },
        seeIq: "أسنان أمامية بيها تصبغ بني واضح ويا فراغ بالمنتصف واختلاف الطول وبروز للثة فوك الحواف",
        whyIq: "تقييم جمالية الـ entire dentition يكشف مشاكل السن نفسه الأربعة إضافة لمشكلة اللثة مثل excessive gingival display (gummy smile)",
        tipIq: "المصطلح الطبي للابتسامة اللثوية بالملزمة هو excessive gingival display (gummy smile)",
        tipEn: "excessive gingival display occasionally referred to as the (gummy smile)."
      },
      {
        id: "sc-conservative",
        labelAr: "2. العلاج المحافظ (Bleaching)",
        badgeEn: "Micro Abrasion & Bleaching",
        duration: 7,
        highlightTargetId: "p3-t2-conservative",
        defaultParam: 32,
        focus: { cx: 0.505, cy: 0.48, scale: 1.8 },
        seeIq: "تنظيف وتفتيح سطح المينا بلطف لإرجاع الإشراق الطبيعي بدون برد للسن",
        whyIq: "دائماً نبدأ بالخيارات المحافظة (conservative therapy) إذا كانت المشكلة تصبغاً سطحياً أو داخلياً بسيطاً",
        tipIq: "أمثلة العلاج المحافظ بالامتحان: micro abrasion و bleaching",
        tipEn: "may range from conservative therapy such as micro abrasion or bleaching"
      },
      {
        id: "sc-invasive",
        labelAr: "3. القشور والتيجان والتخصصات المساعدة",
        badgeEn: "Veneers, Crowns & Multidisciplinary",
        duration: 8,
        highlightTargetId: "p3-t2-invasive",
        defaultParam: 88,
        focus: { cx: 0.82, cy: 0.47, scale: 1.8 },
        seeIq: "ابتسامة متناسقة بقشور خزفية وتيجان كاملة تغلق الفراغ وتضبط الـ axial contour والـ incisal edge وخط اللثة",
        whyIq: "عند تغير الشكل أو الفراغات الكبيرة نلجأ لقشور الـ resin أو ceramic veneers والتيجان الكاملة وربما دعم لثوي أو عصب أو تقويم",
        tipIq: "المسار التداخلي: resin veneers و ceramic veneers و complete coverage crowns مع دعم perio/endo/ortho",
        tipEn: "more invasive care such as the placement of resin veneers, ceramic veneers, or complete coverage crowns."
      }
    ],
    drawOverlay(ctx, vw, vh, tNorm, st, toPx, helpers) {
      const sc = st.scenario;
      helpers.drawFocusAperture(ctx, { x: sc.focus.cx, y: sc.focus.cy }, 0.19, 0.26);
      if (sc.id === "sc-esthetic-problems") {
        const g1 = toPx(0.11, 0.41);
        const g2 = toPx(0.26, 0.41);
        helpers.drawFixedGuide(ctx, g1, g2, "Gummy / Contour Line", "#F59E0B", true);
        helpers.drawShockRings(ctx, toPx(0.185, 0.51).x, toPx(0.185, 0.51).y, tNorm, 22, "#EF4444");
      } else if (sc.id === "sc-conservative") {
        const pt = toPx(0.54, 0.51);
        helpers.drawShockRings(ctx, pt.x, pt.y, tNorm, 28, "#38BDF8");
        helpers.drawCanvasPill(ctx, toPx(0.505, 0.28).x, toPx(0.505, 0.28).y, "Micro Abrasion & Bleaching", "#38BDF8");
      } else {
        const cL = toPx(0.74, 0.47);
        const cR = toPx(0.90, 0.47);
        helpers.drawFlowTrack(ctx, [cL, cR], tNorm, "#10B981", { width: 2.2, reciprocate: true, showTip: true });
        helpers.drawCanvasPill(ctx, toPx(0.82, 0.28).x, toPx(0.82, 0.28).y, "Veneers / Crowns + Perio/Ortho", "#10B981");
      }
    }
  },

  "p4-t1": {
    topicId: "p4-t1",
    simId: "p4-periodontium",
    imageUrl: "/src/assets/images/p4_t1_periodontium_eval_1796850203184.jpg",
    supportsXray: false,
    imageAlt: "Periodontal plaque calculus edema probe bleeding on probing and future crown margin above biologic width",
    hudTitleAr: "تقييم الأنسجة الداعمة للسن (Periodontium)",
    hudBadgeEn: "Two Reasons · 5 Components · Bleeding on Probing · Future Margins",
    interactiveParam: {
      labelAr: "قوة السبر ومؤشر الالتهاب باللثة",
      minLabel: "لثة سليمة 0%",
      maxLabel: "نزف نشط BOP 100%",
      defaultVal: 72,
      formatReadout: (val) => {
        if (val < 30) return { text: `أنسجة سليمة (${val}%) حواف التاج آمنة فوق الـ Biologic width`, tone: "ok" };
        if (val < 65) return { text: `التهاب مبكر (${val}%) وجود Plaque و Calculus و Edema`, tone: "info" };
        return { text: `نزف بالـ Gentle probing (${val}%) = أثبت مؤشر التهاب BOP`, tone: "warn" };
      }
    },
    dragGizmo: {
      kind: "line",
      p0: { x: 0.495, y: 0.36 },
      p1: { x: 0.495, y: 0.56 },
      handleLabel: "اسحب لتحريك البروب بالـ Sulcus"
    },
    targets: [
      {
        id: "p4-t1-local",
        labelAr: "التقييم النوعي والـ Plaque و Calculus",
        titleEn: "Qualitative Assessment, Plaque & Calculus",
        descIq: "نفحص لون النسيج وملمسه وشكله والـ edema والـ sulcular exudates ونسجل وجود الـ plaque والـ calculus وعلاقتهم بالالتهاب",
        posPct: { x: 20, y: 45 },
        syncKeywords: ["sulcular exudates", "plaque, calculus", "qualitative assessment"]
      },
      {
        id: "p4-t1-bop",
        labelAr: "النزف عند السبر (Bleeding on Probing)",
        titleEn: "Bleeding on Probing (Consistent Indicator)",
        descIq: "أكثر مؤشر سريري ثابت للالتهاب هو bleeding on probing وأي نزف بالسبر اللطيف gentle probing لازم يتسجل",
        posPct: { x: 50, y: 52 },
        syncKeywords: ["bleeding on probing", "gentle probing", "consistent clinical indicator"]
      },
      {
        id: "p4-t1-margins",
        labelAr: "موقع حواف الترميمات المستقبلية والـ Biologic Width",
        titleEn: "Future Margins & Biologic Width Estimation",
        descIq: "أثناء فحص الـ periodontium لازم نقدّر مكان حواف الحشوات المستقبلية واحتمال تعديها على الـ biologic width",
        posPct: { x: 81, y: 42 },
        syncKeywords: ["location of margins for future restorations", "impinging on the biologic width"]
      }
    ],
    scenarios: [
      {
        id: "sc-perio-qual",
        labelAr: "1. التقييم النوعي والعوامل الموضعية",
        badgeEn: "5 Assessment Parts & Local Factors",
        duration: 7,
        highlightTargetId: "p4-t1-local",
        defaultParam: 55,
        focus: { cx: 0.195, cy: 0.50, scale: 1.78 },
        seeIq: "تجمع بليك وتكلسات خشنة عند عنق السن مع تورم احمرار اللثة وإفرازات وتآكل بالعظم الداعم",
        whyIq: "نقيم مستوى الارتباط والدعم العظمي والحركة واللون والشكل والتورم وsulcular exudates مع تسجيل plaque و calculus",
        tipIq: "التقييم النوعي يشمل 5 علامات: color و texture و contours و edema و sulcular exudates",
        tipEn: "The qualitative assessment of periodontal tissue health includes tissue color, texture, contours, edema and sulcular exudates"
      },
      {
        id: "sc-bop",
        labelAr: "2. النزف عند السبر (BOP)",
        badgeEn: "Bleeding on Probing",
        duration: 8,
        highlightTargetId: "p4-t1-bop",
        defaultParam: 85,
        focus: { cx: 0.50, cy: 0.50, scale: 1.82 },
        seeIq: "بروب لثوي رفيع داخل الجيب اللثوي ويطلع معاه نقطة دم حمراء واضحة مع السبر اللطيف",
        whyIq: "النزف عند السبر اللطيف يسبق غالباً تغير اللون أو التورم الواضح لذلك هو المؤشر الأثبت للالتهاب",
        tipIq: "أهم سؤال بالصفحة 4: أثبت علامة التهاب سريري هي bleeding on probing بأي gentle probing",
        tipEn: "The most consistent clinical indicator of inflammation is bleeding on probing. Any bleeding by gentle probing should be noted."
      },
      {
        id: "sc-future-margins",
        labelAr: "3. تقدير حواف التاج المستقبلي",
        badgeEn: "Future Margins vs Biologic Width",
        duration: 7,
        highlightTargetId: "p4-t1-margins",
        defaultParam: 20,
        focus: { cx: 0.815, cy: 0.49, scale: 1.8 },
        seeIq: "لثة وردية سليمة محببة وحافة التحضير مرتفعة بأمان فوك منطقة الارتباط اللثوي والعظم",
        whyIq: "نفحص الـ periodontium لسببين: تأثير اللثة عالخطة وتأثير حشواتنا المستقبلية على صحة اللثة وعدم ضرب الـ biologic width",
        tipIq: "على الطبيب تقدير موقع حواف الترميمات المستقبلية واحتمال تجاوزها على الـ biologic width",
        tipEn: "must estimate the location of margins for future restorations and their potential to impinging on the biologic width."
      }
    ],
    drawOverlay(ctx, vw, vh, tNorm, st, toPx, helpers) {
      const sc = st.scenario;
      helpers.drawFocusAperture(ctx, { x: sc.focus.cx, y: sc.focus.cy }, 0.19, 0.26);
      const u = clamp01(st.paramVal / 100);
      if (sc.id === "sc-perio-qual") {
        const pk = toPx(0.18, 0.40);
        const bone = toPx(0.24, 0.58);
        helpers.drawShockRings(ctx, pk.x, pk.y, tNorm, 24, "#F59E0B");
        helpers.drawFixedGuide(ctx, pk, bone, "Attachment & Bone Loss", "#EF4444", true);
      } else if (sc.id === "sc-bop") {
        const topP = toPx(0.525, 0.34);
        const tipP = toPx(0.492, 0.56);
        helpers.drawFlowTrack(ctx, [topP, tipP], tNorm, "#38BDF8", { width: 2.2, reciprocate: true, showTip: true });
        if (u > 0.35) helpers.drawShockRings(ctx, toPx(0.515, 0.56).x, toPx(0.515, 0.56).y, tNorm, 24, "#EF4444");
        helpers.drawCanvasPill(ctx, toPx(0.50, 0.22).x, toPx(0.50, 0.22).y, "Bleeding on Probing (BOP)", "#EF4444");
      } else {
        const mg = toPx(0.81, 0.41);
        const bw = toPx(0.81, 0.51);
        helpers.drawFixedGuide(ctx, mg, bw, "Margin Safe Above BW", "#10B981", true);
      }
    }
  },

  "p4-t2": {
    topicId: "p4-t2",
    simId: "p4-radiograph",
    imageUrl: "/src/assets/images/p4_t2_radiograph_clinical_1796850205754.jpg",
    extraImages: {
      xray: "/src/assets/images/p4_t2_radiograph_xray_seamless_1796850221334.jpg"
    },
    supportsXray: true,
    imageAlt: "Dental radiograph clinical indications overhanging restoration periapical radiolucency cervical burnout and root canal abutment",
    hudTitleAr: "تقييم الأشعة وظاهرة الـ Burnout",
    hudBadgeEn: "8 Indications · Periapical Radiolucencies · Cervical Burnout",
    interactiveParam: {
      labelAr: "شدة نفوذ شعاع إكس أو شفافية العنق بالصورة",
      minLabel: "جدار سميك 0%",
      maxLabel: "عنق رفيع Burnout 100%",
      defaultVal: 80,
      formatReadout: (val) => {
        if (val < 38) return { text: `سمك طبيعي (${val}%) امتصاص شعاعي عالي ولا يظهر سواد`, tone: "ok" };
        if (val < 70) return { text: `تباين متوسط (${val}%) انتبه لتمييز الـ Overhang والـ Caries`, tone: "info" };
        return { text: `ظاهرة Cervical burnout (${val}%): بقعة سوداء غير مرضية مو تسوس`, tone: "warn" };
      }
    },
    dragGizmo: {
      kind: "line",
      p0: { x: 0.40, y: 0.51 },
      p1: { x: 0.62, y: 0.51 },
      handleLabel: "اسحب لتتبع حزمة الأشعة بالـ Burnout"
    },
    targets: [
      {
        id: "p4-t2-findings",
        labelAr: "الموجودات الترميمية والـ Periapical Radiolucency",
        titleEn: "Overhang, Open Contact & Periapical Radiolucency",
        descIq: "بالأشعة نسجل open interproximal contacts و marginal openings و overhanging restoration و periapical radiolucencies داخل العظم",
        posPct: { x: 18, y: 55 },
        syncKeywords: ["open interproximal contacts", "overhanging restoration", "periapical radiolucencies"]
      },
      {
        id: "p4-t2-burnout",
        labelAr: "ظاهرة الـ Burnout عند عنق السن",
        titleEn: "Burnout Phenomenon (Nonpathologic Radiolucency)",
        descIq: "بقعة سوداء بالأشعة مو ناتجة عن التسوس تصير من يعبر الـ x-ray beam جزء أقل سماكة من السن",
        posPct: { x: 50, y: 51 },
        syncKeywords: ["burnout", "nonpathologic processes", "less"]
      },
      {
        id: "p4-t2-indications",
        labelAr: "دواعي الأشعة (RCT و Missing Teeth و Abutment)",
        titleEn: "8 Radiograph Indications (RCT, Abutment, Missing Teeth)",
        descIq: "من دواعي الأشعة علاج عصب سابق أو أسنان مفقودة بلا سبب أو abutment teeth لجسر أو طقم أو تورم وناسور",
        posPct: { x: 82, y: 49 },
        syncKeywords: ["root canal therapy", "Abutment teeth", "Missing teeth with unknown reason"]
      }
    ],
    scenarios: [
      {
        id: "sc-rad-indications",
        labelAr: "1. الدواعي السريرية الـ 8 للأشعة",
        badgeEn: "8 Radiograph Indications",
        duration: 7,
        highlightTargetId: "p4-t2-indications",
        defaultParam: 30,
        xraySuggested: false,
        focus: { cx: 0.81, cy: 0.50, scale: 1.72 },
        seeIq: "ضرس بيه حشوة عصب وجذور وردية ويمه فراغ سن مفقود وضرس داعم Abutment لتعويض جزئي",
        whyIq: "نطلب الأشعة بحالات علاج عصب أو لثة سابق أو ألم وضربة أو حشوة عميقة أو تورم وناسور أو أسنان مفقودة بلا سبب",
        tipIq: "احفظ الحالات الـ 8 التي تستدعي أخذ radiograph كجزء أساسي من التقييم الشامل",
        tipEn: "Previous periodontal or root canal therapy. Abutment teeth. Missing teeth with unknown reason."
      },
      {
        id: "sc-rad-findings",
        labelAr: "2. علامات الترميم بالأشعة الحقيقية",
        badgeEn: "Real Radiograph Findings",
        duration: 8,
        highlightTargetId: "p4-t2-findings",
        defaultParam: 55,
        xraySuggested: true,
        focus: { cx: 0.19, cy: 0.52, scale: 1.75 },
        seeIq: "صورة أشعة حقيقية تبين حشوة بيضاء ساطعة مع زيادة جانبية بارزة وفتحة تماس وسواد التهابي دائري تحت ذروة الجذر",
        whyIq: "بالأشعة نشوف العظم حول الذروة والتماسات وحواف الحشوات اللي ما تنكشف بالكامل بالعين",
        tipIq: "نفحص بالأشعة: open contacts و marginal openings و overhanging restoration و periapical radiolucencies",
        tipEn: "note open interproximal contacts, marginal openings, overhanging restoration, periapical radiolucencies within the bone"
      },
      {
        id: "sc-burnout",
        labelAr: "3. خدعة ظاهرة الـ Cervical Burnout",
        badgeEn: "Cervical Burnout (Nonpathologic)",
        duration: 8,
        highlightTargetId: "p4-t2-burnout",
        defaultParam: 85,
        xraySuggested: true,
        focus: { cx: 0.505, cy: 0.51, scale: 1.82 },
        seeIq: "مثلث أسود صغير على عنق الضرس بالأشعة فوق العظم بينما المينا والعاج سليمين تماماً بلا تسوس",
        whyIq: "لأن عنق السن سمكه أقل من التاج ومن الجذر المغطى بالعظم فتعبر حزمة الأشعة أسرع وتطلع بقعة داكنة غير مرضية",
        tipIq: "الـ Burnout هي radiolucency غير مرضية وليست caries ناتجة عن مرور الـ x-ray beam بجزء أقل سمكاً",
        tipEn: "radiographic phenomenon known as (burnout) which is a radiolucency not cause by caries"
      }
    ],
    drawOverlay(ctx, vw, vh, tNorm, st, toPx, helpers) {
      const sc = st.scenario;
      helpers.drawFocusAperture(ctx, { x: sc.focus.cx, y: sc.focus.cy }, 0.19, 0.26);
      if (sc.id === "sc-rad-indications") {
        const rct = toPx(0.75, 0.50);
        const gap = toPx(0.855, 0.52);
        helpers.drawShockRings(ctx, rct.x, rct.y, tNorm, 22, "#38BDF8");
        helpers.drawFixedGuide(ctx, rct, gap, "RCT & Missing Ridge", "#2DD4BF", true);
      } else if (sc.id === "sc-rad-findings") {
        const pa = toPx(0.135, 0.68);
        const ov = toPx(0.225, 0.42);
        helpers.drawShockRings(ctx, pa.x, pa.y, tNorm, 28, "#EF4444");
        helpers.drawCanvasPill(ctx, ov.x, toPx(0.19, 0.23).y, "Overhang & Periapical Lesion", "#FBBF24");
      } else {
        const b1 = toPx(0.39, 0.51);
        const b2 = toPx(0.62, 0.51);
        helpers.drawFlowTrack(ctx, [b1, b2], tNorm, "#38BDF8", { width: 2.6, showTip: true });
        helpers.drawShockRings(ctx, toPx(0.505, 0.51).x, toPx(0.505, 0.51).y, tNorm, 24, "#FBBF24");
        helpers.drawCanvasPill(ctx, toPx(0.505, 0.24).x, toPx(0.505, 0.24).y, "Burnout != Caries", "#FBBF24");
      }
    }
  },

  "p5-t1": {
    topicId: "p5-t1",
    simId: "p5-casts",
    imageUrl: "/src/assets/images/p5_t1_casts_articulator_1796850222992.jpg",
    supportsXray: false,
    imageAlt: "Radiolucent base beneath metallic restoration stone diagnostic cast showing wear facets and casts mounted on semi-adjustable articulator",
    hudTitleAr: "الحذر الشعاعي وتقييم القوالب التشخيصية (Diagnostic Casts)",
    hudBadgeEn: "Cervical Burnout · Radiolucent Materials · Facets · Semi-adjustable Articulator",
    interactiveParam: {
      labelAr: "زاوية تدوير القالب التشخيصي ومحاكي الفك",
      minLabel: "منظر جانبي 0°",
      maxLabel: "منظر خلفي لساني 100°",
      defaultVal: 55,
      formatReadout: (val) => {
        if (val < 35) return { text: `تحذير الأشعة (${val}°): تمييز الـ Radiolucent base عن التسوس`, tone: "warn" };
        if (val < 72) return { text: `كشف المناطق الصعبة (${val}°): رؤية الـ Facets و Marginal openings`, tone: "info" };
        return { text: `فحص الإطباق (${val}°): قوالب مثبّتة على Semi-adjustable articulator`, tone: "ok" };
      }
    },
    dragGizmo: {
      kind: "line",
      p0: { x: 0.18, y: 0.78 },
      p1: { x: 0.83, y: 0.78 },
      handleLabel: "اسحب للتنقل بين الأشعة والقوالب"
    },
    targets: [
      {
        id: "p5-t1-burnout-mat",
        labelAr: "منطقة الـ Cervical ومواد الـ Radiolucent",
        titleEn: "Cervical Burnout & Radiolucent Materials Caution",
        descIq: "الـ Burnout أكثر شيوعاً بالـ cervical area فلا تشخصه غلط كـ demineralized tooth structure واحذر من بعض radiolucent dental materials تحت الحشوات تشبه التسوس",
        posPct: { x: 17, y: 47 },
        syncKeywords: ["cervical area", "demineralized tooth structure", "radiolucent dental materials"]
      },
      {
        id: "p5-t1-casts",
        labelAr: "القوالب التشخيصية (Facets و Marginal Openings)",
        titleEn: "Diagnostic Casts (Inaccessible Areas & Facets)",
        descIq: "الـ Diagnostic casts تخلينا نشوف مناطق visually inaccessible بالفم مثل الـ facets والـ marginal openings بسهولة ووضوح",
        posPct: { x: 50, y: 49 },
        syncKeywords: ["diagnostic casts", "visually inaccessible", "Facets and marginal openings"]
      },
      {
        id: "p5-t1-articulator",
        labelAr: "الـ Semi-adjustable Articulator للأسنان المفقودة",
        titleEn: "Semi-adjustable Articulator (Multiple Missing Teeth)",
        descIq: "حالات multiple missing teeth تحتاج قوالب مركبة على semi-adjustable articulator حتى نقيّم الـ occlusal relationship ونخطط للترميم",
        posPct: { x: 82, y: 47 },
        syncKeywords: ["multiple missing teeth", "semi-adjustable articulator", "occlusal relationship"]
      }
    ],
    scenarios: [
      {
        id: "sc-radiolucent-caution",
        labelAr: "1. خدعة الـ Cervical والمواد الشفافة",
        badgeEn: "Cervical Burnout & Radiolucent Liner",
        duration: 7,
        highlightTargetId: "p5-t1-burnout-mat",
        defaultParam: 20,
        focus: { cx: 0.175, cy: 0.48, scale: 1.82 },
        seeIq: "مقطع طاحن يوضح مادة أساس داكنة شفافة للأشعة (Radiolucent) جوة الحشوة المعدنية ويا منطقة عنق نحيفة",
        whyIq: "حتى ما تغلط وتشخّص عنق السن أو المادة المبطنة تحت الحشوة على إنها تسوس وتبدأ تحفر سن سليم",
        tipIq: "المكان الأكثر شيوعاً للـ Burnout هو cervical area وبعض radiolucent materials تشبه التسوس",
        tipEn: "most commonly seen in cervical area of the tooth. certain radiolucent dental materials have a radiographic appearance similar to that of carious tooth structure."
      },
      {
        id: "sc-diagnostic-casts",
        labelAr: "2. فوائد الـ Diagnostic Casts",
        badgeEn: "Facets & Marginal Openings Visible",
        duration: 8,
        highlightTargetId: "p5-t1-casts",
        defaultParam: 55,
        focus: { cx: 0.50, cy: 0.49, scale: 1.78 },
        seeIq: "قالب جبسي تشخيصي لفك كامل يكشف السطوح الخلفية واللسانية وحواف التآكل بوضوح من كل الزوايا",
        whyIq: "الأسطح التي يصعب رؤيتها بالعيادة (visually inaccessible) مثل الـ facets و marginal openings تبين بسهولة على القالب الجبسي",
        tipIq: "الـ Facets والـ marginal openings الصعبة الرؤية intraorally تكون واضحة جداً على الـ diagnostic casts",
        tipEn: "Facets and marginal openings that may be difficult to see intraorally are readily visible on the diagnostic casts."
      },
      {
        id: "sc-articulator",
        labelAr: "3. الـ Semi-adjustable Articulator",
        badgeEn: "Mounted Casts for Missing Teeth",
        duration: 7,
        highlightTargetId: "p5-t1-articulator",
        defaultParam: 85,
        focus: { cx: 0.825, cy: 0.47, scale: 1.75 },
        seeIq: "قالب علوي وسفلي بهما أسنان خلفية مفقودة مركبين بدقة على جهاز محاكي الفك الـ Semi-adjustable articulator",
        whyIq: "عند فقد عدة أسنان يفقد المريض الدليل الإطباقي السهل فالجهاز يساعدنا نقيّم علاقة الفكين قبل التصميم النهائي",
        tipIq: "حالات multiple missing teeth تحتاج قوالب مركّبة على semi-adjustable articulator لتقييم الإطباق",
        tipEn: "cases involving multiple missing teeth need the evaluation of casts mounted on a semi-adjustable articulator."
      }
    ],
    drawOverlay(ctx, vw, vh, tNorm, st, toPx, helpers) {
      const sc = st.scenario;
      helpers.drawFocusAperture(ctx, { x: sc.focus.cx, y: sc.focus.cy }, 0.19, 0.26);
      if (sc.id === "sc-radiolucent-caution") {
        const base = toPx(0.175, 0.46);
        const cerv = toPx(0.115, 0.52);
        helpers.drawShockRings(ctx, base.x, base.y, tNorm, 24, "#F59E0B");
        helpers.drawShockRings(ctx, cerv.x, cerv.y, tNorm, 20, "#38BDF8");
        helpers.drawCanvasPill(ctx, toPx(0.175, 0.20).x, toPx(0.175, 0.20).y, "Radiolucent Material != Caries", "#F59E0B");
      } else if (sc.id === "sc-diagnostic-casts") {
        const pt = toPx(0.55, 0.45);
        helpers.drawOrbitPath(ctx, toPx(0.50, 0.50).x, toPx(0.50, 0.50).y, 68, 38, tNorm, { color: "#2DD4BF" });
        helpers.drawCanvasPill(ctx, pt.x, toPx(0.50, 0.23).y, "Facets & Marginal Openings", "#2DD4BF");
      } else {
        const hinge = toPx(0.92, 0.34);
        const occ = toPx(0.81, 0.48);
        helpers.drawFixedAngleArc(ctx, hinge, 2.5, 3.3, 28, "Articulator", "#38BDF8");
        helpers.drawFixedGuide(ctx, hinge, occ, "Occlusal Relationship", "#10B981", true);
      }
    }
  },

  "p5-t2": {
    topicId: "p5-t2",
    simId: "p5-treatment-plan",
    imageUrl: "/src/assets/images/p5_t2_treatment_plan_1796850222418.jpg",
    supportsXray: false,
    imageAlt: "Debilitated tooth with deep caries lesion three direct restorative materials amalgam composite glass ionomer and lit quadrant by quadrant dental arch",
    hudTitleAr: "خطة العلاج وتسلسل التنفيذ (Treatment Plan & Sequence)",
    hudBadgeEn: "4 Individual Factors · 3 Sequence Considerations · Quadrant by Quadrant",
    interactiveParam: {
      labelAr: "أولوية مرحلة السيطرة على المرض الفعّال",
      minLabel: "تخطيط فردي 0%",
      maxLabel: "إنجاز ربع كامل 100%",
      defaultVal: 82,
      formatReadout: (val) => {
        if (val < 38) return { text: `الأولوية القصوى (${val}%): الأكثر ألماً وعمقاً (Severity / Acute need)`, tone: "warn" };
        if (val < 70) return { text: `حشوات مباشرة (${val}%): Amalgam أو Composite أو Glass ionomer`, tone: "info" };
        return { text: `استثمار الوقت (${val}%): إنجاز العلاج Quadrant by quadrant`, tone: "ok" };
      }
    },
    dragGizmo: {
      kind: "line",
      p0: { x: 0.18, y: 0.77 },
      p1: { x: 0.83, y: 0.77 },
      handleLabel: "اسحب لمتابعة تسلسل العلاج"
    },
    targets: [
      {
        id: "p5-t2-factors",
        labelAr: "عوامل تخطيط السن الفردي الـ 4 والأولوية الحرجة",
        titleEn: "4 Plan Factors & Severity (Deepest / Debilitated / Symptomatic)",
        descIq: "التخطيط لكل سن يراعي 4 عوامل: كمية وشكل السن المتبقي والاحتياج الوظيفي والجمالي والهدف العام وبالتسلسل نبدأ بالـ most symptomatic أو deepest lesion أو most debilitated",
        posPct: { x: 18, y: 42 },
        syncKeywords: ["remaining tooth structure", "functional need", "deepest lesion", "most debilitated"]
      },
      {
        id: "p5-t2-materials",
        labelAr: "حشوات السيطرة على المرض المباشرة الـ 3",
        titleEn: "Direct Restorative Procedures (Amalgam, Composite, GI)",
        descIq: "علاج السيطرة على المرض الفعّال (disease-control phase) يتكون غالباً من حشوات مباشرة بـ amalgam أو resin composite أو glass ionomer",
        posPct: { x: 50, y: 50 },
        syncKeywords: ["control of active disease", "direct restorative procedures", "amalgam, resin composite or glass ionomer"]
      },
      {
        id: "p5-t2-quadrant",
        labelAr: "استراتيجية العمل ربعاً بربع (Quadrant by Quadrant)",
        titleEn: "Acute Need & Quadrant by Quadrant Time Optimization",
        descIq: "بكل جلسة نعالج المنطقة الأكثر حاجة عاجلة (most acute need) وكلما أمكن نكمل الحشوات quadrant by quadrant لتعظيم استثمار الوقت",
        posPct: { x: 86, y: 46 },
        syncKeywords: ["most acute need", "quadrant by quadrant", "optimize the use of time"]
      }
    ],
    scenarios: [
      {
        id: "sc-4-factors",
        labelAr: "1. عوامل الخطة الـ 4 والسن الأشد تضرراً",
        badgeEn: "4 Factors & Severity Priority",
        duration: 7,
        highlightTargetId: "p5-t2-factors",
        defaultParam: 22,
        focus: { cx: 0.18, cy: 0.46, scale: 1.82 },
        seeIq: "طاحن متضرر بعمق وواصل التسوس قريب من حجرة العصب مقارنة بحالته المتبقية",
        whyIq: "لازم نقيّم remaining tooth structure والوظيفة والجمالية والهدف العام ونقدّم أكثر سن يوجع أو أعمق آفة أو أضعف سن",
        tipIq: "ميز بالعدد: عوامل تخطيط السن الفردي 4 أما اعتبارات التسلسل فهي 3 أهمها الـ Severity",
        tipEn: "Consideration of four factors: 1. remaining tooth structure 2. functional need 3. esthetic needs 4. final objective"
      },
      {
        id: "sc-disease-control",
        labelAr: "2. حشوات مرحلة الـ Disease-Control",
        badgeEn: "Direct Restorations (Amalgam / Composite / GI)",
        duration: 7,
        highlightTargetId: "p5-t2-materials",
        defaultParam: 55,
        focus: { cx: 0.50, cy: 0.49, scale: 1.8 },
        seeIq: "ثلاث تيجان ترميمية مباشرة جنب بعض: Amalgam فضي و Resin composite بلون السن و Glass ionomer ناعم",
        whyIq: "حتى نوقف التسوس النشط سريعاً ونسيطر على المرض قبل التركيبات النهائية ضمن 3 اعتبارات: الشدة والجمال والوقت",
        tipIq: "الـ Disease-control phase تعتمد على 3 اعتبارات: Severity و Esthetic needs و Effective use of time",
        tipEn: "sequence of treatment within the disease-control phase is dictated by three considerations: 1. Severity 2. Esthetic 3. Effective use of time"
      },
      {
        id: "sc-quadrant",
        labelAr: "3. الإنجاز Quadrant by Quadrant",
        badgeEn: "Quadrant by Quadrant Strategy",
        duration: 8,
        highlightTargetId: "p5-t2-quadrant",
        defaultParam: 90,
        focus: { cx: 0.825, cy: 0.48, scale: 1.78 },
        seeIq: "قوس الفك العلوي يظهر فيه ربع واحد منور بالكامل ومرمم بالتتابع بينما بقية الأرباع هادئة",
        whyIq: "البدء بالـ most acute need ثم إكمال الحشوات ربعاً بربع (quadrant by quadrant) يستثمر التخدير والوقت بأعلى كفاءة",
        tipIq: "قاعدة عيادة وامتحان: نعالج المنطقة الـ most acute need ونكمل الحشوات quadrant by quadrant",
        tipEn: "When possible the restorations should be completed quadrant by quadrant to optimize the use of time."
      }
    ],
    drawOverlay(ctx, vw, vh, tNorm, st, toPx, helpers) {
      const sc = st.scenario;
      helpers.drawFocusAperture(ctx, { x: sc.focus.cx, y: sc.focus.cy }, 0.19, 0.26);
      if (sc.id === "sc-4-factors") {
        const les = toPx(0.18, 0.37);
        const pulp = toPx(0.18, 0.49);
        helpers.drawFlowTrack(ctx, [les, pulp], tNorm, "#EF4444", { width: 2.5, showTip: true });
        helpers.drawShockRings(ctx, les.x, les.y, tNorm, 26, "#EF4444");
        helpers.drawCanvasPill(ctx, toPx(0.18, 0.20).x, toPx(0.18, 0.20).y, "Deepest / Most Debilitated First", "#EF4444");
      } else if (sc.id === "sc-disease-control") {
        const a = toPx(0.405, 0.49);
        const b = toPx(0.50, 0.49);
        const c = toPx(0.595, 0.49);
        helpers.drawFlowTrack(ctx, [a, b, c], tNorm, "#38BDF8", { width: 2.2, showTip: true });
        helpers.drawCanvasPill(ctx, b.x, toPx(0.50, 0.28).y, "Amalgam · Composite · Glass Ionomer", "#38BDF8");
      } else {
        const q1 = toPx(0.84, 0.31);
        const q2 = toPx(0.915, 0.47);
        const q3 = toPx(0.915, 0.57);
        helpers.drawFlowTrack(ctx, [q1, q2, q3], tNorm, "#10B981", { width: 2.5, showTip: true });
        helpers.drawCanvasPill(ctx, toPx(0.825, 0.21).x, toPx(0.825, 0.21).y, "Quadrant by Quadrant", "#10B981");
      }
    }
  }
};

export { TOPIC_STUDIOS };
