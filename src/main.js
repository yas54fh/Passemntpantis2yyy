import { ACADEMY_PAGES, PAGE_REVIEWS, HIGH_YIELD_REVIEW } from "./data/lectureData.js";
import { MCQ_BANK } from "./data/mcqBank.js";
import { lookupLiteralWord, lookupLiteralSelection } from "./data/literalDict.js";
import { cleanupAllStudios, mountMediaStudio } from "./mediaStudio.js";

const PAGES = ACADEMY_PAGES;
const REVIEWS = PAGE_REVIEWS;
const HIGH_YIELD = HIGH_YIELD_REVIEW;
const QBANK = MCQ_BANK;

window.ACADEMY_PAGES = PAGES;
window.PAGE_REVIEWS = REVIEWS;
window.HIGH_YIELD_REVIEW = HIGH_YIELD;
window.MCQ_BANK = QBANK;
window.VisualSimEngine = {
  cleanupAll: cleanupAllStudios,
  mountTopicVisual: (topic) => {
    if (!topic || !topic.id) return;
    const stage = document.getElementById("vis-" + topic.id);
    if (!stage) return;
    mountMediaStudio(stage, topic);
  }
};

const STORAGE_KEY = "dr_yaser_operative_eval2_v1";
const IDB_NAME = "DrYaserOperativeEval2DB";

const state = {
  theme: "light",
  currentView: "lecture",
  currentPage: 1,
  completedPages: [],
  completedTopics: [],
  bookmarkedTopics: [],
  reviewCompletedTopics: [],
  reviewHardTopics: [],
  answeredMcqs: {},
  testHistory: []
};

function applyTheme(t) {
  state.theme = t === "dark" ? "dark" : "light";
  document.documentElement.classList.toggle("dark", state.theme === "dark");
}

function saveToIdb(payload) {
  if (!window.indexedDB) return;
  try {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("academyState")) {
        db.createObjectStore("academyState", { keyPath: "id" });
      }
    };
    req.onsuccess = (e) => {
      const db = e.target.result;
      const tx = db.transaction(["academyState"], "readwrite");
      tx.objectStore("academyState").put({
        id: "main",
        data: payload,
        updatedAt: Date.now()
      });
    };
  } catch {
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        Object.keys(state).forEach((k) => {
          const val = parsed[k];
          if (val !== void 0) {
            state[k] = val;
          }
        });
      }
    }
  } catch {
  }
  if (state.currentPage < 1 || state.currentPage > PAGES.length) {
    state.currentPage = 1;
  }
  applyTheme(state.theme);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
  }
  saveToIdb(state);
  updateGlobalProgressUI();
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escAllowHl(str) {
  return esc(str)
    .replace(
      /&lt;mark class=&quot;(hl-(?:def|func|cause|warn|class|diff|num|exam|explain))&quot;(?: data-pair=&quot;\d+&quot;)?&gt;/g,
      '<mark class="$1">'
    )
    .replace(/&lt;\/mark&gt;/g, "</mark>");
}

function stripHtml(html) {
  const d = document.createElement("div");
  d.innerHTML = html || "";
  return (d.textContent || "").trim();
}

function showToast(msg) {
  const el = document.getElementById("toastBanner");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  window.clearTimeout(window.__toastTimer);
  window.__toastTimer = window.setTimeout(() => {
    el.classList.remove("show");
  }, 2600);
}

function openDrawer() {
  document.getElementById("sideDrawer")?.classList.add("open");
  document.getElementById("drawerBackdrop")?.classList.add("open");
}

function closeDrawer() {
  document.getElementById("sideDrawer")?.classList.remove("open");
  document.getElementById("drawerBackdrop")?.classList.remove("open");
}

function updateGlobalProgressUI() {
  const totalTopics = PAGES.reduce((acc, p) => acc + p.topics.length, 0);
  const pct = totalTopics ? Math.round((state.completedTopics.length / totalTopics) * 100) : 0;
  const fill = document.getElementById("globalProgressFill");
  if (fill) fill.style.width = pct + "%";

  const resBtn = document.getElementById("resumeStudyBtn");
  if (resBtn) {
    resBtn.textContent =
      state.currentPage > 1 ? "استئناف من الصفحة " + state.currentPage : "ابدأ من الصفحة 1";
  }

  const drawerGrid = document.getElementById("drawerPagesGrid");
  if (drawerGrid) {
    drawerGrid.innerHTML = PAGES.map((p) => {
      let cls = "drawer-page-chip";
      if (p.pageNumber === state.currentPage) cls += " current";
      else if (state.completedPages.indexOf(p.pageNumber) !== -1) cls += " done";
      return '<button class="' + cls + '" data-jump-page="' + p.pageNumber + '">' + p.pageNumber + "</button>";
    }).join("");
    drawerGrid.querySelectorAll("[data-jump-page]").forEach((b) => {
      b.addEventListener("click", () => {
        const pn = Number(b.getAttribute("data-jump-page"));
        closeDrawer();
        switchView("lecture");
        goToPage(pn);
      });
    });
  }
}

function switchView(view, skipScrollTop = false) {
  const normalized = view === "review" || view === "qbank" ? view : "lecture";
  state.currentView = normalized;
  saveState();
  document.querySelectorAll(".nav-tab").forEach((t) => {
    t.classList.toggle("active", t.getAttribute("data-view") === normalized);
  });
  document.querySelectorAll(".drawer-section-btn").forEach((t) => {
    t.classList.toggle("active", t.getAttribute("data-drawer-view") === normalized);
  });
  document.getElementById("viewLecture")?.classList.toggle("hidden", normalized !== "lecture");
  document.getElementById("viewReview")?.classList.toggle("hidden", normalized !== "review");
  document.getElementById("viewQbank")?.classList.toggle("hidden", normalized !== "qbank");
  if (normalized === "lecture") renderLecturePage(state.currentPage);
  if (normalized === "review") renderFocusedReviewView();
  if (normalized === "qbank") renderQbankView();
  if (!skipScrollTop) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function openLightbox(title, html) {
  const titleEl = document.getElementById("lightboxTitle");
  const bodyEl = document.getElementById("lightboxBody");
  if (titleEl) titleEl.textContent = title;
  if (bodyEl) bodyEl.innerHTML = html;
  document.getElementById("lightboxOverlay")?.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  document.getElementById("lightboxOverlay")?.classList.remove("open");
  const bodyEl = document.getElementById("lightboxBody");
  if (bodyEl) bodyEl.innerHTML = "";
  document.body.style.overflow = "";
}

function findTopic(topicId) {
  for (let i = 0; i < PAGES.length; i++) {
    for (let j = 0; j < PAGES[i].topics.length; j++) {
      if (PAGES[i].topics[j].id === topicId) {
        return { page: PAGES[i], topic: PAGES[i].topics[j] };
      }
    }
  }
  return null;
}

function openTopicReviewLightbox(topicId) {
  const res = findTopic(topicId);
  if (!res) return;
  const t = res.topic;
  const rev = t.review || { focusPoints: [], terms: [], compare: null };
  const isRevDone = state.reviewCompletedTopics.indexOf(t.id) !== -1;
  const isHard = state.reviewHardTopics.indexOf(t.id) !== -1;

  let html =
    '<div style="margin-bottom:16px;"><div style="font-size:0.85rem; color:var(--turquoise); font-weight:800;">' +
    esc(t.indexLabel) +
    '</div><div class="ltr" style="font-size:1.15rem; font-weight:800; color:var(--navy);">' +
    esc(t.titleEn) +
    '</div><div style="color:var(--text-secondary); font-weight:700;">' +
    esc(t.titleAr) +
    "</div></div>";

  if (rev.simpleWay) {
    html +=
      '<div style="padding:14px 16px; border-radius:12px; background:var(--gold-bg); border:1px solid rgba(180,138,62,0.34); margin-bottom:16px;"><div style="font-weight:800; color:var(--gold); margin-bottom:6px; font-size:0.95rem;">أبسط طريقة تفهمها:</div><div style="font-weight:600; color:var(--text-primary); line-height:1.75;">' +
      escAllowHl(rev.simpleWay) +
      "</div></div>";
  }

  html +=
    '<div style="padding:16px; border-radius:12px; background:var(--bg-canvas); border:1px solid var(--border-hairline); margin-bottom:16px;"><div style="font-weight:800; color:var(--navy); margin-bottom:10px;">أبرز النقاط المركزة للامتحان:</div><ul style="padding-right:18px; display:flex; flex-direction:column; gap:8px;">';
  (rev.focusPoints || []).forEach((pt) => {
    html += "<li>" + escAllowHl(pt) + "</li>";
  });
  html += "</ul></div>";

  if (rev.terms && rev.terms.length) {
    html +=
      '<div style="font-weight:800; color:var(--navy); margin-bottom:10px;">بطاقات استرجاع المصطلحات (اضغط لكشف الشرح):</div><div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(230px,1fr)); gap:10px; margin-bottom:16px;">';
    rev.terms.forEach((term) => {
      html +=
        `<div class="flashcard" onclick="this.querySelector('.fc-ans').classList.toggle('hidden')"><div class="ltr" style="font-weight:800; color:var(--navy);">` +
        esc(term.en) +
        '</div><div style="font-size:0.78rem; color:var(--turquoise); margin-top:4px;">اضغط هنا لإظهار المعنى</div><div class="fc-ans hidden" style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border-strong); font-size:0.9rem;">' +
        escAllowHl(term.iq) +
        "</div></div>";
    });
    html += "</div>";
  }

  if (rev.compare) {
    html +=
      '<div style="padding:16px; border-radius:12px; background:var(--turquoise-bg); border:1px solid rgba(13,148,136,0.25); margin-bottom:16px;"><div style="font-weight:800; color:var(--navy); margin-bottom:10px;">' +
      escAllowHl(rev.compare.title) +
      '</div><div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:12px;"><div style="background:var(--bg-surface); padding:12px; border-radius:8px;"><div style="font-weight:800; color:var(--turquoise);">' +
      escAllowHl(rev.compare.aLabel) +
      "</div><div>" +
      escAllowHl(rev.compare.aText) +
      '</div></div><div style="background:var(--bg-surface); padding:12px; border-radius:8px;"><div style="font-weight:800; color:var(--gold);">' +
      escAllowHl(rev.compare.bLabel) +
      "</div><div>" +
      escAllowHl(rev.compare.bText) +
      "</div></div></div></div>";
  }

  html +=
    '<div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:space-between; padding-top:12px; border-top:1px solid var(--border-hairline);"><button class="btn-primary" id="lbMarkRevDone">' +
    (isRevDone ? "تمت مراجعة هذا الموضوع" : "تثبيت إتمام المراجعة") +
    '</button><button class="btn-secondary" id="lbToggleHard">' +
    (isHard ? "محدد كموضوع يحتاج تكراراً" : "إضافة لقائمة التكرار الصعب") +
    "</button></div>";

  openLightbox("مراجعة الموضوع: " + t.titleAr, html);

  document.getElementById("lbMarkRevDone")?.addEventListener("click", function () {
    if (state.reviewCompletedTopics.indexOf(t.id) === -1) {
      state.reviewCompletedTopics.push(t.id);
    }
    saveState();
    this.textContent = "تمت مراجعة هذا الموضوع";
    showToast("تم حفظ تقدم مراجعة الموضوع");
  });

  document.getElementById("lbToggleHard")?.addEventListener("click", function () {
    const idx = state.reviewHardTopics.indexOf(t.id);
    if (idx === -1) {
      state.reviewHardTopics.push(t.id);
      this.textContent = "محدد كموضوع يحتاج تكراراً";
      showToast("أضيف إلى قائمة التكرار");
    } else {
      state.reviewHardTopics.splice(idx, 1);
      this.textContent = "إضافة لقائمة التكرار الصعب";
      showToast("أزيل من قائمة التكرار");
    }
    saveState();
  });
}

function openPageReviewLightbox(pageNum) {
  const pr = REVIEWS[pageNum];
  if (!pr) return;
  let html = "";
  if (pr.simpleWay) {
    html +=
      '<div style="padding:14px 16px; border-radius:12px; background:var(--turquoise-bg); border:1px solid rgba(13,148,136,0.3); margin-bottom:16px;"><div style="font-weight:800; color:var(--turquoise); margin-bottom:6px; font-size:0.95rem;">أبسط طريقة تفهم بيها زبدة الصفحة:</div><div style="font-weight:600; color:var(--text-primary); line-height:1.75;">' +
      escAllowHl(pr.simpleWay) +
      "</div></div>";
  }
  html +=
    '<div style="padding:16px; border-radius:12px; background:var(--bg-canvas); border:1px solid var(--border-hairline); margin-bottom:16px;"><div style="font-weight:800; color:var(--navy); margin-bottom:10px;">الخلاصة الكاملة للصفحة ' +
    pageNum +
    ':</div><ul style="padding-right:18px; display:flex; flex-direction:column; gap:8px;">';
  (pr.takeaways || []).forEach((item) => {
    html += "<li>" + escAllowHl(item) + "</li>";
  });
  html += "</ul></div>";
  html +=
    '<div style="padding:16px; border-radius:12px; background:var(--gold-bg); border:1px solid rgba(180,138,62,0.30);"><div style="font-weight:800; color:var(--gold); margin-bottom:8px;">مهم وراد بالامتحان في هذه الصفحة:</div><ul style="padding-right:18px; display:flex; flex-direction:column; gap:6px;">';
  (pr.traps || []).forEach((tr) => {
    html += "<li>" + escAllowHl(tr) + "</li>";
  });
  html += "</ul></div>";
  openLightbox(pr.title, html);
}

const LEVEL_AR = {
  easy: "سهل",
  medium: "متوسط",
  hard: "صعب",
  precise: "دقيق جداً",
  application: "تطبيقي",
  clinical: "سؤال سريري"
};

function jumpToQuestionStudyLocation(q) {
  if (!q) return;
  closeLightbox();
  switchView("lecture", true);
  goToPage(q.page || 1, true);

  window.setTimeout(() => {
    document.querySelectorAll(".study-jump-focus").forEach((el) => {
      el.classList.remove("study-jump-focus");
    });

    const mount = document.getElementById("lecturePageMount");
    if (!mount) return;
    const topicEl = q.topicId
      ? document.getElementById("topic-" + q.topicId)
      : mount.querySelector(".topic-section");
    const scope = topicEl || mount;
    const pairs = Array.from(scope.querySelectorAll(".segment-pair"));

    let targetPair =
      typeof q.segmentIndex === "number" && pairs[q.segmentIndex]
        ? pairs[q.segmentIndex]
        : null;

    if (!targetPair && q.anchorText) {
      const needle = String(q.anchorText).trim().toLowerCase();
      targetPair =
        pairs.find((p) => {
          const txt = (p.querySelector(".en-block")?.textContent || "").toLowerCase();
          return txt.indexOf(needle) !== -1;
        }) || null;
    }

    if (!targetPair) {
      targetPair = pairs[0] || topicEl || scope;
    }

    let pulseTarget = targetPair;
    if (targetPair && q.pairId) {
      const pairMarks = targetPair.querySelectorAll('mark[data-pair="' + q.pairId + '"]');
      if (pairMarks.length) {
        targetPair.querySelectorAll("mark.hl-pair-active").forEach((m) => {
          m.classList.remove("hl-pair-active");
        });
        pairMarks.forEach((m) => m.classList.add("hl-pair-active"));
      }
    }

    if (targetPair && q.anchorText) {
      const needle = String(q.anchorText).trim().toLowerCase();
      const blocks = targetPair.querySelectorAll(".en-block li, .en-block p, .en-block h4");
      for (let i = 0; i < blocks.length; i++) {
        if ((blocks[i].textContent || "").toLowerCase().indexOf(needle) !== -1) {
          pulseTarget = blocks[i];
          break;
        }
      }
    }

    if (pulseTarget) {
      pulseTarget.scrollIntoView({ behavior: "smooth", block: "center" });
      pulseTarget.classList.add("study-jump-focus");
      window.clearTimeout(window.__studyJumpTimer);
      window.__studyJumpTimer = window.setTimeout(() => {
        pulseTarget.classList.remove("study-jump-focus");
      }, 4500);
    }

    showToast("تم الانتقال لموضع السؤال في الملزمة");
  }, 90);
}

function buildExpHtml(q, chosen) {
  const ok = chosen === q.correctIndex;
  let h =
    '<div style="font-weight:800; color:' +
    (ok ? "#059669" : "#DC2626") +
    '; margin-bottom:6px;">' +
    (ok
      ? "إجابة صحيحة! أحسنت يا دكتور"
      : "إجابة خاطئة — الإجابة الصحيحة هي الاختيار " + String.fromCharCode(65 + q.correctIndex)) +
    '</div><div style="margin-bottom:8px;"><strong>لماذا هي الصحيحة؟</strong> ' +
    esc(q.whyCorrectIq) +
    "</div>";
  if (q.whyWrongIq && q.whyWrongIq.length) {
    h +=
      '<div style="font-size:0.84rem; color:var(--text-secondary);"><strong>تحليل بقية الخيارات:</strong><ul style="padding-right:18px; margin-top:4px;">';
    q.whyWrongIq.forEach((w, i) => {
      h += "<li><strong>" + String.fromCharCode(65 + i) + ":</strong> " + esc(w) + "</li>";
    });
    h += "</ul></div>";
  }
  h +=
    '<div class="mcq-jump-study-wrap"><button type="button" class="mcq-jump-study-btn" data-jump-study="' +
    esc(q.id) +
    '"><span>الرجوع لموضع السؤال في الملزمة للدراسة</span><span aria-hidden="true">&#8592;</span></button></div>';
  return h;
}

function renderQuizCardsInto(mountEl, questions, titleContext) {
  if (!mountEl) return;
  if (!questions.length) {
    mountEl.innerHTML =
      '<div style="padding:20px; text-align:center; color:var(--text-muted);">لا توجد أسئلة مطابقة للتصفية الحالية.</div>';
    return;
  }

  const scoreBox = document.createElement("div");
  scoreBox.style.cssText =
    "padding:12px 16px; border-radius:10px; background:var(--turquoise-bg); border:1px solid rgba(13,148,136,0.25); margin-bottom:16px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;";
  mountEl.innerHTML = "";
  mountEl.appendChild(scoreBox);

  const updateScore = () => {
    let ans = 0;
    let cor = 0;
    questions.forEach((q) => {
      const r = state.answeredMcqs[q.id];
      if (r) {
        ans++;
        if (r.correct) cor++;
      }
    });
    scoreBox.innerHTML =
      '<div style="font-weight:800; color:var(--navy);">نتيجتك في ' +
      esc(titleContext) +
      ': <span class="tabular-nums" style="color:var(--turquoise);">' +
      cor +
      " / " +
      questions.length +
      "</span> (المُجاب: " +
      ans +
      ')</div><button type="button" class="btn-secondary" data-reset-quiz style="padding:6px 12px; font-size:0.8rem;">إعادة اختبار هذه المجموعة</button>';
    scoreBox.querySelector("[data-reset-quiz]")?.addEventListener("click", () => {
      questions.forEach((q) => {
        delete state.answeredMcqs[q.id];
      });
      saveState();
      renderQuizCardsInto(mountEl, questions, titleContext);
    });
  };

  questions.forEach((q, idx) => {
    const card = document.createElement("div");
    card.className = "mcq-card";
    const prev = state.answeredMcqs[q.id];
    let html =
      '<div class="mcq-meta">سؤال ' +
      (idx + 1) +
      " من " +
      questions.length +
      " · صفحة " +
      q.page +
      " · المستوى: " +
      (LEVEL_AR[q.level] || q.level) +
      '</div><div class="mcq-question-en">' +
      esc(q.qEn) +
      '</div><div class="mcq-question-iq">' +
      esc(q.qIq) +
      '</div><div class="mcq-options">';
    q.options.forEach((opt, oi) => {
      let cls = "mcq-option-btn";
      if (prev) {
        if (oi === q.correctIndex) cls += " correct";
        else if (oi === prev.selected) cls += " wrong";
      }
      html +=
        '<button type="button" class="' +
        cls +
        '" data-oi="' +
        oi +
        '" ' +
        (prev ? "disabled" : "") +
        '><span class="mcq-opt-en">' +
        String.fromCharCode(65 + oi) +
        ". " +
        esc(opt) +
        '</span><span class="mcq-opt-iq">' +
        esc(q.optionsIq[oi]) +
        "</span></button>";
    });
    html +=
      '</div><div class="mcq-explanation ' +
      (prev ? "" : "hidden") +
      '">' +
      (prev ? buildExpHtml(q, prev.selected) : "") +
      "</div>";
    card.innerHTML = html;
    mountEl.appendChild(card);

    const bindJump = () => {
      card.querySelector("[data-jump-study]")?.addEventListener("click", () => {
        jumpToQuestionStudyLocation(q);
      });
    };
    if (prev) bindJump();

    card.querySelectorAll(".mcq-option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.getAttribute("data-oi"));
        const ok = chosen === q.correctIndex;
        state.answeredMcqs[q.id] = {
          selected: chosen,
          correct: ok,
          ts: Date.now()
        };
        state.testHistory.push({
          id: q.id,
          page: q.page,
          topicId: q.topicId,
          correct: ok,
          ts: Date.now()
        });
        if (state.testHistory.length > 300) state.testHistory.shift();
        saveState();

        card.querySelectorAll(".mcq-option-btn").forEach((b2, bIdx) => {
          b2.disabled = true;
          if (bIdx === q.correctIndex) b2.classList.add("correct");
          else if (bIdx === chosen && !ok) b2.classList.add("wrong");
        });
        const exp = card.querySelector(".mcq-explanation");
        if (exp) {
          exp.innerHTML = buildExpHtml(q, chosen);
          exp.classList.remove("hidden");
          bindJump();
        }
        updateScore();
      });
    });
  });

  updateScore();
}

function openTopicQuizLightbox(topicId) {
  const res = findTopic(topicId);
  if (!res) return;
  const qs = QBANK.filter((q) => q.topicId === topicId);
  openLightbox("اختبار الموضوع: " + res.topic.titleAr, '<div id="lbQuizHost"></div>');
  renderQuizCardsInto(document.getElementById("lbQuizHost"), qs, res.topic.titleAr);
}

function openPageQuizLightbox(pageNum) {
  const qs = QBANK.filter((q) => q.page === pageNum);
  openLightbox("جميع أسئلة الصفحة " + pageNum, '<div id="lbPageQuizHost"></div>');
  renderQuizCardsInto(document.getElementById("lbPageQuizHost"), qs, "الصفحة " + pageNum);
}

/* =====================================================================
   Interactive Standard Arabic Literal Translation Bar (.en-block ONLY)
   ===================================================================== */
let activeLiteralCleanup = null;

function dismissActiveLiteralPopover() {
  if (typeof activeLiteralCleanup === "function") {
    activeLiteralCleanup();
    activeLiteralCleanup = null;
  }
}

function isSentenceEndingPeriod(textAfterDot, wordToken) {
  const clean = wordToken.replace(/["'()[\]]/g, "");
  if (/^(e\.g|i\.e|vs|etc|dr|fig|no|approx|max|min)\.$/i.test(clean)) return false;
  if (/^([A-Za-z]|\d{1,2})\.$/.test(clean)) return false;
  if (!textAfterDot || /^\s/.test(textAfterDot)) return true;
  return false;
}

function tokenizeEnBlockWords(enBlock) {
  let sentenceIdx = 0;
  let wordCounter = 0;
  const BLOCK_TAGS = new Set(["H3", "H4", "P", "LI", "TR", "TH", "TD", "DIV"]);

  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const val = node.nodeValue || "";
      if (!val.trim()) return;
      const frag = document.createDocumentFragment();
      const parts = val.split(/(\s+)/);
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!part) continue;
        if (/^\s+$/.test(part) || !/[A-Za-z0-9]/.test(part)) {
          frag.appendChild(document.createTextNode(part));
          if (part.indexOf(".") !== -1 || part.indexOf("?") !== -1 || part.indexOf("!") !== -1) {
            sentenceIdx++;
          }
        } else {
          const span = document.createElement("span");
          span.className = "en-word";
          span.setAttribute("data-sidx", String(sentenceIdx));
          span.setAttribute("data-widx", String(wordCounter++));
          span.textContent = part;
          frag.appendChild(span);

          const nextPart = parts[i + 1] || "";
          if (part.endsWith(".") && isSentenceEndingPeriod(nextPart, part)) {
            sentenceIdx++;
          } else if (part.endsWith("?") || part.endsWith("!")) {
            sentenceIdx++;
          }
        }
      }
      node.parentNode.replaceChild(frag, node);
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.classList.contains("en-literal-popover") || node.classList.contains("en-word")) return;

    const tag = node.tagName;
    if (tag === "BR" || tag === "HR") {
      sentenceIdx++;
      return;
    }

    const isBlock = BLOCK_TAGS.has(tag);
    if (isBlock) sentenceIdx++;

    const children = Array.from(node.childNodes);
    children.forEach((ch) => walk(ch));

    if (isBlock) sentenceIdx++;
  };

  Array.from(enBlock.childNodes).forEach((ch) => walk(ch));
}

function doesRangeSelectWord(range, wordEl) {
  const tn = wordEl.firstChild;
  if (!tn || tn.nodeType !== Node.TEXT_NODE) return false;
  const val = tn.nodeValue || "";
  const len = val.length;
  if (!len) return false;

  if (range.startContainer === tn && range.endContainer === tn) {
    return range.endOffset > range.startOffset && val.slice(range.startOffset, range.endOffset).trim().length > 0;
  }
  if (range.startContainer === tn) {
    return range.startOffset < len && val.slice(range.startOffset).trim().length > 0;
  }
  if (range.endContainer === tn) {
    return range.endOffset > 0 && val.slice(0, range.endOffset).trim().length > 0;
  }
  try {
    return range.isPointInRange(tn, 0) && range.isPointInRange(tn, len);
  } catch {
    return false;
  }
}

function getSelectedEnWords(enBlock) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return [];
  const range = sel.getRangeAt(0);
  if (!enBlock.contains(range.commonAncestorContainer)) return [];
  const startEl = range.startContainer.nodeType === Node.ELEMENT_NODE ? range.startContainer : range.startContainer.parentElement;
  if (startEl && startEl.closest && startEl.closest(".en-literal-popover")) return [];

  const str = sel.toString().trim();
  if (!str || !/[A-Za-z0-9]/.test(str)) return [];

  const words = Array.from(enBlock.querySelectorAll(".en-word"));
  const hit = [];
  for (let i = 0; i < words.length; i++) {
    if (doesRangeSelectWord(range, words[i])) {
      hit.push(words[i]);
    }
  }
  return hit;
}

function showLiteralPopover(enBlock, wordEls, opts) {
  dismissActiveLiteralPopover();
  if (!enBlock || !wordEls || !wordEls.length) return;

  wordEls.forEach((w) => w.classList.add("en-word-selected"));
  const anchorEl = wordEls[wordEls.length - 1];

  const pop = document.createElement("div");
  pop.className = "en-literal-popover";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "الترجمة الحرفية الفصيحة");

  let html =
    '<div class="en-literal-head"><span class="en-literal-badge">' +
    esc(opts.badge) +
    '</span><button type="button" class="en-literal-close" aria-label="إغلاق الترجمة">&times;</button></div>' +
    '<div class="en-literal-source">' +
    esc(opts.sourceText) +
    '</div><div class="en-literal-text">' +
    esc(opts.arabicText) +
    "</div>";

  if (opts.canExpand) {
    html +=
      '<div class="en-literal-actions"><span style="font-size:0.74rem; color:var(--text-muted);">اضغط لتوسيع الترجمة لكل الجملة</span><button type="button" class="en-literal-expand-btn">توسيع للجملة كاملة</button></div>';
  }

  pop.innerHTML = html;
  enBlock.appendChild(pop);

  const blockRect = enBlock.getBoundingClientRect();
  const anchorRect = anchorEl.getBoundingClientRect();
  const popWidth = pop.offsetWidth || 280;
  const maxLeft = Math.max(8, enBlock.clientWidth - popWidth - 8);
  let left = anchorRect.left - blockRect.left;
  if (left > maxLeft) left = maxLeft;
  if (left < 8) left = 8;

  const top = anchorRect.bottom - blockRect.top + 8;
  pop.style.left = left + "px";
  pop.style.top = top + "px";

  const cleanup = () => {
    wordEls.forEach((w) => w.classList.remove("en-word-selected"));
    pop.remove();
  };
  activeLiteralCleanup = cleanup;

  pop.querySelector(".en-literal-close")?.addEventListener("click", (e) => {
    e.stopPropagation();
    dismissActiveLiteralPopover();
  });

  if (opts.canExpand && typeof opts.onExpand === "function") {
    pop.querySelector(".en-literal-expand-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      opts.onExpand();
    });
  }
}

function initEnglishLiteralTranslator(mount) {
  if (!mount) return;
  dismissActiveLiteralPopover();

  mount.querySelectorAll(".en-block").forEach((enBlock) => {
    tokenizeEnBlockWords(enBlock);
    let rangeTimer = 0;

    const showWordPopover = (wordEl) => {
      const rawWord = wordEl.textContent || "";
      const sidx = wordEl.getAttribute("data-sidx");
      const sentenceEls = Array.from(
        enBlock.querySelectorAll('.en-word[data-sidx="' + sidx + '"]')
      );
      const sentenceText = sentenceEls.map((w) => w.textContent || "").join(" ").trim();
      const wordTranslation = lookupLiteralWord(rawWord);

      showLiteralPopover(enBlock, [wordEl], {
        badge: "الترجمة الحرفية الفصيحة",
        sourceText: rawWord.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "") || rawWord,
        arabicText: wordTranslation,
        canExpand: sentenceEls.length > 1,
        onExpand: () => {
          const fullArabic = lookupLiteralSelection(sentenceText, sentenceText);
          showLiteralPopover(enBlock, sentenceEls, {
            badge: "الترجمة الحرفية الفصيحة للجملة",
            sourceText: sentenceText,
            arabicText: fullArabic,
            canExpand: false
          });
        }
      });
    };

    enBlock.addEventListener("click", (e) => {
      if (e.target.closest(".en-literal-popover")) return;
      if (Date.now() - (window.__lastEnRangeSelectAt || 0) < 400) return;
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && sel.toString().trim().length >= 1) return;

      const wordEl = e.target.closest(".en-word");
      if (!wordEl || !enBlock.contains(wordEl)) return;
      showWordPopover(wordEl);
    });

    const handleRangeSelect = (ev) => {
      if (ev?.target?.closest && ev.target.closest(".en-literal-popover")) return;
      window.clearTimeout(rangeTimer);
      rangeTimer = window.setTimeout(() => {
        const hitWords = getSelectedEnWords(enBlock);
        if (!hitWords.length) return;

        window.__lastEnRangeSelectAt = Date.now();
        if (hitWords.length === 1) {
          showWordPopover(hitWords[0]);
        } else {
          const selectedText = hitWords.map((w) => w.textContent || "").join(" ").trim();
          const uniqueSidx = Array.from(new Set(hitWords.map((w) => w.getAttribute("data-sidx"))));
          const sameSentenceEls =
            uniqueSidx.length === 1
              ? Array.from(enBlock.querySelectorAll('.en-word[data-sidx="' + uniqueSidx[0] + '"]'))
              : [];
          const fullSentenceText = sameSentenceEls.map((w) => w.textContent || "").join(" ").trim();
          const isFullSentence =
            sameSentenceEls.length > 0 && hitWords.length === sameSentenceEls.length;
          const arabicText = lookupLiteralSelection(selectedText, fullSentenceText);

          showLiteralPopover(enBlock, hitWords, {
            badge: isFullSentence
              ? "الترجمة الحرفية الفصيحة للجملة"
              : "الترجمة الحرفية الفصيحة للتحديد",
            sourceText: selectedText,
            arabicText,
            canExpand: false
          });
        }
        try {
          window.getSelection()?.removeAllRanges();
        } catch {
        }
      }, 24);
    };

    enBlock.addEventListener("mouseup", handleRangeSelect);
    enBlock.addEventListener("touchend", handleRangeSelect);
  });

  if (!window.__litGlobalDismissBound) {
    window.__litGlobalDismissBound = true;
    document.addEventListener("mousedown", (e) => {
      if (e.target.closest(".en-literal-popover") || e.target.closest(".en-word")) return;
      dismissActiveLiteralPopover();
    });
  }
}

function goToPage(pageNum, skipScrollTop = false) {
  let target = pageNum;
  if (target < 1) target = 1;
  if (target > PAGES.length) target = PAGES.length;
  state.currentPage = target;
  saveState();
  renderLecturePage(target);
  if (!skipScrollTop) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function renderLecturePage(pageNum) {
  dismissActiveLiteralPopover();
  cleanupAllStudios();
  const pageObj = PAGES.find((p) => p.pageNumber === pageNum) || PAGES[0];
  if (!pageObj) return;

  const pills = document.getElementById("pagePillsContainer");
  if (pills) {
    pills.innerHTML = PAGES.map((p) => {
      let cls = "page-step-btn";
      if (p.pageNumber === pageObj.pageNumber) cls += " active";
      else if (state.completedPages.indexOf(p.pageNumber) !== -1) cls += " completed";
      return '<button class="' + cls + '" data-nav-page="' + p.pageNumber + '">صفحة ' + p.pageNumber + "</button>";
    }).join("");
    pills.querySelectorAll("[data-nav-page]").forEach((b) => {
      b.addEventListener("click", () => goToPage(Number(b.getAttribute("data-nav-page"))));
    });
  }

  const prevBtn = document.getElementById("prevPageBtn");
  const nextBtn = document.getElementById("nextPageBtn");
  if (prevBtn) prevBtn.disabled = pageObj.pageNumber <= 1;
  if (nextBtn) nextBtn.disabled = pageObj.pageNumber >= PAGES.length;

  const isPageDone = state.completedPages.indexOf(pageObj.pageNumber) !== -1;
  let html =
    '<div class="page-banner"><div class="page-kicker">' +
    esc(pageObj.subtitle) +
    '</div><h2 class="page-title-ar">' +
    esc(pageObj.titleAr) +
    '</h2><div class="page-title-en">' +
    esc(pageObj.titleEn) +
    '</div><div class="page-toolbar"><div style="font-size:0.85rem; color:var(--text-muted); font-weight:700;">مواضيع هذه الصفحة: ' +
    pageObj.topics.length +
    ' مواضيع مستقلة</div><button id="togglePageCompleteBtn" class="action-chip-btn ' +
    (isPageDone ? "active" : "") +
    '">' +
    (isPageDone ? "الصفحة مكتملة" : "تحديد الصفحة كمكتملة") +
    "</button></div></div>";

  pageObj.topics.forEach((t) => {
    const isTopicDone = state.completedTopics.indexOf(t.id) !== -1;
    const isBook = state.bookmarkedTopics.indexOf(t.id) !== -1;
    const cleanSimMeta = String(t.simTitle || "").replace(
      "محاكاة 3D تفاعلية مع الشرح العراقي:",
      "استوديو تشريحي تفاعلي (4 طبقات):"
    );

    html +=
      '<article class="topic-section" id="topic-' +
      esc(t.id) +
      '"><div class="topic-header"><div><div class="topic-index">' +
      esc(t.indexLabel) +
      '</div><h3 class="topic-title-en">' +
      esc(t.titleEn) +
      '</h3><div class="topic-title-ar">' +
      esc(t.titleAr) +
      '</div></div><div class="topic-actions-inline"><button class="action-chip-btn ' +
      (isTopicDone ? "active" : "") +
      '" data-toggle-topic="' +
      esc(t.id) +
      '">' +
      (isTopicDone ? "مكتمل" : "تحديد كمكتمل") +
      '</button><button class="action-chip-btn ' +
      (isBook ? "bookmarked" : "") +
      '" data-toggle-book="' +
      esc(t.id) +
      '">' +
      (isBook ? "محفوظ للمراجعة" : "حفظ للمراجعة") +
      "</button></div></div>";

    t.segments.forEach((seg, segIdx) => {
      html +=
        '<div class="segment-pair" data-seg-idx="' +
        segIdx +
        '"><div class="en-block">' +
        seg.enHtml +
        '</div><div class="iq-block">' +
        seg.iqHtml +
        "</div></div>";
    });

    if (t.helperNote) {
      html +=
        '<div class="helper-note"><div class="helper-note-title">توضيح علمي إضافي خارج النص الأصلي للملزمة:</div><div>' +
        esc(t.helperNote) +
        "</div></div>";
    }

    html +=
      '<div class="visual-section"><div class="visual-header"><div class="visual-title"><span>تذكرها بصرياً</span></div><div class="visual-mode-meta">' +
      esc(cleanSimMeta) +
      '</div></div><div class="visual-stage paper-canvas dark-capable" id="vis-' +
      esc(t.id) +
      '"></div></div>';

    html +=
      '<div class="topic-divider"></div><div class="topic-gate-actions"><button type="button" class="gate-btn" data-open-topic-rev="' +
      esc(t.id) +
      '"><span>مراجعة هذا الموضوع</span><span>&#8592;</span></button><button type="button" class="gate-btn quiz-gate" data-open-topic-quiz="' +
      esc(t.id) +
      '"><span>اختبر نفسك في هذا الموضوع</span><span>&#8592;</span></button></div></article>';
  });

  html +=
    '<div class="page-end-divider"><span>نهاية الصفحة ' +
    pageObj.pageNumber +
    " من " +
    PAGES.length +
    '</span></div><div class="page-gate-grid"><button type="button" class="page-gate-card" id="openPageRevGateBtn"><div><div style="font-weight:800; color:var(--navy); font-size:1.05rem;">مراجعة سريعة للصفحة ' +
    pageObj.pageNumber +
    '</div><div style="font-size:0.84rem; color:var(--text-muted);">خلاصة النقاط الذهبية والمهم وراد بالامتحان</div></div><span style="font-size:1.25rem; color:var(--turquoise);">&#8592;</span></button><button type="button" class="page-gate-card" id="openPageQuizGateBtn"><div><div style="font-weight:800; color:var(--navy); font-size:1.05rem;">جميع الأسئلة التي تخص هذه الصفحة</div><div style="font-size:0.84rem; color:var(--text-muted);">اختبار شامل لكل مواضيع الصفحة ' +
    pageObj.pageNumber +
    '</div></div><span style="font-size:1.25rem; color:var(--gold);">&#8592;</span></button></div>';

  const mount = document.getElementById("lecturePageMount");
  if (!mount) return;
  mount.innerHTML = html;

  pageObj.topics.forEach((t) => {
    const stage = document.getElementById("vis-" + t.id);
    if (stage) mountMediaStudio(stage, t);
  });

  initEnglishLiteralTranslator(mount);

  document.getElementById("togglePageCompleteBtn")?.addEventListener("click", () => {
    const idx = state.completedPages.indexOf(pageObj.pageNumber);
    if (idx === -1) {
      state.completedPages.push(pageObj.pageNumber);
      pageObj.topics.forEach((t) => {
        if (state.completedTopics.indexOf(t.id) === -1) {
          state.completedTopics.push(t.id);
        }
      });
      showToast("تم تسجيل الصفحة " + pageObj.pageNumber + " كمكتملة");
    } else {
      state.completedPages.splice(idx, 1);
      showToast("تم إلغاء إكمال الصفحة " + pageObj.pageNumber);
    }
    saveState();
    renderLecturePage(pageObj.pageNumber);
  });

  mount.querySelectorAll("[data-toggle-topic]").forEach((b) => {
    b.addEventListener("click", () => {
      const tid = b.getAttribute("data-toggle-topic");
      if (!tid) return;
      const idx = state.completedTopics.indexOf(tid);
      if (idx === -1) {
        state.completedTopics.push(tid);
        showToast("تم حفظ إكمال الموضوع");
      } else {
        state.completedTopics.splice(idx, 1);
      }
      saveState();
      renderLecturePage(pageObj.pageNumber);
    });
  });

  mount.querySelectorAll("[data-toggle-book]").forEach((b) => {
    b.addEventListener("click", () => {
      const tid = b.getAttribute("data-toggle-book");
      if (!tid) return;
      const idx = state.bookmarkedTopics.indexOf(tid);
      if (idx === -1) {
        state.bookmarkedTopics.push(tid);
        showToast("تم حفظ الموضوع للمراجعة");
      } else {
        state.bookmarkedTopics.splice(idx, 1);
      }
      saveState();
      renderLecturePage(pageObj.pageNumber);
    });
  });

  mount.querySelectorAll("[data-open-topic-rev]").forEach((b) => {
    b.addEventListener("click", () => {
      const tid = b.getAttribute("data-open-topic-rev");
      if (tid) openTopicReviewLightbox(tid);
    });
  });

  mount.querySelectorAll("[data-open-topic-quiz]").forEach((b) => {
    b.addEventListener("click", () => {
      const tid = b.getAttribute("data-open-topic-quiz");
      if (tid) openTopicQuizLightbox(tid);
    });
  });

  document.getElementById("openPageRevGateBtn")?.addEventListener("click", () => openPageReviewLightbox(pageObj.pageNumber));
  document.getElementById("openPageQuizGateBtn")?.addEventListener("click", () => openPageQuizLightbox(pageObj.pageNumber));

  mount.querySelectorAll(".segment-pair").forEach((pairBox) => {
    const setPairState = (pid, active) => {
      if (!pid) return;
      pairBox.querySelectorAll('mark[data-pair="' + pid + '"]').forEach((el) => {
        el.classList.toggle("hl-pair-active", active);
      });
    };
    pairBox.querySelectorAll("mark[data-pair]").forEach((mk) => {
      const pid = mk.getAttribute("data-pair");
      mk.addEventListener("mouseenter", () => setPairState(pid, true));
      mk.addEventListener("mouseleave", () => setPairState(pid, false));
      mk.addEventListener("click", () => {
        if (Date.now() - (window.__lastEnRangeSelectAt || 0) < 400) return;
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed && sel.toString().trim().length >= 1) return;
        const on = !mk.classList.contains("hl-pair-active");
        pairBox.querySelectorAll("mark.hl-pair-active").forEach((x) => x.classList.remove("hl-pair-active"));
        setPairState(pid, on);
      });
    });
  });
}

function renderFocusedReviewView() {
  const host = document.getElementById("viewReview");
  if (!host) return;
  dismissActiveLiteralPopover();

  const selPage = host.getAttribute("data-hy-page") || "all";
  const onlyExam = host.getAttribute("data-hy-exam") === "1";

  const filtered = HIGH_YIELD.filter((c) => {
    if (selPage !== "all" && String(c.page) !== selPage) return false;
    if (onlyExam && !c.isExamImportant) return false;
    return true;
  });

  const examCount = HIGH_YIELD.filter((c) => c.isExamImportant).length;

  let h = '<div class="workspace-panel">';

  // 1) Title and concise description
  h +=
    '<div class="hy-head">' +
    '<h2 class="hy-title">المراجعة المركزة الذهبية</h2>' +
    '<p class="hy-desc">تغطية مركزة وشاملة ومبسطة جداً لأهم ما يأتي بالامتحان من جميع الصفحات الخمس. اقرأ النص الإنكليزي مع الترجمة الحرفية الفصحى بالضغط على أي كلمة أو تظليل أي جملة ثم الشرح العراقي المبسط بنفس الطبقات اللونية</p>' +
    "</div>";

  // 2) Multi-layered animated motivational message (.hy-motivate-stage) with 3 floating glass panels + note bar (NO extra subheading, NO 01/02)
  h +=
    '<div class="hy-motivate-stage">' +
    '<div class="hy-glass-panel">إذا قارئ المادة فوت سالم هاي مراجعة شاملة إن شاء الله أكثر الأشياء المهمة<br/>وإذا ما قاري المادة زين؟ هاي مراجعة تلملم بيها روحك وتضبط وضعك<br/>ما قاري؟ صارت عندك ظروف صحية؟ اقرا وتوكل على الله وإن شاء الله رب العالمين يبارك بسعيك</div>' +
    '<div class="hy-glass-panel">جنت تسخت على الإنستغرام ومكضيها طلعات؟ لو نايم؟ لو ما عندك خِلگ؟ لو متوازي وحاصر روحك لحد ما وصلت بليلة الامتحان وتنتظر المادة تدخل براسك عن طريق التخاطر؟<br/>زين هسه كافي تلوم نفسك<br/>اقرا اللي تكدر عليه وراجع اللي تگدر تلحگ عليه وروح للامتحان مرفوع الراس</div>' +
    '<div class="hy-glass-panel">وتذكر أن الامتحان مو نهاية الدنيا بس هو مسؤوليتك بهالمرحلة فلا تضيّع آخر فرصة بإيدك<br/>رب العالمين ما يضيّع تعب إنسان سعى بصدق<br/>شد حيلك وخلّي أفعالك اليوم تحچي عنك باچر<br/>الله يوفقك ويكتبلك فرحة تنسيك كل التعب</div>' +
    '<div class="hy-motivate-note">ملاحظة: هاي المراجعة مكملة لدراسة المادة ومو بديلة عنها ولا تغني عن قراءتها. لكن نعرف أكو أشخاص حالتهم وظروفهم ما سمحتلهم يكملون دراسة المنهج بالشكل المطلوب، ولهذا حاولنا نخلي هاي المراجعة عون إلهم حتى يلملمون أكبر قدر ممكن من المعلومات. الله يوفق الجميع ويبارك بسعيهم.</div>' +
    "</div>";

  // 3) Ornate Golden Quranic Frame (.hy-quran-frame)
  h +=
    '<div class="hy-quran-frame">' +
    '<svg class="hy-quran-rosette" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">' +
    '<circle cx="100" cy="100" r="88" stroke-dasharray="4 4"/>' +
    '<circle cx="100" cy="100" r="68"/>' +
    '<polygon points="100,10 120,76 186,56 140,100 186,144 120,124 100,190 80,124 14,144 60,100 14,56 80,76"/>' +
    '<polygon points="100,26 116,80 170,66 132,100 170,134 116,120 100,174 84,120 30,134 68,100 30,66 84,80" opacity="0.7"/>' +
    '<circle cx="100" cy="100" r="24"/>' +
    "</svg>" +
    '<div class="hy-quran-shimmer" aria-hidden="true"></div>' +
    '<span class="hy-quran-corner tl" aria-hidden="true"></span>' +
    '<span class="hy-quran-corner tr" aria-hidden="true"></span>' +
    '<span class="hy-quran-corner bl" aria-hidden="true"></span>' +
    '<span class="hy-quran-corner br" aria-hidden="true"></span>' +
    '<div class="hy-quran-inner">' +
    '<div class="hy-quran-basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>' +
    '<div class="hy-quran-ayah">﴿ وَقُل رَّبِّ زِدْنِي عِلْمًا ﴾</div>' +
    "</div>" +
    "</div>";

  // 4) 9-Layer Color Legend + Page Filters & "مهم وراد بالامتحان" Filter
  h +=
    '<div class="hy-controls-stack">' +
    '<div class="legend-bar" style="margin-bottom:0;">' +
    '<div style="font-size:0.85rem; font-weight:800; color:var(--navy);">دليل الطبقات اللونية التسعة:</div>' +
    '<div class="legend-items">' +
    '<span class="legend-item"><span class="legend-swatch" style="background:var(--hl-def)"></span>تعاريف</span>' +
    '<span class="legend-item"><span class="legend-swatch" style="background:var(--hl-func)"></span>وظائف ومميزات</span>' +
    '<span class="legend-item"><span class="legend-swatch" style="background:var(--hl-cause)"></span>أسباب ودواعي</span>' +
    '<span class="legend-item"><span class="legend-swatch" style="background:var(--hl-warn)"></span>أعراض ومساوئ</span>' +
    '<span class="legend-item"><span class="legend-swatch" style="background:var(--hl-class)"></span>تصنيفات</span>' +
    '<span class="legend-item"><span class="legend-swatch" style="background:var(--hl-diff)"></span>فروقات</span>' +
    '<span class="legend-item"><span class="legend-swatch" style="background:var(--hl-num)"></span>أرقام مهمة</span>' +
    '<span class="legend-item"><span class="legend-swatch" style="background:var(--hl-exam)"></span>مهم للامتحان</span>' +
    '<span class="legend-item"><span class="legend-swatch legend-swatch-explain"></span>الشرح</span>' +
    "</div>" +
    "</div>" +
    '<div class="hy-filter-bar">' +
    '<button type="button" class="hy-filter-btn ' +
    (selPage === "all" && !onlyExam ? "active" : "") +
    '" data-hy-pbtn="all">كل الصفحات (' +
    HIGH_YIELD.length +
    ")</button>" +
    PAGES.map(
      (p) =>
        '<button type="button" class="hy-filter-btn ' +
        (selPage === String(p.pageNumber) ? "active" : "") +
        '" data-hy-pbtn="' +
        p.pageNumber +
        '">صفحة ' +
        p.pageNumber +
        "</button>"
    ).join("") +
    '<button type="button" class="hy-filter-btn exam-filter ' +
    (onlyExam ? "active" : "") +
    '" id="hyExamFilterBtn">مهم وراد بالامتحان (' +
    examCount +
    ")</button>" +
    "</div>" +
    "</div>";

  // 5) Comprehensive High-Yield Review Cards
  h += '<div class="hy-cards-list">';
  if (!filtered.length) {
    h +=
      '<div style="padding:28px; text-align:center; background:var(--bg-canvas); border-radius:14px; color:var(--text-muted); font-weight:700;">لا توجد بطاقات مطابقة للتصفية الحالية</div>';
  } else {
    filtered.forEach((card) => {
      h +=
        '<article class="hy-card segment-pair" data-hy-id="' +
        esc(card.id) +
        '">' +
        '<div class="hy-card-header">' +
        '<div style="min-width:0; width:100%;">' +
        '<div class="hy-card-badges">' +
        '<span class="hy-page-pill">صفحة ' +
        card.page +
        "</span>" +
        (card.isExamImportant ? '<span class="hy-exam-pill">مهم وراد بالامتحان</span>' : "") +
        "</div>" +
        '<div class="hy-card-title-en">' +
        esc(card.titleEn) +
        "</div>" +
        '<div class="hy-card-title-ar">' +
        esc(card.titleAr) +
        "</div>" +
        "</div>" +
        "</div>" +
        '<div class="en-block">' +
        card.enHtml +
        "</div>" +
        '<div class="iq-block">' +
        card.iqHtml +
        "</div>" +
        '<div class="hy-card-footer">' +
        '<button type="button" class="hy-jump-btn" data-hy-jump="' +
        esc(card.id) +
        '"><span>الانتقال للموضع الأصلي في الملزمة</span><span aria-hidden="true">&#8592;</span></button>' +
        "</div>" +
        "</article>";
    });
  }
  h += "</div></div>";

  host.innerHTML = h;

  // Bind literal translator on all .en-block inside High-Yield Review cards
  initEnglishLiteralTranslator(host);

  // Bind 1:1 data-pair hover/click highlight sync inside each .hy-card
  host.querySelectorAll(".hy-card").forEach((cardEl) => {
    const setPairState = (pid, active) => {
      if (!pid) return;
      cardEl.querySelectorAll('mark[data-pair="' + pid + '"]').forEach((el) => {
        el.classList.toggle("hl-pair-active", active);
      });
    };
    cardEl.querySelectorAll("mark[data-pair]").forEach((mk) => {
      const pid = mk.getAttribute("data-pair");
      mk.addEventListener("mouseenter", () => setPairState(pid, true));
      mk.addEventListener("mouseleave", () => setPairState(pid, false));
      mk.addEventListener("click", () => {
        if (Date.now() - (window.__lastEnRangeSelectAt || 0) < 400) return;
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed && sel.toString().trim().length >= 1) return;
        const on = !mk.classList.contains("hl-pair-active");
        cardEl.querySelectorAll("mark.hl-pair-active").forEach((x) => x.classList.remove("hl-pair-active"));
        setPairState(pid, on);
      });
    });
  });

  // Bind page filter buttons
  host.querySelectorAll("[data-hy-pbtn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-hy-pbtn") || "all";
      host.setAttribute("data-hy-page", val);
      if (val === "all") {
        host.setAttribute("data-hy-exam", "0");
      }
      renderFocusedReviewView();
    });
  });

  // Bind "مهم وراد بالامتحان" filter button
  document.getElementById("hyExamFilterBtn")?.addEventListener("click", () => {
    host.setAttribute("data-hy-exam", onlyExam ? "0" : "1");
    renderFocusedReviewView();
  });

  // Bind direct jump buttons
  host.querySelectorAll("[data-hy-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.getAttribute("data-hy-jump");
      const card = HIGH_YIELD.find((c) => c.id === cid);
      if (card) jumpToQuestionStudyLocation(card);
    });
  });
}

function renderQbankView() {
  const host = document.getElementById("viewQbank");
  if (!host) return;
  const fPage = host.getAttribute("data-fpage") || "all";
  const fLevel = host.getAttribute("data-flevel") || "all";
  const fStatus = host.getAttribute("data-fstatus") || "all";
  const shuffleOn = host.getAttribute("data-shuffle") === "1";

  let list = QBANK.filter((q) => {
    if (fPage !== "all" && String(q.page) !== fPage) return false;
    if (fLevel !== "all" && q.level !== fLevel) return false;
    const rec = state.answeredMcqs[q.id];
    if (fStatus === "unanswered" && rec) return false;
    if (fStatus === "wrong" && (!rec || rec.correct)) return false;
    return true;
  });

  if (shuffleOn) {
    list = list.slice().sort(() => Math.random() - 0.5);
  }

  const totalAns = Object.keys(state.answeredMcqs).length;
  const totalCor = Object.keys(state.answeredMcqs).filter(
    (k) => state.answeredMcqs[k].correct
  ).length;

  const h =
    '<div class="workspace-panel"><div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:12px; align-items:center;"><div><h2 style="font-size:1.5rem; font-weight:800; color:var(--navy);">بنك الأسئلة الطبي الشامل</h2><p style="color:var(--text-secondary);">' +
    QBANK.length +
    ' سؤال MCQ مترجم مع تحليل تفصيلي لكل خيار صح أو خطأ</p></div><div style="padding:10px 16px; border-radius:10px; background:var(--turquoise-bg); font-weight:800; color:var(--navy);">الإجمالي: <span class="tabular-nums" style="color:var(--turquoise);">' +
    totalCor +
    " / " +
    totalAns +
    '</span> صحيحة</div></div><div class="filter-grid"><select id="qbPage" class="select-input"><option value="all">كل الصفحات (1 - ' +
    PAGES.length +
    ")</option>" +
    PAGES.map(
      (p) =>
        '<option value="' +
        p.pageNumber +
        '" ' +
        (fPage === String(p.pageNumber) ? "selected" : "") +
        ">صفحة " +
        p.pageNumber +
        "</option>"
    ).join("") +
    '</select><select id="qbLevel" class="select-input"><option value="all">كل المستويات</option>' +
    Object.keys(LEVEL_AR)
      .map(
        (lv) =>
          '<option value="' +
          lv +
          '" ' +
          (fLevel === lv ? "selected" : "") +
          ">" +
          LEVEL_AR[lv] +
          "</option>"
      )
      .join("") +
    '</select><select id="qbStatus" class="select-input"><option value="all" ' +
    (fStatus === "all" ? "selected" : "") +
    '>كل الأسئلة</option><option value="unanswered" ' +
    (fStatus === "unanswered" ? "selected" : "") +
    '>غير المحلولة فقط</option><option value="wrong" ' +
    (fStatus === "wrong" ? "selected" : "") +
    '>الأخطاء السابقة للمراجعة</option></select><button id="qbShuffleBtn" class="btn-secondary">' +
    (shuffleOn ? "خلط عشوائي مفعل" : "خلط عشوائي للأسئلة") +
    '</button></div><div id="qbQuestionsHost"></div></div>';

  host.innerHTML = h;
  renderQuizCardsInto(document.getElementById("qbQuestionsHost"), list, "البنك المصفى");

  document.getElementById("qbPage")?.addEventListener("change", (e) => {
    host.setAttribute("data-fpage", e.target.value);
    renderQbankView();
  });
  document.getElementById("qbLevel")?.addEventListener("change", (e) => {
    host.setAttribute("data-flevel", e.target.value);
    renderQbankView();
  });
  document.getElementById("qbStatus")?.addEventListener("change", (e) => {
    host.setAttribute("data-fstatus", e.target.value);
    renderQbankView();
  });
  document.getElementById("qbShuffleBtn")?.addEventListener("click", () => {
    host.setAttribute("data-shuffle", shuffleOn ? "0" : "1");
    renderQbankView();
  });
}

function openSearchLightbox() {
  const html =
    '<div class="search-input-wrap"><input id="smartSearchInput" class="text-input" type="search" placeholder="ابحث بالعربي أو الإنجليزي... مثل: Biologic width / Burnout / Cracked-tooth / Attrition / Articulator / Quadrant" autofocus /></div><div id="smartSearchResults" style="color:var(--text-muted); font-size:0.9rem;">اكتب أي مصطلح علمي أو رقم للبحث الفوري في كل صفحات المحاضرة الـ 5</div>';
  openLightbox(
    "البحث الذكي في ملزمة تقييم المريض والتشخيص وخطة العلاج (Patient Evaluation Part II)",
    html
  );
  const inp = document.getElementById("smartSearchInput");
  const resBox = document.getElementById("smartSearchResults");
  if (!inp || !resBox) return;

  inp.addEventListener("input", () => {
    const q = inp.value.trim().toLowerCase();
    if (!q) {
      resBox.innerHTML = "اكتب أي كلمة مفتاحية للبحث السريع";
      return;
    }
    const matches = [];
    PAGES.forEach((p) => {
      p.topics.forEach((t) => {
        const blob = (
          t.titleEn +
          " " +
          t.titleAr +
          " " +
          t.segments.map((s) => stripHtml(s.enHtml) + " " + stripHtml(s.iqHtml)).join(" ")
        ).toLowerCase();
        if (blob.indexOf(q) !== -1) matches.push({ page: p.pageNumber, topic: t });
      });
    });
    if (!matches.length) {
      resBox.innerHTML = "لا توجد نتائج مطابقة لهذا المصطلح";
      return;
    }
    resBox.innerHTML = matches
      .map(
        (m) =>
          '<button type="button" class="search-result-item" data-sjump-page="' +
          m.page +
          '" data-sjump-topic="' +
          esc(m.topic.id) +
          '"><div style="font-size:0.78rem; color:var(--turquoise); font-weight:800;">صفحة ' +
          m.page +
          '</div><div class="ltr" style="font-weight:800; color:var(--navy);">' +
          esc(m.topic.titleEn) +
          '</div><div style="font-size:0.86rem; color:var(--text-secondary);">' +
          esc(m.topic.titleAr) +
          "</div></button>"
      )
      .join("");
    resBox.querySelectorAll("[data-sjump-page]").forEach((b) => {
      b.addEventListener("click", () => {
        const pn = Number(b.getAttribute("data-sjump-page"));
        const tid = b.getAttribute("data-sjump-topic");
        closeLightbox();
        switchView("lecture", true);
        goToPage(pn, true);
        window.setTimeout(() => {
          const el = document.getElementById("topic-" + tid);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      });
    });
  });
}

function animateHeroCounters() {
  const qEl = document.getElementById("cntQuestions");
  if (qEl) qEl.setAttribute("data-counter", String(QBANK.length));
  document.querySelectorAll("[data-counter]").forEach((el) => {
    const target = Number(el.getAttribute("data-counter")) || 0;
    let cur = 0;
    const step = Math.max(1, Math.ceil(target / 24));
    const timer = window.setInterval(() => {
      cur += step;
      if (cur >= target) {
        el.textContent = String(target);
        window.clearInterval(timer);
      } else {
        el.textContent = String(cur);
      }
    }, 22);
  });
}

function boot() {
  document.getElementById("gh-static-css")?.remove();
  loadState();
  animateHeroCounters();
  updateGlobalProgressUI();
  document.getElementById("openDrawerBtn")?.addEventListener("click", openDrawer);
  document.getElementById("closeDrawerBtn")?.addEventListener("click", closeDrawer);
  document.getElementById("drawerBackdrop")?.addEventListener("click", closeDrawer);
  document.getElementById("openSearchBtn")?.addEventListener("click", openSearchLightbox);
  document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
    saveState();
  });
  document.getElementById("lightboxCloseBtn")?.addEventListener("click", closeLightbox);
  document.getElementById("lightboxOverlay")?.addEventListener("click", function (e) {
    if (e.target === this) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      dismissActiveLiteralPopover();
      closeLightbox();
      closeDrawer();
    }
  });
  document.querySelectorAll(".nav-tab").forEach((b) => {
    b.addEventListener("click", () => switchView(b.getAttribute("data-view") || "lecture"));
  });
  document.querySelectorAll("[data-drawer-view]").forEach((b) => {
    b.addEventListener("click", () => {
      closeDrawer();
      switchView(b.getAttribute("data-drawer-view") || "lecture");
    });
  });
  document.getElementById("prevPageBtn")?.addEventListener("click", () => goToPage(state.currentPage - 1));
  document.getElementById("nextPageBtn")?.addEventListener("click", () => goToPage(state.currentPage + 1));
  document.getElementById("resumeStudyBtn")?.addEventListener("click", () => {
    switchView("lecture", true);
    document.getElementById("lecturePageMount")?.scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("quickGoQbankBtn")?.addEventListener("click", () => switchView("qbank"));
  switchView(state.currentView, true);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
