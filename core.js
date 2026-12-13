/* Core: registry, helpers, propositional parser, quiz engine */
window.D = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CH = [
    { n: 1, t: 'Logic', d: 'Propositions, connectives, truth tables, equivalence, quantifiers.' },
    { n: 2, t: 'Proofs', d: 'Valid arguments, rules of inference, proof techniques.' },
    { n: 3, t: 'Mathematical Induction', d: 'Sequences, summations, induction and strong induction.' },
    { n: 4, t: 'Naive Set Theory', d: 'Sets, operations, functions, infinite cardinality, Russell.' },
    { n: 5, t: 'Number Theory', d: 'Divisibility, congruence, primes, gcd, factorisation.' },
    { n: 6, t: 'Combinatorics', d: 'Product and sum rules, pigeonholes, permutations, combinations.' },
    { n: 7, t: 'Relations', d: 'Properties, equivalence relations, partitions, partial orders.' },
    { n: 8, t: 'Graph Theory', d: 'Graphs, degrees, handshaking, complete, cycle, bipartite.' },
    { n: 9, t: 'Matrices', d: 'Real matrices, Boolean matrices, relations as matrices.' }
  ];
  const SECS = [];
  const sec = o => { o.ch = +o.id.split('-')[0]; SECS.push(o); };
  // content constructors
  const def = (lab, html) => ({ k: 'def', lab, html });
  const thm = (lab, html, proof) => ({ k: 'thm', lab, html, proof });
  const ex = (lab, html, proof) => ({ k: 'ex', lab, html, proof });
  const note = html => ({ k: 'note', html });
  const H = t => ({ k: 'h', t });
  const P = html => ({ k: 'p', html });
  const W = (t, sub, run) => ({ k: 'w', t, sub, run });

  // progress
  const KEY = 'dm-siniora-progress-v1';
  let prog = {};
  try { prog = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { prog = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };

  // svg helper
  const s = (tag, a = {}, inner = '') => `<${tag} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}>${inner}</${tag}>`;

  // ---------- propositional parser ----------
  // grammar: iff := imp ( ↔ imp )* ; imp := or ( → imp )? ; or := and ( (∨|⊕) and )* ; and := un ( ∧ un )* ; un := ¬un | atom
  function tokenize(src) {
    const out = []; let i = 0;
    const t = src.replace(/<->|<=>|iff/g, '↔').replace(/->|=>/g, '→').replace(/\bxor\b/gi, '⊕').replace(/\band\b/gi, '∧').replace(/\bor\b/gi, '∨').replace(/\bnot\b/gi, '¬');
    while (i < t.length) {
      const c = t[i];
      if (/\s/.test(c)) { i++; continue; }
      if ('¬~!'.includes(c)) { out.push('¬'); i++; continue; }
      if ('∧&^'.includes(c)) { out.push('∧'); i++; continue; }
      if ('∨|+'.includes(c) || c === 'v' && !/[a-z]/i.test(t[i + 1] || '')) { out.push('∨'); i++; continue; }
      if (c === '⊕') { out.push('⊕'); i++; continue; }
      if (c === '→') { out.push('→'); i++; continue; }
      if (c === '↔') { out.push('↔'); i++; continue; }
      if ('()'.includes(c)) { out.push(c); i++; continue; }
      if (c === 'T' || c === 'F') { out.push({ c: c === 'T' }); i++; continue; }
      if (/[a-zα-ωA-Z]/.test(c)) { out.push({ v: c }); i++; continue; }
      throw new Error(`I don't understand "${c}"`);
    }
    return out;
  }
  function parse(src) {
    const tk = tokenize(src); let p = 0;
    const peek = () => tk[p], eat = x => { if (tk[p] !== x) throw new Error(`Expected ${x}`); p++; };
    function iff() { let a = imp(); while (peek() === '↔') { p++; a = { op: '↔', a, b: imp() }; } return a; }
    function imp() { const a = or(); if (peek() === '→') { p++; return { op: '→', a, b: imp() }; } return a; }
    function or() { let a = and(); while (peek() === '∨' || peek() === '⊕') { const op = tk[p++]; a = { op, a, b: and() }; } return a; }
    function and() { let a = un(); while (peek() === '∧') { p++; a = { op: '∧', a, b: un() }; } return a; }
    function un() {
      const t = peek();
      if (t === '¬') { p++; return { op: '¬', a: un() }; }
      if (t === '(') { p++; const e = iff(); eat(')'); e.par = 1; return e; }
      if (t && typeof t === 'object') { p++; return t.v ? { v: t.v } : { c: t.c }; }
      throw new Error(t ? `Unexpected ${t}` : 'Formula ended too early');
    }
    if (!tk.length) throw new Error('Type a formula');
    const e = iff(); if (p < tk.length) throw new Error(`Unexpected ${typeof tk[p] === 'object' ? (tk[p].v || '') : tk[p]}`);
    return e;
  }
  const evalF = (e, env) => {
    if ('v' in e) return env[e.v];
    if ('c' in e) return e.c;
    const a = evalF(e.a, env);
    if (e.op === '¬') return !a;
    const b = evalF(e.b, env);
    return { '∧': a && b, '∨': a || b, '⊕': a !== b, '→': !a || b, '↔': a === b }[e.op];
  };
  const show = (e, top = true) => {
    if ('v' in e) return e.v;
    if ('c' in e) return e.c ? 'T' : 'F';
    if (e.op === '¬') return '¬' + show(e.a, false);
    const s2 = `${show(e.a, false)} ${e.op} ${show(e.b, false)}`;
    return top ? s2 : `(${s2})`;
  };
  const varsOf = (e, set = new Set()) => { if ('v' in e) set.add(e.v); if (e.a) varsOf(e.a, set); if (e.b) varsOf(e.b, set); return set; };
  const subs = (e, list = []) => { if (e.a) subs(e.a, list); if (e.b) subs(e.b, list); if (!('v' in e) && !('c' in e)) { const k = show(e); if (!list.find(x => x.k === k)) list.push({ k, e }); } return list; };
  const order = vs => [...vs].sort((x, y) => { const o = 'pqrstuwxyzαβγδ'; const i = o.indexOf(x), j = o.indexOf(y); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || x.localeCompare(y); });
  const rows = vars => { const n = vars.length, R = []; for (let i = 0; i < 2 ** n; i++) { const env = {}; vars.forEach((v, j) => env[v] = !((i >> (n - 1 - j)) & 1)); R.push(env); } return R; };
  const TF = b => b ? 'T' : 'F';
  // truth table html: formulas = [{label, e}], mark = fn(env,vals)->class
  function table(vars, cols, opt = {}) {
    const R = rows(vars);
    let h = '<div class="scroll"><table class="tt"><thead><tr>' + (opt.num ? '<th>#</th>' : '') + vars.map(v => `<th>${esc(v)}</th>`).join('') + cols.map((c, i) => `<th class="${c.res ? 'res' : ''}">${esc(c.label)}</th>`).join('') + '</tr></thead><tbody>';
    R.forEach((env, i) => {
      const vals = cols.map(c => evalF(c.e, env));
      const cls = opt.mark ? opt.mark(env, vals, i) : '';
      h += `<tr class="${cls}">` + (opt.num ? `<td>${i + 1}</td>` : '') + vars.map(v => `<td class="${TF(env[v])}">${TF(env[v])}</td>`).join('') + vals.map((v, j) => `<td class="${TF(v)} ${cols[j].res ? 'res' : ''}">${TF(v)}</td>`).join('') + '</tr>';
    });
    return h + '</tbody></table></div>';
  }
  const classify = e => { const vs = order(varsOf(e)); const R = rows(vs).map(env => evalF(e, env)); return R.every(x => x) ? 'tautology' : R.every(x => !x) ? 'contradiction' : 'contingency'; };

  // ---------- rendering ----------
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function renderQuiz(sx, host) {
    if (!sx.quiz || !sx.quiz.length) return;
    const st = prog[sx.id] || {};
    const wrap = document.createElement('section'); wrap.className = 'quiz';
    wrap.innerHTML = `<h2>Self-check</h2><p class="lead">Pick an answer to see why it is right or wrong. Get every question right to mark this lesson done.</p><div class="qs"></div><p class="score"></p>`;
    host.appendChild(wrap);
    const qs = $('.qs', wrap), score = $('.score', wrap);
    const got = new Set();
    let first = 0, tried = new Set();
    sx.quiz.forEach((q, qi) => {
      const d = document.createElement('div'); d.className = 'q';
      const opts = shuffle(q.o.map((t, i) => ({ t, i })));
      d.innerHTML = `<div class="qt">${qi + 1}. ${q.q}</div><div class="opts">${opts.map(o => `<button data-i="${o.i}">${o.t}</button>`).join('')}</div><div class="why"></div>`;
      d.addEventListener('click', ev => {
        const b = ev.target.closest('button'); if (!b) return;
        const i = +b.dataset.i, right = i === q.a;
        if (!tried.has(qi)) { tried.add(qi); if (right) first++; D.track && D.track(sx.id, right); }
        b.classList.add(right ? 'right' : 'wrong');
        d.classList.add('done');
        $('.why', d).innerHTML = (right ? '<span class="ok">Correct.</span> ' : '<span class="no">Not quite.</span> ') + q.w;
        if (right) got.add(qi);
        upd();
      });
      qs.appendChild(d);
    });
    function upd() {
      const n = sx.quiz.length;
      score.textContent = `${got.size} of ${n} answered correctly` + (tried.size === n ? `, ${first} on the first try` : '');
      if (got.size === n && !(prog[sx.id] && prog[sx.id].done)) { prog[sx.id] = { done: 1, first, at: Date.now() }; save(); D.refreshNav(); D.mark && D.mark(); score.textContent += '. Lesson marked done' + (D.name && D.name() ? `. Well done, ${D.name()}!` : '.'); }
    }
    if (st.done) score.textContent = `You finished this quiz before (${st.first} of ${sx.quiz.length} on the first try). Try it again any time.`;
  }
  function renderSec(sx, host) {
    const c = CH[sx.ch - 1];
    let h = `<article class="lesson"><div class="kick">Chapter ${c.n} · ${esc(c.t)}</div><h1>${sx.id.replace('-', '.')} ${sx.title}</h1><div class="lesson-links"></div>${sx.lead ? `<p class="lead">${sx.lead}</p>` : ''}<div class="body"></div></article>`;
    host.innerHTML = h;
    const body = $('.body', host);
    const runs = [];
    sx.body.forEach((it, idx) => {
      let node = document.createElement('div');
      if (it.k === 'h') node.innerHTML = `<h2>${it.t}</h2>`;
      else if (it.k === 'p') node.innerHTML = it.html;
      else if (it.k === 'w') {
        node.className = 'wid';
        node.innerHTML = `<div class="wh"><b>${it.t}</b>${it.sub ? `<span>${it.sub}</span>` : ''}</div><div class="wb"></div>`;
        runs.push([it.run, $('.wb', node)]);
      } else {
        node.className = 'box ' + it.k;
        const anchor = it.lab ? ` id="${slug(it.lab)}"` : '';
        node.innerHTML = `${it.lab ? `<span class="lab"${anchor}>${it.lab}</span>` : ''}${it.html}${it.proof ? `<details class="proof"><summary>${it.k === 'ex' ? 'Show solution' : 'Show proof'}</summary>${it.proof}</details>` : ''}`;
      }
      body.appendChild(node);
    });
    runs.forEach(([fn, el]) => { try { fn(el); } catch (e) { el.innerHTML = `<p class="err">This widget hit an error: ${esc(e.message)}</p>`; console.error(e); } });
    renderQuiz(sx, host.firstElementChild);
    const i = SECS.indexOf(sx), pv = SECS[i - 1], nx = SECS[i + 1];
    const pn = document.createElement('nav'); pn.className = 'pn';
    pn.innerHTML = (pv ? `<a href="#s${pv.id}"><small>Previous</small>${pv.id.replace('-', '.')} ${pv.title}</a>` : '<a href="#home"><small>Back to</small>Course map</a>') + (nx ? `<a class="nx" href="#s${nx.id}"><small>Next</small>${nx.id.replace('-', '.')} ${nx.title}</a>` : '<a class="nx" href="#home"><small>Finished!</small>Course map</a>');
    host.firstElementChild.appendChild(pn);
    if (D.afterLesson) try { D.afterLesson(sx, host.firstElementChild); } catch (e) { console.error(e); }
  }
  const slug = t => 'x' + t.replace(/<[^>]+>/g, '').replace(/[^0-9a-zA-Z]+/g, '-').replace(/-+$/, '').toLowerCase();

  // small util for widgets
  const on = (el, ev, sel, fn) => el.addEventListener(ev, e => { const t = e.target.closest(sel); if (t && el.contains(t)) fn(t, e); });
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const factor = n => { const f = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { f.push(p); n /= p; } if (n > 1) f.push(n); return f; };
  const mod = (a, m) => ((a % m) + m) % m;
  const fact = n => { let r = 1n; for (let i = 2n; i <= BigInt(n); i++) r *= i; return r; };
  const css = name => getComputedStyle(document.body).getPropertyValue(name).trim();

  return { $, $$, esc, CH, SECS, sec, def, thm, ex, note, H, P, W, prog, save, s, parse, evalF, show, varsOf, subs, order, rows, TF, table, classify, renderSec, slug, on, gcd, isPrime, factor, mod, fact, shuffle, css, refreshNav: () => {} };
})();
