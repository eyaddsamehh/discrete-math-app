/* Study tools: exam mode, flashcards with spaced repetition, practice generator */
(() => {
  const { $, $$, esc, CH, SECS, S } = D;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const secName = id => { const x = SECS.find(s => s.id === id); return x ? `${id.replace('-', '.')} ${x.title}` : id; };
  const chipsCh = (sel) => `<div class="seg" role="group" aria-label="Chapters"><button data-c="all" class="${sel.size === 0 ? 'on' : ''}">All</button>${CH.map(c => `<button data-c="${c.n}" class="${sel.has(c.n) ? 'on' : ''}" aria-pressed="${sel.has(c.n)}">${c.n}</button>`).join('')}</div>`;
  const bindCh = (el, sel, cb) => D.on(el, 'click', '.seg button[data-c]', b => {
    const v = b.dataset.c;
    if (v === 'all') sel.clear(); else { const n = +v; sel.has(n) ? sel.delete(n) : sel.add(n); if (sel.size === CH.length) sel.clear(); }
    cb();
  });
  const SCR = D.SCR = {};

  // =============== EXAM MODE ===============
  const POOL = [];
  SECS.forEach(sx => (sx.quiz || []).forEach((q, i) => POOL.push({ sec: sx.id, ch: sx.ch, i, q })));
  let exam = null, timerId = null;
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  SCR.exam = (view) => {
    clearInterval(timerId);
    if (exam && exam.state === 'run') return examQ(view);
    if (exam && exam.state === 'done') return examResult(view);
    const sel = new Set(), cfg = { n: 15, timed: true };
    const draw = () => {
      const pool = POOL.filter(p => !sel.size || sel.has(p.ch));
      const n = Math.min(cfg.n, pool.length);
      view.innerHTML = `<section class="scr"><h1 class="big">Exam mode</h1><p class="sub-lead">A mixed, timed test drawn from every lesson's questions. No hints until the end.</p>
<h2>Chapters</h2>${chipsCh(sel)}
<p class="sub-lead" style="margin-top:8px">${sel.size ? [...sel].sort((a, b) => a - b).map(n => CH[n - 1].t).join(', ') : 'Whole course'} · ${pool.length} questions available</p>
<h2>Length</h2><div class="seg" id="len">${[10, 15, 20, 30].map(k => `<button data-n="${k}" class="${cfg.n === k ? 'on' : ''}">${k}</button>`).join('')}</div>
<h2>Timer</h2><div class="seg" id="tm"><button data-t="1" class="${cfg.timed ? 'on' : ''}">1 min per question</button><button data-t="0" class="${cfg.timed ? '' : 'on'}">Untimed</button></div>
<p style="margin-top:26px"><button class="btn pri" id="go" style="min-width:200px;min-height:52px">Start ${n}-question exam</button></p>
${histHtml()}</section>`;
      bindCh(view.firstElementChild, sel, draw);
      D.on(view.firstElementChild, 'click', '#len button', b => { cfg.n = +b.dataset.n; draw(); });
      D.on(view.firstElementChild, 'click', '#tm button', b => { cfg.timed = b.dataset.t === '1'; draw(); });
      $('#go', view).onclick = () => {
        const qs = D.shuffle(pool).slice(0, n).map(p => ({ ...p, opts: D.shuffle(p.q.o.map((t, i) => ({ t, i }))), pick: null }));
        exam = { state: 'run', qs, k: 0, ch: [...sel], t0: Date.now(), limit: cfg.timed ? n * 60 : 0 };
        examQ(view);
      };
    };
    draw();
  };
  function histHtml() {
    if (!S.exams.length) return `<h2>Score history</h2><p class="empty">Your exam scores will appear here.</p>`;
    const rows = S.exams.slice(-12).reverse();
    const w = 100 / Math.max(rows.length, 1);
    return `<h2>Score history</h2>
<svg viewBox="0 0 300 90" style="width:100%;max-width:520px;height:auto" role="img" aria-label="Recent exam scores">${S.exams.slice(-12).map((e, i, a) => { const p = e.c / e.n, h = Math.max(3, 70 * p), bw = 300 / a.length; return `<rect x="${i * bw + 3}" y="${78 - h}" width="${bw - 6}" height="${h}" rx="3" fill="${p >= .8 ? 'var(--good)' : p >= .5 ? 'var(--blue)' : 'var(--acc)'}"/><text x="${i * bw + bw / 2}" y="${74 - h}" text-anchor="middle" font-size="9" fill="var(--mute)">${Math.round(100 * p)}</text>`; }).join('')}<line x1="0" x2="300" y1="78.5" y2="78.5" stroke="var(--line)"/></svg>
<div class="list">${rows.map(e => `<div class="li"><div class="ic">${Math.round(100 * e.c / e.n)}</div><div class="tx">${e.c} of ${e.n} correct<small>${new Date(e.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · ${e.ch && e.ch.length ? 'Ch ' + e.ch.join(', ') : 'Whole course'} · ${fmt(e.secs)}</small></div></div>`).join('')}</div>`;
  }
  function examQ(view) {
    const e = exam, q = e.qs[e.k];
    view.innerHTML = `<section class="scr"><div class="row" style="justify-content:space-between"><span style="color:var(--mute);font-weight:600">Question ${e.k + 1} of ${e.qs.length}</span><span class="timer" id="tmr"></span></div>
<div class="pbar"><i style="width:${100 * e.k / e.qs.length}%"></i></div>
<div class="big-q">${q.q.q}</div><div class="q"><div class="opts">${q.opts.map((o, j) => `<button data-j="${j}" class="${q.pick === j ? 'on' : ''}" style="${q.pick === j ? 'border-color:var(--blue);background:var(--blue-soft)' : ''}">${o.t}</button>`).join('')}</div></div>
<p style="font-size:13px;color:var(--mute)">From ${esc(secName(q.sec))}</p>
<div class="row" style="justify-content:space-between;margin-top:18px"><button class="btn" id="prev" ${e.k ? '' : 'disabled'}>Back</button><button class="btn" id="quit">Quit</button><button class="btn pri" id="nx" ${q.pick == null ? 'disabled' : ''}>${e.k === e.qs.length - 1 ? 'Finish' : 'Next'}</button></div></section>`;
    D.on(view.firstElementChild, 'click', '.opts button', b => { q.pick = +b.dataset.j; examQ(view); });
    $('#prev', view).onclick = () => { e.k--; examQ(view); };
    $('#nx', view).onclick = () => { if (e.k === e.qs.length - 1) finish(view); else { e.k++; examQ(view); } };
    $('#quit', view).onclick = ev => { if (ev.target.dataset.sure) { exam = null; clearInterval(timerId); SCR.exam(view); } else { ev.target.dataset.sure = 1; ev.target.textContent = 'Tap again to quit'; } };
    const tick = () => {
      const el = $('#tmr', view); if (!el) return clearInterval(timerId);
      const used = Math.floor((Date.now() - e.t0) / 1000);
      if (e.limit) { const left = e.limit - used; el.textContent = fmt(Math.max(0, left)); el.classList.toggle('low', left <= 30); if (left <= 0) finish(view); }
      else el.textContent = fmt(used);
    };
    clearInterval(timerId); tick(); timerId = setInterval(tick, 500);
  }
  function finish(view) {
    clearInterval(timerId);
    const e = exam; e.state = 'done'; e.secs = Math.min(Math.floor((Date.now() - e.t0) / 1000), e.limit || 1e9);
    e.c = 0;
    e.qs.forEach(q => { const ok = q.pick != null && q.opts[q.pick].i === q.q.a; q.ok = ok; if (ok) e.c++; D.track(q.sec, ok); });
    S.exams.push({ t: Date.now(), n: e.qs.length, c: e.c, ch: e.ch, secs: e.secs }); S.exams = S.exams.slice(-60); D.saveS();
    examResult(view);
  }
  function examResult(view) {
    const e = exam, p = e.c / e.qs.length;
    const byCh = {}; e.qs.forEach(q => { const r = byCh[q.ch] || (byCh[q.ch] = [0, 0]); r[1]++; if (q.ok) r[0]++; });
    view.innerHTML = `<section class="scr"><h1 class="big">${p >= .8 ? 'Excellent' : p >= .5 ? 'Good work' : 'Keep going'}${D.name() ? ', ' + esc(D.name()) : ''}</h1>
<div class="stats"><div class="stat"><b>${e.c}/${e.qs.length}</b><small>correct</small></div><div class="stat a"><b>${Math.round(100 * p)}%</b><small>score</small></div><div class="stat"><b>${fmt(e.secs)}</b><small>time used</small></div></div>
<h2>By chapter</h2><div class="bars">${Object.entries(byCh).map(([c, [a, n]]) => `<div class="r"><span>Ch ${c}</span><i style="width:${Math.max(2, 100 * a / n)}%" class="${a / n < .5 ? 'a' : ''}"></i><span>${a} of ${n}</span></div>`).join('')}</div>
<h2>Review</h2>${e.qs.map((q, k) => `<div class="q done"><div class="qt">${k + 1}. ${q.q.q}</div><div class="opts">${q.opts.map((o, j) => `<button disabled class="${o.i === q.q.a ? 'right' : j === q.pick ? 'wrong' : ''}">${o.t}</button>`).join('')}</div><div class="why">${q.ok ? '<span class="ok">Correct.</span> ' : q.pick == null ? '<span class="no">Not answered.</span> ' : '<span class="no">Not quite.</span> '}${q.q.w} <a href="#s${q.sec}">Open ${esc(secName(q.sec))}</a></div></div>`).join('')}
<p class="row"><button class="btn pri" id="again">New exam</button><a class="btn" href="#me" style="display:inline-flex;align-items:center;text-decoration:none">See progress</a></p></section>`;
    $('#again', view).onclick = () => { exam = null; SCR.exam(view); };
  }

  // =============== FLASHCARDS ===============
  const CARDS = [];
  SECS.forEach(sx => sx.body.forEach(it => {
    if (!it.lab || (it.k !== 'def' && it.k !== 'thm')) return;
    const lab = it.lab.replace(/<[^>]+>/g, '');
    const m = lab.match(/\(([^)]*)\)\s*$/);
    CARDS.push({ key: D.slug(lab), sec: sx.id, ch: sx.ch, lab, name: m ? m[1] : null, kind: it.k, html: it.html, num: lab.replace(/\s*\(.*$/, '') });
  }));
  D.CARDS = CARDS;
  const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return D.today(d); };
  const dueCards = (sel) => CARDS.filter(c => (!sel || !sel.size || sel.has(c.ch)) && S.cards[c.key] && S.cards[c.key].due <= D.today());
  D.dueCount = () => dueCards().length;
  const NEW_PER = 10;
  const next = (st, r) => {
    st = Object.assign({ n: 0, iv: 0, ef: 2.5 }, st || {});
    if (r === 0) { st.n = 0; st.iv = 0; st.ef = Math.max(1.3, st.ef - 0.2); st.due = D.today(); return st; }
    if (st.n === 0) st.iv = r === 3 ? 3 : 1;
    else if (st.n === 1) st.iv = r === 1 ? 2 : r === 2 ? 3 : 6;
    else st.iv = Math.max(st.iv + 1, Math.round(st.iv * (r === 1 ? 1.2 : r === 2 ? st.ef : st.ef * 1.3)));
    st.ef = Math.max(1.3, st.ef + (r === 1 ? -0.15 : r === 3 ? 0.15 : 0));
    st.n++; st.due = addDays(st.iv); return st;
  };
  const ivLabel = (c, r) => { const s = next(S.cards[c.key], r); return r === 0 ? 'again today' : s.iv === 1 ? '1 day' : s.iv + ' days'; };
  let sess = null;
  SCR.cards = (view) => {
    if (sess && sess.q.length) return cardView(view);
    const sel = new Set();
    const draw = () => {
      const pool = CARDS.filter(c => !sel.size || sel.has(c.ch));
      const due = dueCards(sel), fresh = pool.filter(c => !S.cards[c.key]);
      const learned = pool.filter(c => S.cards[c.key] && S.cards[c.key].n >= 2).length;
      view.innerHTML = `<section class="scr"><h1 class="big">Flashcards</h1><p class="sub-lead">Every definition and theorem from the notes. Rate how well you remembered and each card comes back just before you would forget it.</p>
${chipsCh(sel)}
<div class="stats"><div class="stat a"><b>${due.length}</b><small>due for review</small></div><div class="stat"><b>${fresh.length}</b><small>not seen yet</small></div><div class="stat"><b>${learned}</b><small>learned</small></div></div>
<p><button class="btn pri" id="go" style="min-width:220px;min-height:52px" ${due.length + fresh.length ? '' : 'disabled'}>${due.length ? `Review ${due.length} due` : 'Learn new cards'}${fresh.length ? ` + ${Math.min(NEW_PER, fresh.length)} new` : ''}</button></p>
<p class="sub-lead" style="font-size:14px">Again: you forgot it. Hard: you got it with effort. Good: you knew it. Easy: instant.</p></section>`;
      bindCh(view.firstElementChild, sel, draw);
      $('#go', view).onclick = () => { sess = { q: D.shuffle(due).concat(fresh.slice(0, NEW_PER)), done: 0, total: 0 }; sess.total = sess.q.length; cardView(view); };
    };
    draw();
  };
  function cardView(view) {
    if (!sess.q.length) {
      view.innerHTML = `<section class="scr"><h1 class="big">Nice work${D.name() ? ', ' + esc(D.name()) : ''}</h1><p class="sub-lead">You went through ${sess.total} cards. ${D.dueCount() ? D.dueCount() + ' are still due today.' : 'Nothing else is due today.'}</p><p class="row"><button class="btn pri" id="more">Back to the deck</button></p></section>`;
      sess = null; $('#more', view).onclick = () => SCR.cards(view); return;
    }
    const c = sess.q[0], isNew = !S.cards[c.key];
    const front = c.name ? `<b>${esc(c.name)}</b><small>${esc(c.num)} · ${esc(secName(c.sec))}</small>` : `<b>${esc(c.num)}</b><small>What does it state? · ${esc(secName(c.sec))}</small>`;
    view.innerHTML = `<section class="scr"><div class="row" style="justify-content:space-between"><span style="color:var(--mute);font-weight:600">${sess.total - sess.q.length + 1} of ${sess.total}${isNew ? ' · new' : ''}</span><button class="btn sm" id="end">End</button></div>
<div class="pbar"><i style="width:${100 * (sess.total - sess.q.length) / sess.total}%"></i></div>
<div class="fcw"><div class="fc" id="fc" role="button" aria-label="Flip card" tabindex="0"><div class="fr">${front}<small style="margin-top:22px">Tap to flip</small></div><div class="bk"><span class="lab">${esc(c.lab)}</span>${c.html}<p style="margin-top:12px"><a href="#s${c.sec}">Open the lesson</a></p></div></div></div>
<div class="rate" id="rate" style="visibility:hidden">${['Again', 'Hard', 'Good', 'Easy'].map((t, r) => `<button class="r${r}" data-r="${r}">${t}<small>${ivLabel(c, r)}</small></button>`).join('')}</div></section>`;
    const fc = $('#fc', view);
    const flip = () => { fc.classList.toggle('flip'); $('#rate', view).style.visibility = 'visible'; requestAnimationFrame(() => { const h = Math.max($('.fr', fc).scrollHeight, $('.bk', fc).scrollHeight); fc.style.minHeight = Math.max(300, h) + 'px'; }); };
    fc.onclick = e => { if (!e.target.closest('a')) flip(); };
    fc.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
    D.on(view.firstElementChild, 'click', '#rate button', b => {
      const r = +b.dataset.r; S.cards[c.key] = next(S.cards[c.key], r); D.mark(); D.saveS();
      sess.q.shift(); if (r === 0) sess.q.push(c);
      cardView(view);
    });
    $('#end', view).onclick = () => { sess = null; SCR.cards(view); };
  }

  // =============== PRACTICE GENERATOR ===============
  const TF = D.TF;
  const setStr = a => a.length ? `{${a.join(', ')}}` : '∅';
  const parseSet = v => { const t = v.trim(); if (/^(∅|\{\s*\}|empty|)$/i.test(t)) return []; return [...new Set((t.match(/-?\d+/g) || []).map(Number))].sort((a, b) => a - b); };
  const sameArr = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const num = v => { const t = String(v).replace(/[,\s]/g, ''); return /^-?\d+$/.test(t) ? +t : NaN; };
  const P = (n, r) => { let x = 1; for (let i = 0; i < r; i++) x *= n - i; return x; };
  const C = (n, r) => Math.round(P(n, r) / P(r, r));
  const TAUT = ['(p → q) ↔ (¬q → ¬p)', 'p ∨ ¬p', 'p ∧ ¬p', '(p ∧ (p → q)) → q', '¬(p ∨ q) ↔ (¬p ∧ ¬q)', '(p → q) → p', '((p → q) ∧ (q → r)) → (p → r)', '(p ∨ q) ∧ ¬p ∧ ¬q', '(p → q) ∨ (q → p)', '(p ↔ q) ∧ (p ⊕ q)', '(¬q ∧ (p → q)) → ¬p', 'p → (p ∨ q)'];
  const randF = () => {
    const vs = Math.random() < .5 ? ['p', 'q'] : ['p', 'q', 'r'];
    const g = d => { if (!d) { const v = pick(vs); return Math.random() < .3 ? '¬' + v : v; } const op = pick(['∧', '∨', '→', '↔', '→']); const s = `${g(d - 1)} ${op} ${g(d - 1)}`; return Math.random() < .2 ? `¬(${s})` : `(${s})`; };
    return g(2).replace(/^\((.*)\)$/, '$1');
  };
  const EQP = [['p → q', '¬p ∨ q', 1], ['p → q', 'q → p', 0], ['¬(p ∧ q)', '¬p ∨ ¬q', 1], ['¬(p ∧ q)', '¬p ∧ ¬q', 0], ['p → q', '¬q → ¬p', 1], ['p → q', '¬p → ¬q', 0], ['p ∨ (q ∧ r)', '(p ∨ q) ∧ (p ∨ r)', 1], ['p ∧ (q ∨ r)', '(p ∧ q) ∨ r', 0], ['p ↔ q', '(p → q) ∧ (q → p)', 1], ['p ⊕ q', '¬(p ↔ q)', 1], ['p → (q → r)', '(p ∧ q) → r', 1], ['p → (q → r)', '(p → q) → r', 0], ['¬(p → q)', 'p ∧ ¬q', 1], ['¬(p → q)', '¬p → ¬q', 0], ['(p → r) ∧ (q → r)', '(p ∨ q) → r', 1], ['(p → q) ∧ (p → r)', 'p → (q ∧ r)', 1], ['(p → r) ∨ (q → r)', '(p ∨ q) → r', 0]];
  const GEN = {
    tt: { t: 'Classify a formula', sec: '1-3', make() {
      const src = Math.random() < .45 ? pick(TAUT) : randF(), e = D.parse(src), vs = D.order(D.varsOf(e));
      const cls = D.classify(e), sub = D.subs(e);
      return { q: `Is <span class="f">${esc(D.show(e))}</span> a tautology, a contradiction or a contingency?`, choices: ['tautology', 'contradiction', 'contingency'], answer: cls,
        steps: `<p>Build the truth table, one column per sub-formula, and look at the last column.</p>${D.table(vs, sub.map((s, i) => ({ label: s.k, e: s.e, res: i === sub.length - 1 })))}<p>${cls === 'tautology' ? 'Every row of the last column is T, so it is a <b>tautology</b>.' : cls === 'contradiction' ? 'Every row of the last column is F, so it is a <b>contradiction</b>.' : 'The last column has both T and F, so it is a <b>contingency</b>.'}</p>` };
    } },
    eq: { t: 'Equivalent or not?', sec: '1-3', make() {
      const [a, b, y] = pick(EQP), sw = Math.random() < .5, A = D.parse(sw ? b : a), B = D.parse(sw ? a : b), vs = D.order(new Set([...D.varsOf(A), ...D.varsOf(B)]));
      return { q: `Are <span class="f">${esc(D.show(A))}</span> and <span class="f">${esc(D.show(B))}</span> logically equivalent?`, choices: ['equivalent', 'not equivalent'], answer: y ? 'equivalent' : 'not equivalent',
        steps: `<p>Two formulas are equivalent exactly when their truth-table columns agree in every row (the biconditional is a tautology).</p>${D.table(vs, [{ label: D.show(A), e: A, res: 1 }, { label: D.show(B), e: B, res: 1 }], { mark: (env, v) => v[0] !== v[1] ? 'bad' : '' })}<p>${y ? 'The two columns match in every row, so they are <b>equivalent</b>.' : 'The rows shaded red give different values, so they are <b>not equivalent</b>.'}</p>` };
    } },
    gcd: { t: 'gcd by the Euclidean algorithm', sec: '5-4', make() {
      const g = pick([1, 1, 2, 3, 4, 6, 7, 9, 12, 14, 15, 18, 21]); let a = g * rnd(8, 70), b = g * rnd(5, 60); if (a === b) a += g; if (a < b) [a, b] = [b, a];
      const L = []; let x = a, y = b; while (y) { L.push(`${x} = ${Math.floor(x / y)} · ${y} + ${x % y}`); [x, y] = [y, x % y]; }
      return { q: `Find gcd(${a}, ${b}).`, kind: 'num', answer: x, check: v => num(v) === x,
        steps: `<p>Divide, then replace the pair by (divisor, remainder) until the remainder is 0. Each step keeps the gcd the same because gcd(a, b) = gcd(b, a mod b).</p><ol>${L.map(l => `<li class="f">${l}</li>`).join('')}</ol><p>The last non-zero remainder is <b>${x}</b>, so gcd(${a}, ${b}) = ${x}.</p>` };
    } },
    mod: { t: 'Compute a mod m', sec: '5-2', make() {
      const m = rnd(3, 17), a = Math.random() < .35 ? -rnd(5, 200) : rnd(20, 600), r = D.mod(a, m), q = (a - r) / m;
      return { q: `Compute <span class="f">${a} mod ${m}</span>.`, kind: 'num', answer: r, check: v => num(v) === r,
        steps: `<p>By the Division Algorithm, write ${a} = ${m}q + r with 0 ≤ r < ${m}.</p><ol><li>q = ⌊${a} / ${m}⌋ = ${q}${a < 0 ? ' (round down, so it is more negative)' : ''}</li><li class="f">r = ${a} − ${m} · (${q}) = ${r}</li></ol><p>So ${a} mod ${m} = <b>${r}</b>.</p>` };
    } },
    cong: { t: 'Is a ≡ b (mod m)?', sec: '5-2', make() {
      const m = rnd(3, 13), a = rnd(-40, 150), y = Math.random() < .5, b = a + m * rnd(-6, 6) + (y ? 0 : rnd(1, m - 1)), d = a - b;
      return { q: `Is <span class="f">${a} ≡ ${b} (mod ${m})</span>?`, choices: ['yes', 'no'], answer: y ? 'yes' : 'no',
        steps: `<p>a ≡ b (mod m) means m divides a − b.</p><ol><li class="f">${a} − (${b}) = ${d}</li><li>${y ? `${d} = ${m} · ${d / m}, so ${m} | ${d}.` : `${d} = ${m} · ${Math.floor(d / m)} + ${D.mod(d, m)}, remainder ${D.mod(d, m)} ≠ 0, so ${m} ∤ ${d}.`}</li></ol><p>Answer: <b>${y ? 'yes' : 'no'}</b>.</p>` };
    } },
    fact: { t: 'Prime factorisation', sec: '5-5', make() {
      let n, f; do { f = Array.from({ length: rnd(3, 5) }, () => pick([2, 2, 2, 3, 3, 5, 7, 11, 13])); n = f.reduce((a, b) => a * b, 1); } while (n > 4000 || n < 40);
      f.sort((a, b) => a - b);
      const L = []; let m = n; for (const p of f) { L.push(`${m} ÷ ${p} = ${m / p}`); m /= p; }
      const pw = {}; f.forEach(p => pw[p] = (pw[p] || 0) + 1);
      const ans = Object.entries(pw).map(([p, e]) => e > 1 ? `${p}<sup>${e}</sup>` : p).join(' · ');
      const check = v => { const t = v.replace(/[×x·*,]/g, ' ').trim().split(/\s+/); const got = []; for (const k of t) { const mm = k.match(/^(\d+)(?:\^(\d+))?$/); if (!mm) return false; for (let i = 0; i < (+mm[2] || 1); i++) got.push(+mm[1]); } got.sort((a, b) => a - b); return sameArr(got, f); };
      return { q: `Write ${n} as a product of primes. <small style="color:var(--mute)">Type like 2^3 * 3 * 5</small>`, kind: 'text', answer: ans, check,
        steps: `<p>Divide by the smallest prime that works, again and again.</p><ol>${L.map(l => `<li class="f">${l}</li>`).join('')}</ol><p>So ${n} = <b>${ans}</b>. By the Fundamental Theorem of Arithmetic this is the only way, up to order.</p>` };
    } },
    count: { t: 'Counting', sec: '6-2', make() {
      const T = [
        () => { const n = rnd(6, 15); return [`A club has ${n} members. In how many ways can it choose a president, a vice-president and a treasurer (three different people)?`, P(n, 3), `Order matters (the roles differ), so this is P(${n}, 3) = ${n} · ${n - 1} · ${n - 2}.`]; },
        () => { const n = rnd(6, 14), r = rnd(2, 4); return [`In how many ways can a committee of ${r} be chosen from ${n} people?`, C(n, r), `Order does not matter, so this is C(${n}, ${r}) = ${n}! / (${r}! · ${n - r}!) = P(${n}, ${r}) / ${r}! = ${P(n, r)} / ${P(r, r)}.`]; },
        () => { const n = rnd(5, 10), k = rnd(2, n - 2); return [`How many bit strings of length ${n} have exactly ${k} ones?`, C(n, k), `Choose which ${k} of the ${n} positions hold a 1: C(${n}, ${k}) = ${P(n, k)} / ${P(k, k)}.`]; },
        () => { const n = rnd(4, 8); return [`In how many ways can ${n} different books be lined up on a shelf?`, P(n, n), `Every order counts: ${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' · ')}.`]; },
        () => { const k = rnd(2, 4); return [`How many strings of length ${k} can be made from the 26 English letters if letters may repeat?`, 26 ** k, `By the product rule there are 26 choices for each of the ${k} positions: 26<sup>${k}</sup>.`]; },
        () => { const a = rnd(3, 9), b = rnd(3, 9); return [`A student picks one project, either from a list of ${a} maths projects or from a list of ${b} computing projects (no overlap). How many choices are there?`, a + b, `The two lists do not overlap, so by the sum rule there are ${a} + ${b} choices.`]; }
      ];
      const [q, a, w] = pick(T)();
      return { q, kind: 'num', answer: a, check: v => num(v) === a, steps: `<p>${w}</p><p>Answer: <b>${a.toLocaleString()}</b>.</p>` };
    } },
    sets: { t: 'Set operations', sec: '4-2', make() {
      const mk = () => D.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, rnd(3, 6)).sort((a, b) => a - b);
      const A = mk(), B = mk(), op = pick(['∪', '∩', 'A−B', 'B−A']);
      const res = op === '∪' ? [...new Set([...A, ...B])] : op === '∩' ? A.filter(x => B.includes(x)) : op === 'A−B' ? A.filter(x => !B.includes(x)) : B.filter(x => !A.includes(x));
      res.sort((a, b) => a - b);
      const lab = op === '∪' ? 'A ∪ B' : op === '∩' ? 'A ∩ B' : op === 'A−B' ? 'A − B' : 'B − A';
      const rule = { '∪': 'everything in A or in B (or both)', '∩': 'only what is in both A and B', 'A−B': 'what is in A but not in B', 'B−A': 'what is in B but not in A' }[op];
      return { q: `A = ${setStr(A)}, B = ${setStr(B)}. Find <span class="f">${lab}</span>. <small style="color:var(--mute)">Type the elements, like 1, 4, 7, or ∅</small>`, kind: 'text', answer: setStr(res), check: v => sameArr(parseSet(v), res),
        steps: `<p>${lab} is ${rule}.</p><ol>${[...new Set([...A, ...B])].sort((a, b) => a - b).map(x => `<li>${x}: ${A.includes(x) ? 'in A' : 'not in A'}, ${B.includes(x) ? 'in B' : 'not in B'} → ${res.includes(x) ? '<b>keep</b>' : 'leave out'}</li>`).join('')}</ol><p>${lab} = <b>${setStr(res)}</b>.</p>` };
    } },
    rel: { t: 'Properties of a relation', sec: '7-1', make() {
      const X = [1, 2, 3]; let R;
      do { R = []; const refl = Math.random() < .4; X.forEach(a => X.forEach(b => { if ((a === b && refl) || Math.random() < .35) R.push([a, b]); })); } while (R.length < 2);
      const has = (a, b) => R.some(([x, y]) => x === a && y === b);
      const why = {}; const P4 = {};
      const nr = X.find(a => !has(a, a)); P4.reflexive = !nr; why.reflexive = nr ? `(${nr}, ${nr}) ∉ R` : 'every (a, a) is in R';
      const ns = R.find(([a, b]) => !has(b, a)); P4.symmetric = !ns; why.symmetric = ns ? `(${ns}) ∈ R but (${ns[1]}, ${ns[0]}) ∉ R` : 'every pair has its reverse';
      const na = R.find(([a, b]) => a !== b && has(b, a)); P4.antisymmetric = !na; why.antisymmetric = na ? `(${na}) and (${na[1]}, ${na[0]}) are both in R with ${na[0]} ≠ ${na[1]}` : 'no two different elements are related both ways';
      let nt = null; for (const [a, b] of R) for (const [c, d] of R) if (b === c && !has(a, d) && !nt) nt = [a, b, d]; P4.transitive = !nt; why.transitive = nt ? `(${nt[0]}, ${nt[1]}) and (${nt[1]}, ${nt[2]}) are in R but (${nt[0]}, ${nt[2]}) ∉ R` : 'whenever (a, b) and (b, c) are in R, so is (a, c)';
      const keys = Object.keys(P4), ans = keys.filter(k => P4[k]);
      return { q: `On A = {1, 2, 3}, let R = {${R.map(p => `(${p})`).join(', ')}}. Which properties does R have? Select all that apply.`, kind: 'multi', opts: keys, answer: ans.length ? ans.join(', ') : 'none of them', check: v => sameArr([...v].sort(), ans.slice().sort()),
        steps: `<ol>${keys.map(k => `<li><b>${k[0].toUpperCase() + k.slice(1)}: ${P4[k] ? 'yes' : 'no'}</b>, ${why[k]}.</li>`).join('')}</ol>` };
    } },
    graph: { t: 'Degrees and edges', sec: '8-1', make() {
      const n = rnd(5, 7), E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.random() < .45) E.push([i, j]);
      if (E.length < 3) E.push([0, 1], [1, 2], [2, 3]);
      const deg = Array(n).fill(0); E.forEach(([a, b]) => { deg[a]++; deg[b]++; });
      const L = 'abcdefg';
      if (Math.random() < .5) {
        const s = deg.reduce((a, b) => a + b, 0);
        return { q: `A graph has ${n} vertices with degrees ${deg.join(', ')}. How many edges does it have?`, kind: 'num', answer: s / 2, check: v => num(v) === s / 2,
          steps: `<p>Handshaking Theorem: the degrees add up to twice the number of edges, because each edge has two ends.</p><ol><li>${deg.join(' + ')} = ${s}</li><li>${s} / 2 = ${s / 2}</li></ol><p>The graph has <b>${s / 2}</b> edges.</p>` };
      }
      const bad = Math.random() < .5; const d = deg.slice(); if (bad) d[rnd(0, n - 1)] += 1;
      const s = d.reduce((a, b) => a + b, 0);
      return { q: `Can a simple graph have ${n} vertices with degrees ${d.join(', ')}?`, choices: ['yes', 'no'], answer: bad ? 'no' : 'yes',
        steps: bad ? `<p>The degrees add up to ${s}, which is odd. By the Handshaking Theorem the sum of degrees is 2|E|, always even, so <b>no</b> such graph exists.</p>` : `<p>The degrees add up to ${s}, which is even, so the Handshaking Theorem allows it. Here is one such graph, with vertices ${L.slice(0, n).split('').join(', ')}: edges ${E.map(([a, b]) => L[a] + L[b]).join(', ')}. So <b>yes</b>.</p><p style="color:var(--mute);font-size:14px">An even sum alone is not always enough, so a real example settles it.</p>` };
    } },
    bool: { t: 'Boolean product', sec: '9-2', make() {
      const m = () => [0, 1, 2].map(() => [0, 1, 2].map(() => Math.random() < .45 ? 1 : 0));
      const A = m(), B = m(), Cm = [0, 1, 2].map(i => [0, 1, 2].map(j => [0, 1, 2].some(k => A[i][k] && B[k][j]) ? 1 : 0));
      const mat = M => `<span class="mat" style="grid-template-columns:repeat(3,auto)">${M.flat().map(x => `<span>${x}</span>`).join('')}</span>`;
      const flat = Cm.flat().join('');
      return { q: `Find the Boolean product A ⊙ B for<br>A = ${mat(A)} &nbsp; B = ${mat(B)}<br><small style="color:var(--mute)">Type the rows, like 101 011 110</small>`, kind: 'text', answer: Cm.map(r => r.join('')).join(' '), check: v => v.replace(/[^01]/g, '') === flat,
        steps: `<p>Entry (i, j) is 1 when some k has a<sub>ik</sub> = 1 and b<sub>kj</sub> = 1: row i of A "meets" column j of B.</p><ol>${[0, 1, 2].map(i => [0, 1, 2].map(j => `<li class="f">c<sub>${i + 1}${j + 1}</sub> = ${[0, 1, 2].map(k => `(${A[i][k]} ∧ ${B[k][j]})`).join(' ∨ ')} = ${Cm[i][j]}</li>`).join('')).join('')}</ol><p>A ⊙ B = ${mat(Cm)}</p>` };
    } },
    sum: { t: 'Evaluate a summation', sec: '3-1', make() {
      const a = rnd(1, 6), b = rnd(-4, 6), n = rnd(5, 30), v = a * n * (n + 1) / 2 + b * n;
      const term = `${a === 1 ? '' : a}i${b ? (b > 0 ? ' + ' + b : ' − ' + (-b)) : ''}`;
      return { q: `Evaluate <span class="f">∑<sub>i=1</sub><sup>${n}</sup> (${term})</span>.`, kind: 'num', answer: v, check: x => num(x) === v,
        steps: `<p>Split the sum and use ∑<sub>i=1</sub><sup>n</sup> i = n(n + 1)/2 and ∑<sub>i=1</sub><sup>n</sup> c = cn.</p><ol><li class="f">${a} · ${n}·${n + 1}/2 = ${a * n * (n + 1) / 2}</li>${b ? `<li class="f">${b} · ${n} = ${b * n}</li>` : ''}<li class="f">${a * n * (n + 1) / 2}${b ? (b > 0 ? ' + ' : ' − ') + Math.abs(b * n) : ''} = ${v}</li></ol><p>Answer: <b>${v}</b>.</p>` };
    } }
  };
  D.GEN = GEN;
  SCR.gen = (view, arg) => {
    if (!arg || !GEN[arg]) {
      view.innerHTML = `<section class="scr"><h1 class="big">Practice</h1><p class="sub-lead">Fresh problems every time, with a step-by-step solution after you answer.</p>
<div class="list">${Object.entries(GEN).map(([k, g]) => { const r = S.gen[k]; return `<a href="#gen/${k}"><div class="ic">${g.sec.split('-')[0]}</div><div class="tx">${g.t}<small>${esc(secName(g.sec))}${r ? ` · ${r.c} of ${r.a} right` : ''}</small></div><span class="chev">›</span></a>`; }).join('')}</div></section>`;
      return;
    }
    const g = GEN[arg]; let p = g.make(), done = false, sel = new Set();
    const draw = () => {
      view.innerHTML = `<section class="scr"><div class="kick">${esc(secName(g.sec))}</div><h1 class="big" style="font-size:clamp(28px,5vw,40px)">${g.t}</h1>
<div class="prob"><div>${p.q}</div>
${p.choices ? `<div class="chk" style="margin-top:12px">${p.choices.map(c => `<button data-c="${c}">${c[0].toUpperCase() + c.slice(1)}</button>`).join('')}</div>`
        : p.kind === 'multi' ? `<div class="chk" style="margin-top:12px">${p.opts.map(c => `<button data-m="${c}" class="${sel.has(c) ? 'on' : ''}" aria-pressed="${sel.has(c)}">${c}</button>`).join('')}</div><p><button class="btn pri" id="chk">Check</button></p>`
        : `<div class="ans"><input class="t mono" id="in" ${p.kind === 'num' ? 'inputmode="numeric"' : ''} autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Your answer"><button class="btn pri" id="chk">Check</button></div>`}
<div id="fb"></div></div><div class="steps" id="st"></div>
<p class="row"><button class="btn" id="show">Show solution</button><button class="btn pri" id="new">New problem</button></p></section>`;
      const fb = $('#fb', view), st = $('#st', view);
      const result = ok => {
        if (!done) { const r = S.gen[arg] || (S.gen[arg] = { a: 0, c: 0 }); r.a++; if (ok) r.c++; D.track(g.sec, ok); }
        done = true;
        fb.innerHTML = `<p style="margin-top:10px">${ok ? `<span class="ok">Correct${D.name() && Math.random() < .5 ? ', ' + esc(D.name()) : ''}.</span>` : `<span class="no">Not quite.</span> The answer is <b>${p.answer}</b>.`}</p>`;
        st.innerHTML = `<h2 style="font-size:22px;margin-top:4px">Solution</h2>${p.steps}`;
      };
      D.on(view.firstElementChild, 'click', '.chk button[data-c]', b => { $$('.chk button', view).forEach(x => x.classList.toggle('on', x === b)); result(b.dataset.c === p.answer); });
      D.on(view.firstElementChild, 'click', '.chk button[data-m]', b => { const k = b.dataset.m; sel.has(k) ? sel.delete(k) : sel.add(k); b.classList.toggle('on'); b.setAttribute('aria-pressed', sel.has(k)); });
      const c = $('#chk', view); if (c) c.onclick = () => { if (p.kind === 'multi') result(p.check(sel)); else { const v = $('#in', view).value; if (!v.trim()) return; result(p.check(v)); } };
      const inp = $('#in', view); if (inp) inp.onkeydown = e => { if (e.key === 'Enter') c.click(); };
      $('#show', view).onclick = () => { st.innerHTML = `<h2 style="font-size:22px;margin-top:4px">Solution</h2>${p.steps}`; if (!done) { done = true; const r = S.gen[arg] || (S.gen[arg] = { a: 0, c: 0 }); r.a++; D.track(g.sec, false); } D.saveS(); };
      $('#new', view).onclick = () => { p = g.make(); done = false; sel = new Set(); draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    };
    draw();
  };
})();
