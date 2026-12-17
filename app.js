/* موقع مذاكرة - مراجعة الترم الأول - الصف الرابع الابتدائي
   Mr. Mohammed Gamal */

const KEY = "p4study_v1";
const app = document.getElementById("app");

/* ---------- state ---------- */
const EMPTY = () => ({ words: {}, sents: {}, quiz: {}, gRead: false, gQuiz: 0 });
let state = load();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!raw || typeof raw !== "object") return EMPTY();
    const s = Object.assign(EMPTY(), raw);
    s.words = s.words || {};
    s.sents = s.sents || {};
    s.quiz = s.quiz || {};
    return s;
  } catch (e) {
    return EMPTY();
  }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
}
function unitById(id) { return UNITS.find(u => String(u.id) === String(id)); }
function rowsCount(u) { return u.sections.reduce((n, s) => n + s.rows.length, 0); }

function wordsSeen(u) { return (state.words[u.id] || []).length; }
function sentsSeen(u) { return (state.sents[u.id] || []).length; }
function quizBest(u) { return state.quiz[u.id] || 0; }

function unitStars(u) {
  let st = 0;
  if (wordsSeen(u) >= u.words.length) st++;
  if (sentsSeen(u) >= rowsCount(u)) st++;
  if (quizBest(u) >= 70) st++;
  return st;
}
function unitPct(u) {
  if (unitStars(u) === 3) return 100;
  const w = u.words.length ? wordsSeen(u) / u.words.length : 1;
  const s = rowsCount(u) ? sentsSeen(u) / rowsCount(u) : 1;
  const q = Math.min(quizBest(u), 100) / 100;
  return Math.round(w * 35 + s * 35 + q * 30);
}
const TOTAL_TASKS = UNITS.length * 3 + 2;
function doneTasks() {
  let d = 0;
  UNITS.forEach(u => { d += unitStars(u); });
  if (state.gRead) d++;
  if (state.gQuiz >= 70) d++;
  return d;
}
function totalStars() { return doneTasks(); }
function starsLine() { return `${totalStars()} من ${TOTAL_TASKS} نجمة`; }
function overallPct() { return Math.round((doneTasks() / TOTAL_TASKS) * 100); }

function starsHTML(n, max) {
  let out = "";
  for (let i = 0; i < max; i++) out += `<span class="star ${i < n ? "on" : ""}">★</span>`;
  return out;
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

/* ---------- views ---------- */
function viewHome() {
  const pct = overallPct();
  app.innerHTML = `
  <header class="hero" data-test="home">
    <div class="brand">Mr. Mohammed Gamal</div>
    <h1>مراجعة الترم الأول</h1>
    <p class="sub">الصف الرابع الابتدائي · إنجليزي</p>
    <div class="overall">
      <div class="bar"><span style="width:${pct}%"></span></div>
      <div class="overall-txt">خلصت <b>${pct}%</b> من المراجعة</div>
    </div>
    <div class="hero-stars">⭐ نجومك: ${starsLine()}</div>
  </header>
  <main>
    <h2 class="sec-title">الوحدات</h2>
    <div class="units">
      ${UNITS.map(unitCard).join("")}
    </div>
    <h2 class="sec-title">القواعد</h2>
    <a class="card grammar-card" href="#/grammar" data-test="grammar-card">
      <div class="g-emoji">📘</div>
      <div class="g-body">
        <div class="g-title">صفحة القواعد</div>
        <div class="g-topics">المضارع البسيط، حروف جر المكان، المقارنة، التفضيل</div>
        <div class="stars">${starsHTML((state.gRead ? 1 : 0) + (state.gQuiz >= 70 ? 1 : 0), 2)}</div>
      </div>
    </a>
    <a class="progress-link" href="#/progress" data-test="nav-progress">شوف تقدمك كله ⭐</a>
    <p class="foot">تقدمك محفوظ على الجهاز اللي بتذاكر عليه.</p>
  </main>`;
}

function unitCard(u) {
  const st = unitStars(u);
  const pct = unitPct(u);
  return `
  <a class="card unit-card" href="#/unit/${u.id}" data-test="unit-card-${u.id}">
    <div class="u-emoji">${u.emoji}</div>
    <div class="u-body">
      <div class="u-head"><span class="u-title">${u.title}</span><span class="u-stars">${starsHTML(st, 3)}</span></div>
      <div class="u-topics">${esc(u.topics)}</div>
      <div class="mini-bar"><span style="width:${pct}%"></span></div>
    </div>
    <div class="u-go"><span dir="ltr">‹</span></div>
  </a>`;
}

function viewUnit(id) {
  const u = unitById(id);
  if (!u) return viewHome();
  const seen = new Set(state.words[u.id] || []);
  const sSeen = new Set(state.sents[u.id] || []);
  const st = unitStars(u);

  let si = 0;
  const sections = u.sections.map(sec => {
    const rows = sec.rows.map((r, ri) => {
      const k = `${si}-${ri}`;
      const on = sSeen.has(k);
      return `<div class="srow ${on ? "read" : ""}" data-k="${k}" data-test="srow">
        <div class="s-en" dir="ltr">${esc(r[0])}</div>
        <div class="s-ar">${esc(r[1])}</div>
        <div class="s-tick">✓</div>
      </div>`;
    }).join("");
    const head = `<div class="sec-head"><span class="sec-en" dir="ltr">${esc(sec.en)}</span><span class="sec-ar">${esc(sec.ar)}</span></div>`;
    si++;
    return `<section class="sec">${head}<div class="srows">${rows}</div></section>`;
  }).join("");

  app.innerHTML = `
  <div class="topbar">
    <a class="nav-back" href="#/home" data-test="back"><span dir="ltr">›</span></a>
    <div class="tb-title"><span class="tb-en">${u.title}</span><span class="tb-ar">${u.ar}</span></div>
    <div class="tb-stars">${starsHTML(st, 3)}</div>
  </div>
  <main data-test="unit-page">
    <div class="unit-hero">
      <div class="uh-emoji">${u.emoji}</div>
      <div class="uh-topics">${esc(u.topics)}</div>
      <div class="uh-stats">
        <span>كروت الكلمات: <b id="wc">${wordsSeen(u)}</b> / ${u.words.length}</span>
        <span>الجمل: <b id="sc">${sentsSeen(u)}</b> / ${rowsCount(u)}</span>
      </div>
    </div>

    <h2 class="sec-title">كروت الكلمات <span class="hint">دوس على الكارت تشوف المعنى</span></h2>
    <div class="wgrid">
      ${u.words.map((w, i) => `
        <div class="wcard ${seen.has(i) ? "flipped" : ""}" data-i="${i}" data-test="wcard">
          <div class="winner">
            <div class="face front"><span class="w-en" dir="ltr">${esc(w[0])}</span><span class="w-tap">اضغط</span></div>
            <div class="face back"><span class="w-back-en" dir="ltr">${esc(w[0])}</span><span class="w-ar">${esc(w[1])}</span></div>
          </div>
        </div>`).join("")}
    </div>

    <h2 class="sec-title">الجمل <span class="hint">دوس على الجملة تشوف معناها</span>
      <button class="mini-btn" id="revealAll" data-test="reveal-all">اظهر المعاني كلها</button>
    </h2>
    ${sections}

    <div class="cta">
      <a class="btn big" href="#/quiz/${u.id}" data-test="start-quiz">اختبر نفسك في ${u.title} 🎯</a>
      ${quizBest(u) ? `<p class="best">أحسن نتيجة ليك: <b>${quizBest(u)}%</b></p>` : ""}
    </div>
  </main>`;

  document.querySelectorAll(".wcard").forEach(card => {
    card.addEventListener("click", () => {
      const i = Number(card.dataset.i);
      card.classList.add("flipped");
      const arr = state.words[u.id] || (state.words[u.id] = []);
      if (!arr.includes(i)) { arr.push(i); save(); }
      const wc = document.getElementById("wc");
      if (wc) wc.textContent = wordsSeen(u);
    });
  });

  document.querySelectorAll(".srow").forEach(row => {
    row.addEventListener("click", () => {
      const k = row.dataset.k;
      row.classList.add("read");
      const arr = state.sents[u.id] || (state.sents[u.id] = []);
      if (!arr.includes(k)) { arr.push(k); save(); }
      const sc = document.getElementById("sc");
      if (sc) sc.textContent = sentsSeen(u);
    });
  });

  const ra = document.getElementById("revealAll");
  if (ra) ra.addEventListener("click", () => {
    const all = [];
    let a = 0;
    u.sections.forEach((sec, si2) => sec.rows.forEach((r, ri) => all.push(`${si2}-${ri}`)));
    state.sents[u.id] = all; save();
    document.querySelectorAll(".srow").forEach(r => r.classList.add("read"));
    const sc = document.getElementById("sc");
    if (sc) sc.textContent = sentsSeen(u);
    ra.remove();
  });
}

function viewGrammar() {
  app.innerHTML = `
  <div class="topbar">
    <a class="nav-back" href="#/home" data-test="back"><span dir="ltr">›</span></a>
    <div class="tb-title"><span class="tb-en">Grammar</span><span class="tb-ar">القواعد</span></div>
    <div class="tb-stars">${starsHTML((state.gRead ? 1 : 0) + (state.gQuiz >= 70 ? 1 : 0), 2)}</div>
  </div>
  <main data-test="grammar-page">
    <div class="unit-hero">
      <div class="uh-emoji">📘</div>
      <div class="uh-topics">المضارع البسيط · حروف جر المكان · المقارنة · التفضيل</div>
    </div>
    ${GRAMMAR.map(g => `
      <section class="gcard" id="g-${g.id}">
        <div class="g-head">
          <span class="g-label">${g.label}</span>
          <span class="g-title-en" dir="ltr">${esc(g.title)}</span>
          <span class="g-title-ar">${esc(g.ar)}</span>
        </div>
        <div class="g-content">${g.html}</div>
      </section>`).join("")}
    <div class="cta">
      <button class="btn big" id="gDone" data-test="grammar-done">${state.gRead ? "خلصت القواعد ✓" : "خلصت القواعد ✅"}</button>
      <a class="btn big alt" href="#/gquiz" data-test="start-gquiz">اختبر نفسك في القواعد 🎯</a>
      ${state.gQuiz ? `<p class="best">أحسن نتيجة: <b>${state.gQuiz}%</b></p>` : ""}
    </div>
  </main>`;
  const b = document.getElementById("gDone");
  b.addEventListener("click", () => {
    state.gRead = true; save();
    b.textContent = "خلصت القواعد ✓";
    b.classList.add("done");
  });
}

/* ---------- quiz engine ---------- */
function shuffle(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function pickN(arr, n) { return shuffle(arr).slice(0, n); }
function norm(s) { return String(s).toLowerCase().replace(/[.,!?;:]/g, "").trim(); }

function buildUnitQuiz(u) {
  const qs = [];
  const arCount = {};
  u.words.forEach(w => { arCount[w[1]] = (arCount[w[1]] || 0) + 1; });

  // 1) English word -> Arabic meaning
  for (const [en, ar] of shuffle(u.words)) {
    if (qs.filter(q => q.kind === "w2a").length >= 4) break;
    const others = u.words.filter(w => w[1] !== ar).map(w => w[1]);
    const distract = pickN([...new Set(others)], 3);
    if (distract.length < 3) continue;
    qs.push({
      kind: "w2a", tag: "كلمات",
      prompt: "إيه معنى الكلمة دي؟",
      word: en, wordDir: "ltr", optsDir: "rtl",
      options: shuffle([ar, ...distract]),
      answer: ar,
      why: `${en} = ${ar}`
    });
  }
  // 2) Arabic meaning -> English word (only meanings that map to one word)
  for (const [en, ar] of shuffle(u.words)) {
    if (qs.filter(q => q.kind === "a2w").length >= 3) break;
    if (arCount[ar] > 1) continue;
    const others = u.words.filter(w => norm(w[0]) !== norm(en)).map(w => w[0]);
    const distract = pickN([...new Set(others)], 3);
    if (distract.length < 3) continue;
    qs.push({
      kind: "a2w", tag: "كلمات",
      prompt: "إيه الكلمة الإنجليزية اللي معناها كده؟",
      word: ar, wordDir: "rtl", optsDir: "ltr",
      options: shuffle([en, ...distract]),
      answer: en,
      why: `${ar} = ${en}`
    });
  }
  // 3) sentence with a missing word
  const single = u.words.filter(w => !w[0].includes(" "));
  const wordMap = {};
  single.forEach(w => { wordMap[norm(w[0])] = w; });
  const sentences = [];
  u.sections.forEach(sec => sec.rows.forEach(r => sentences.push(r)));
  for (const [en, ar] of shuffle(sentences)) {
    if (qs.filter(q => q.kind === "blank").length >= 3) break;
    const tokens = en.split(" ");
    let idx = -1;
    for (let i = tokens.length - 1; i >= 0; i--) {
      if (wordMap[norm(tokens[i])]) { idx = i; break; }
    }
    if (idx < 0) continue;
    const hit = wordMap[norm(tokens[idx])];
    const answer = hit[0];
    const others = single.filter(w => norm(w[0]) !== norm(answer)).map(w => w[0]);
    const distract = pickN([...new Set(others)], 3);
    if (distract.length < 3) continue;
    const masked = tokens.map((t, i) => (i === idx ? "____" : t)).join(" ");
    qs.push({
      kind: "blank", tag: "جمل",
      prompt: "إيه الكلمة الناقصة في الجملة؟",
      word: masked, wordDir: "ltr", optsDir: "ltr", hint: `معنى الكلمة الناقصة: ${hit[1]}`,
      options: shuffle([answer, ...distract]),
      answer: answer,
      why: `${en} — ${ar}`
    });
  }
  return shuffle(qs).slice(0, 10);
}

let quiz = null;

function startQuiz(kind, unitId) {
  if (kind === "unit") {
    const u = unitById(unitId);
    quiz = { kind: "unit", unit: u, qs: buildUnitQuiz(u), i: 0, right: 0, answered: false };
  } else {
    const qs = pickN(GRAMMAR_QUIZ, 8).map(g => ({
      kind: "g", tag: "قواعد", prompt: "اختار الإجابة الصح",
      word: g.q, wordDir: "ltr", optsDir: "ltr",
      options: g.options, answer: g.answer, why: g.why
    }));
    quiz = { kind: "grammar", qs, i: 0, right: 0, answered: false };
  }
  viewQuiz();
}

function viewQuiz() {
  if (!quiz) { location.hash = "#/home"; return; }
  const q = quiz.qs[quiz.i];
  const total = quiz.qs.length;
  const wordDir = q.wordDir || "ltr";
  const optsDir = q.optsDir || "rtl";
  const isArWord = wordDir === "rtl";
  const longWord = String(q.word).length > 18;
  app.innerHTML = `
  <div class="topbar quiz-bar">
    <a class="nav-back" href="${quiz.kind === "unit" ? "#/unit/" + quiz.unit.id : "#/grammar"}" data-test="quiz-close"><span dir="ltr">×</span></a>
    <div class="q-prog"><div class="bar"><span style="width:${(quiz.i / total) * 100}%"></span></div></div>
    <div class="q-count">${quiz.i + 1} / ${total}</div>
  </div>
  <main class="quiz" data-test="quiz">
    <div class="qcard">
      <div class="qtag">${q.tag}</div>
      <div class="qprompt">${esc(q.prompt)}</div>
      <div class="qword ${isArWord ? "ar" : ""} ${longWord ? "sentence" : ""}" dir="${wordDir}">${esc(q.word)}</div>
      ${q.hint ? `<div class="qhint">${esc(q.hint)}</div>` : ""}
    </div>
    <div class="opts">
      ${q.options.map((o, i) => `<button class="opt" data-i="${i}" data-test="opt" dir="${optsDir}"><span class="opt-letter">${"أبجد"[i]}</span><span class="opt-txt">${esc(o)}</span></button>`).join("")}
    </div>
    <div class="fb" id="fb" hidden></div>
    <button class="btn big next" id="next" data-test="next" hidden>${quiz.i + 1 < total ? "السؤال اللي بعده" : "شوف نتيجتك"}</button>
  </main>`;

  document.querySelectorAll(".opt").forEach(btn => {
    btn.addEventListener("click", () => {
      if (quiz.answered) return;
      quiz.answered = true;
      const picked = q.options[Number(btn.dataset.i)];
      const ok = picked === q.answer;
      if (ok) quiz.right++;
      document.querySelectorAll(".opt").forEach(b => {
        const val = q.options[Number(b.dataset.i)];
        if (val === q.answer) b.classList.add("right");
        else if (val === picked) b.classList.add("wrong");
        b.disabled = true;
      });
      const fb = document.getElementById("fb");
      fb.hidden = false;
      fb.className = "fb " + (ok ? "ok" : "no");
      fb.innerHTML = ok
        ? `<div class="fb-head">✅ صح عليك!</div><div class="fb-why">${esc(q.why)}</div>`
        : `<div class="fb-head">❌ غلط</div><div class="fb-ans">الإجابة الصح: <b>${esc(q.answer)}</b></div><div class="fb-why">${esc(q.why)}</div>`;
      const nx = document.getElementById("next");
      nx.hidden = false;
      nx.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  });

  document.getElementById("next").addEventListener("click", () => {
    quiz.answered = false;
    quiz.i++;
    if (quiz.i >= total) viewResult();
    else viewQuiz();
  });
}

function viewResult() {
  const total = quiz.qs.length;
  const pct = Math.round((quiz.right / total) * 100);
  let saved = 0;
  if (quiz.kind === "unit") {
    const id = quiz.unit.id;
    state.quiz[id] = Math.max(state.quiz[id] || 0, pct);
    save();
    saved = unitStars(quiz.unit);
  } else {
    state.gQuiz = Math.max(state.gQuiz || 0, pct);
    save();
  }
  const msg = pct >= 90 ? "ممتاز! 🏆" : pct >= 70 ? "شغل حلو جدًا 👏" : pct >= 50 ? "كده تمام، ذاكر شوية كمان 💪" : "متزعلش، راجع الكروت والجمل وجرب تاني 🌱";
  const nextUnit = quiz.kind === "unit" ? UNITS.find(u => u.id === quiz.unit.id + 1) : null;
  app.innerHTML = `
  <main class="result" data-test="result">
    <div class="r-emoji">${pct >= 70 ? "🎉" : "🌱"}</div>
    <div class="r-score">${pct}%</div>
    <div class="r-sub">${quiz.right} صح من ${total}</div>
    <div class="r-msg">${msg}</div>
    ${quiz.kind === "unit" ? `<div class="r-stars">${starsHTML(saved, 3)}</div>
      ${saved < 3 ? `<div class="r-note">دي نجوم الوحدة كلها · عشان تاخد الـ3 لازم تشوف كل الكروت والجمل كمان</div>` : ""}` : ""}
    <div class="r-actions">
      <button class="btn big" id="again" data-test="again">أعد المحاولة 🔁</button>
      ${nextUnit ? `<a class="btn big alt" href="#/unit/${nextUnit.id}">الوحدة اللي بعدها <span dir="ltr">‹</span></a>` : ""}
      <a class="btn big ghost" href="#/progress" data-test="go-progress">شوف تقدمك ⭐</a>
      <a class="btn big ghost" href="#/home">الرئيسية</a>
    </div>
  </main>`;
  document.getElementById("again").addEventListener("click", () => startQuiz(quiz.kind, quiz.unit && quiz.unit.id));
}

function viewProgress() {
  const pct = overallPct();
  app.innerHTML = `
  <div class="topbar">
    <a class="nav-back" href="#/home" data-test="back"><span dir="ltr">›</span></a>
    <div class="tb-title"><span class="tb-en">My progress</span><span class="tb-ar">تقدمي</span></div>
    <div class="tb-stars">⭐ ${starsLine()}</div>
  </div>
  <main data-test="progress-page">
    <div class="ring-wrap">
      <div class="ring" style="background:conic-gradient(#2563eb ${pct * 3.6}deg, #e5edff 0deg)">
        <div class="ring-in"><b>${pct}%</b><span>من المراجعة</span></div>
      </div>
      <div class="ring-side">
        <div class="rs-big">⭐ نجومك: ${starsLine()}</div>
        <div class="rs-sub">${pct >= 100 ? "خلصت المراجعة كلها! 🏆" : "استمر، إنت قربت 🚀"}</div>
      </div>
    </div>
    <h2 class="sec-title">الوحدات</h2>
    <div class="plist">
      ${UNITS.map(u => {
        const st = unitStars(u);
        return `<a class="prow" href="#/unit/${u.id}">
          <span class="p-emoji">${u.emoji}</span>
          <span class="p-name">${u.title}<small>${esc(u.ar)}</small></span>
          <span class="p-stars">${starsHTML(st, 3)}</span>
          <span class="p-pct">${unitPct(u)}%</span>
        </a>`;
      }).join("")}
      <a class="prow" href="#/grammar">
        <span class="p-emoji">📘</span>
        <span class="p-name">Grammar<small>القواعد</small></span>
        <span class="p-stars">${starsHTML((state.gRead ? 1 : 0) + (state.gQuiz >= 70 ? 1 : 0), 2)}</span>
        <span class="p-pct">${state.gRead && state.gQuiz >= 70 ? "100%" : state.gRead || state.gQuiz ? "50%" : "0%"}</span>
      </a>
    </div>
    <section class="tips">
      <h3>نصايح قبل الامتحان 💡</h3>
      <ol>${TIPS.map(t => `<li>${esc(t)}</li>`).join("")}</ol>
    </section>
    <div class="cta">
      <a class="btn big" href="#/home">ارجع للوحدات</a>
      <button class="btn small ghost" id="reset" data-test="reset">ابدأ من الأول</button>
    </div>
  </main>`;
  document.getElementById("reset").addEventListener("click", () => {
    if (confirm("متأكد؟ هتمسح كل تقدمك وترجع من الأول.")) {
      state = EMPTY(); save(); render();
    }
  });
}

/* ---------- router ---------- */
function render() {
  const hash = location.hash.replace(/^#/, "") || "/home";
  const parts = hash.split("/").filter(Boolean);
  const page = parts[0] || "home";
  window.scrollTo(0, 0);
  if (page === "unit") viewUnit(parts[1]);
  else if (page === "grammar") viewGrammar();
  else if (page === "quiz") startQuiz("unit", parts[1]);
  else if (page === "gquiz") startQuiz("grammar");
  else if (page === "progress") viewProgress();
  else viewHome();
}

window.addEventListener("hashchange", render);
render();
