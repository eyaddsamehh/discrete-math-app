{
const { sec, def, thm, ex, note, H, P, W, $, $$, esc, parse, evalF, show, varsOf, order, rows, TF, table, on } = D;

/* ---------------- 2.1 ---------------- */
const RULES = [
  ['Modus Ponens', ['α → β', 'α'], 'β', 'affirming the hypothesis'],
  ['Modus Tollens', ['α → β', '¬β'], '¬α', 'denying the conclusion'],
  ['Hypothetical Syllogism', ['α → β', 'β → γ'], 'α → γ', 'transitivity of implication'],
  ['Disjunctive Syllogism', ['α ∨ β', '¬α'], 'β', 'disjunction elimination'],
  ['Addition', ['α'], 'α ∨ β', ''],
  ['Simplification', ['α ∧ β'], 'α', ''],
  ['Conjunction', ['α', 'β'], 'α ∧ β', ''],
  ['Resolution', ['α ∨ β', '¬α ∨ γ'], 'β ∨ γ', '']
];
const same = (a, b) => show(a) === show(b);
const neg = e => ({ op: '¬', a: e });
// try a rule on ordered premises; returns AST or null
function apply(rule, L) {
  const [a, b] = L;
  switch (rule) {
    case 'Modus Ponens': if (a.op === '→' && b && same(a.a, b)) return a.b; break;
    case 'Modus Tollens': if (a.op === '→' && b && b.op === '¬' && same(a.b, b.a)) return neg(a.a); break;
    case 'Hypothetical Syllogism': if (a.op === '→' && b && b.op === '→' && same(a.b, b.a)) return { op: '→', a: a.a, b: b.b }; break;
    case 'Disjunctive Syllogism': if (a.op === '∨' && b && b.op === '¬') { if (same(a.a, b.a)) return a.b; if (same(a.b, b.a)) return a.a; } if (a.op === '∨' && b && a.a.op === '¬' && same(a.a.a, b)) return a.b; break;
    case 'Simplification': if (a.op === '∧' && !b) return a; break; // handled specially
    case 'Conjunction': if (b) return { op: '∧', a, b }; break;
    case 'Resolution': if (a.op === '∨' && b && b.op === '∨') { if (b.a.op === '¬' && same(a.a, b.a.a)) return { op: '∨', a: a.b, b: b.b }; } break;
  }
  return null;
}
const PUZ = [
  { n: 'Example 2.3', prem: ['¬p ∧ q', 'r → p', '¬r → s', 's → t'], goal: 't' },
  { n: 'Chain', prem: ['p → q', 'q → r', 'p'], goal: 'r' },
  { n: 'Tollens twice', prem: ['p → q', 'q → r', '¬r'], goal: '¬p' },
  { n: 'Resolution', prem: ['p ∨ q', '¬p ∨ r', '¬r'], goal: 'q' }
];

sec({ id: '2-1', title: 'Formal Proofs',
lead: 'An argument is valid when the conclusion is forced by the premises. Rules of inference let us chain small valid steps into a formal proof.',
body: [
def('Definition 2.1.1 (Valid Arguments)', '<p>An <b>argument</b> is a sequence of propositions <span class="m">(α<sub>1</sub>, …, α<sub>n</sub>, β)</span>: the α<sub>i</sub> are <b>premises</b> (hypotheses) and β is the <b>conclusion</b>. It is <b>valid</b> if whenever all premises are true, the conclusion is true. Equivalently, <span class="m">(α<sub>1</sub> ∧ … ∧ α<sub>n</sub>) → β</span> is a tautology.</p>'),
W('Argument validity checker', 'premises separated by commas; look only at rows where every premise is true', el => {
  const pre = [['Modus Ponens', 'p → q, p', 'q'], ['Modus Tollens', 'p → q, ¬q', '¬p'], ['Resolution', 'p ∨ q, ¬p ∨ r', 'q ∨ r'], ['Example 2.2 (invalid)', 'p → q, q', 'p'], ['Inverse error', 'p → q, ¬p', '¬q'], ['Example 2.3', '¬p ∧ q, r → p, ¬r → s, s → t', 't']];
  el.innerHTML = `<div class="row"><label style="flex:1 1 260px">Premises <input class="t mono" id="vp" style="width:100%"></label><label style="flex:0 1 160px">Conclusion <input class="t mono" id="vc" style="width:100%"></label></div><div class="row">${pre.map((p, i) => `<button class="btn sm" data-i="${i}">${p[0]}</button>`).join('')}</div><div id="vo"></div>`;
  const set = i => { $('#vp', el).value = pre[i][1]; $('#vc', el).value = pre[i][2]; go(); };
  on(el, 'click', '[data-i]', b => set(+b.dataset.i));
  const go = () => {
    try {
      const ps = $('#vp', el).value.split(',').map(s => s.trim()).filter(Boolean).map(s => ({ label: s, e: parse(s) }));
      const c = { label: '∴ ' + $('#vc', el).value, e: parse($('#vc', el).value), res: 1 };
      const vs = order(new Set([...ps, c].flatMap(f => [...varsOf(f.e)])));
      let bad = 0, used = 0;
      const t = table(vs, [...ps, c], { mark: (env, v) => v.slice(0, -1).every(Boolean) ? (v[v.length - 1] ? (used++, 'good') : (bad++, 'bad')) : '' });
      $('#vo', el).innerHTML = t + (bad ? `<p class="no">Invalid. In the red row every premise is true but the conclusion is false: that row is a counterexample.</p>` : `<p class="ok">Valid. In all ${used} row${used === 1 ? '' : 's'} where every premise is true (green), the conclusion is true too.</p>`);
    } catch (er) { $('#vo', el).innerHTML = `<p class="err">${esc(er.message)}</p>`; }
  };
  el.addEventListener('input', go); set(0);
}),
H('Rules of inference'),
P(`<p>A rule of inference is a short valid argument. Each can be checked with the tool above.</p><div class="cols">${RULES.map(([n, pr, c, alt], i) => `<div class="box def" style="margin:0"><span class="lab">(${i + 1}) ${n}</span>${alt ? `<span style="font-size:14px;color:var(--mute)">${alt}</span>` : ''}<div class="m" style="margin-top:6px">${pr.map(x => `(${x})`).join('<br>')}<br><span style="border-top:1.5px solid currentColor;display:inline-block;padding-top:2px">∴ ${c}</span></div></div>`).join('')}</div>`),
def('Definition 2.1.2 (Formal Proof)', '<p>A <b>formal proof</b> of the validity of <span class="m">(α<sub>1</sub>, …, α<sub>n</sub>, β)</span> is a numbered sequence of statements ending in β, where each statement is a premise or follows from earlier statements by a rule of inference (or a logical equivalence), with the justification written beside it.</p>'),
W('Build a formal proof yourself', 'select one or two lines, then press a rule', el => {
  let pz = 0, lines, sel;
  el.innerHTML = `<div class="row">${PUZ.map((p, i) => `<button class="btn sm" data-z="${i}">${p.n}</button>`).join('')}</div><div id="fg" class="out"></div><div id="fl"></div><div class="row" id="fr">${RULES.filter(r => r[0] !== 'Addition').map(r => `<button class="btn sm" data-r="${r[0]}">${r[0]}</button>`).join('')}<button class="btn sm" id="fu">Undo</button></div><p id="fm" style="min-height:1.6em"></p>`;
  const start = i => { pz = i; lines = PUZ[i].prem.map(s => ({ e: parse(s), why: 'Premise' })); sel = []; draw(); $('#fm', el).textContent = ''; };
  const draw = () => {
    $$('[data-z]', el).forEach(b => b.classList.toggle('on', +b.dataset.z === pz));
    const goal = parse(PUZ[pz].goal), done = lines.some(l => same(l.e, goal));
    $('#fg', el).innerHTML = `Goal: derive <b class="m">${show(goal)}</b> ${done ? '<span class="tag y">proved</span>' : ''}`;
    $('#fl', el).innerHTML = lines.map((l, i) => `<button class="btn ${sel.includes(i) ? 'on' : ''}" data-l="${i}" style="display:flex;width:100%;gap:14px;margin:4px 0;text-align:left;font-weight:400"><b>${i + 1}.</b><span class="m" style="flex:1">${show(l.e)}</span><span style="font-size:14px;opacity:.8">${l.why}</span></button>`).join('');
  };
  on(el, 'click', '[data-z]', b => start(+b.dataset.z));
  on(el, 'click', '[data-l]', b => { const i = +b.dataset.l; sel = sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i].slice(-2); draw(); });
  on(el, 'click', '[data-r]', b => {
    const r = b.dataset.r, L = sel.map(i => lines[i].e); let res = null;
    if (r === 'Simplification' && L.length === 1 && L[0].op === '∧') res = lines.some(l => same(l.e, L[0].a)) ? L[0].b : L[0].a;
    else if (L.length === 2) res = apply(r, L) || apply(r, [L[1], L[0]]);
    if (!res) { $('#fm', el).innerHTML = `<span class="no">${r} does not apply to ${sel.length ? 'line' + (sel.length > 1 ? 's ' : ' ') + sel.map(i => i + 1).join(' and ') : 'nothing selected'}.</span> It needs premises shaped like ${RULES.find(x => x[0] === r)[1].map(x => `(${x})`).join(', ')}.`; return; }
    if (lines.some(l => same(l.e, res))) { $('#fm', el).textContent = 'That line is already in the proof.'; return; }
    lines.push({ e: res, why: `${r} using (${sel.map(i => i + 1).join(') and (')})` }); sel = [];
    $('#fm', el).innerHTML = lines.some(l => same(l.e, parse(PUZ[pz].goal))) ? '<span class="ok">Goal reached. Your list of lines is a formal proof.</span>' : ''; draw();
  });
  $('#fu', el).onclick = () => { if (lines.length > PUZ[pz].prem.length) lines.pop(); sel = []; draw(); };
  start(0);
}),
ex('Example 2.3 (the notes\' solution)', '<p>Show <span class="m">((¬p ∧ q), (r → p), (¬r → s), (s → t), t)</span> is valid.</p>', '<p class="m">1. ¬p ∧ q &nbsp; Premise<br>2. r → p &nbsp; Premise<br>3. ¬r → s &nbsp; Premise<br>4. s → t &nbsp; Premise<br>5. ¬p &nbsp; Simplification (1)<br>6. ¬r &nbsp; Modus Tollens (2), (5)<br>7. s &nbsp; Modus Ponens (3), (6)<br>8. t &nbsp; Modus Ponens (4), (7)</p>'),
H('Rules for quantified statements'),
P('<div class="cols"><div class="box def" style="margin:0"><span class="lab">Universal Instantiation</span><span class="m">∀x P(x) ∴ P(c)</span> for a particular c.</div><div class="box def" style="margin:0"><span class="lab">Universal Generalisation</span><span class="m">P(a)</span> for an <b>arbitrary</b> a <span class="m">∴ ∀x P(x)</span>.</div><div class="box def" style="margin:0"><span class="lab">Existential Instantiation</span><span class="m">∃x P(x) ∴ P(c)</span> for some (new) element c.</div><div class="box def" style="margin:0"><span class="lab">Existential Generalisation</span><span class="m">P(c) ∴ ∃x P(x)</span>.</div></div>'),
ex('Socrates', '<p>"All men are mortal. Socrates is a man. Therefore Socrates is mortal."</p>', '<p class="m">1. ∀x(M(x) → R(x)) &nbsp; Premise<br>2. M(Socrates) → R(Socrates) &nbsp; Universal Instantiation (1)<br>3. M(Socrates) &nbsp; Premise<br>4. R(Socrates) &nbsp; Modus Ponens (2), (3)</p>')
],
quiz: [
{ q: 'Which rule is used: "It is sunny and windy. Therefore it is sunny."', o: ['Addition', 'Simplification', 'Conjunction', 'Modus Ponens'], a: 1, w: 'From α ∧ β we infer α: Simplification (Example 2.1).' },
{ q: 'Is the argument <span class="m">(p → q), q ∴ p</span> valid?', o: ['Yes, by Modus Ponens', 'Yes, by Modus Tollens', 'No: p = F, q = T makes both premises true and the conclusion false', 'No: it has no premises'], a: 2, w: 'This is Example 2.2, the fallacy of affirming the conclusion.' },
{ q: 'From <span class="m">p ∨ q</span> and <span class="m">¬p</span> we may infer', o: ['¬q', 'q', 'p ∧ q', 'nothing'], a: 1, w: 'Disjunctive Syllogism (a special case of Resolution).' },
{ q: 'An argument is valid exactly when', o: ['its conclusion is a tautology', '(premises together) → conclusion is a tautology', 'every premise is true', 'the premises are consistent'], a: 1, w: 'Definition 2.1.1: the conjunction of the premises implying the conclusion must be a tautology.' },
{ q: 'From "∃x P(x)" we name an element c with P(c). That rule is', o: ['Universal Instantiation', 'Existential Instantiation', 'Existential Generalisation', 'Universal Generalisation'], a: 1, w: 'Existential Instantiation gives a name to an element known to exist.' }
]});

/* ---------------- 2.2 ---------------- */
sec({ id: '2-2', title: 'Mathematical Proofs',
lead: 'Formal proofs are for machines. Mathematicians write informal proofs: full sentences, several inference steps at once, obvious steps skipped.',
body: [
note('<span class="lab">Terminology</span><ul><li><b>Theorem</b>: a statement shown true by a proof. A <b>proposition</b> is a less important theorem.</li><li><b>Lemma</b>: a helper theorem used to prove others.</li><li><b>Corollary</b>: an easy consequence of a theorem already proved.</li><li><b>Conjecture</b>: proposed to be true but not yet proved.</li><li><b>Axiom</b>: assumed true without proof.</li><li><b>Definition</b>: gives a precise meaning to a new term.</li></ul>'),
note('<span class="lab">Field axioms</span><div class="m">1. (x + y) + z = x + (y + z) &nbsp;&nbsp; 2. x + 0 = x &nbsp;&nbsp; 3. ∀x∃y (x + y = 0)<br>4. x + y = y + x &nbsp;&nbsp; 5. (x·y)·z = x·(y·z) &nbsp;&nbsp; 6. 1·x = x<br>7. ∀x∃y (x ≠ 0 → x·y = 1) &nbsp;&nbsp; 8. x·y = y·x &nbsp;&nbsp; 9. x·(y + z) = x·y + x·z</div>'),
P('<p>Checking a pattern on many cases is not a proof. A conjecture becomes a theorem only when proved, and it is refuted by a single <b>counterexample</b>.</p>'),
thm('Theorem 2.2.1 (Fermat\'s Last Theorem)', '<p>The equation <span class="m">x<sup>n</sup> + y<sup>n</sup> = z<sup>n</sup></span> has no solution in the positive integers when <span class="m">n ≥ 3</span>.</p><p>Conjectured by Fermat in 1637, proved by Andrew Wiles (with Richard Taylor) in 1994, 358 years later.</p>'),
W('Pythagorean triples vs. Fermat', 'search x, y, z ≤ N', el => {
  el.innerHTML = `<div class="row"><label>exponent n = <select class="t" id="fn"><option>2</option><option>3</option><option>4</option></select></label><label>N = <input type="range" id="fN" min="10" max="60" value="30"> <b id="fNv"></b></label></div><div class="out" id="fo"></div>`;
  const go = () => {
    const n = +$('#fn', el).value, N = +$('#fN', el).value; $('#fNv', el).textContent = N; const sols = [];
    for (let x = 1; x <= N; x++) for (let y = x; y <= N; y++) { const s = x ** n + y ** n, z = Math.round(s ** (1 / n)); if (z <= N && z ** n === s) sols.push(`(${x}, ${y}, ${z})`); }
    $('#fo', el).innerHTML = sols.length ? `<b>${sols.length} solution${sols.length > 1 ? 's' : ''}</b> of x<sup>${n}</sup> + y<sup>${n}</sup> = z<sup>${n}</sup>:<div class="chips" style="margin-top:6px">${sols.map(s => `<span class="chip">${s}</span>`).join('')}</div>${n === 2 ? '<p>Each multiple (ka, kb, kc) of a triple is again a triple, so there are infinitely many.</p>' : ''}` : `No solutions with n = ${n} up to ${N}. Of course, a search is not a proof: Wiles' proof covers every size.`;
  };
  el.addEventListener('input', go); go();
}),
thm('Conjecture 2.2.2 (Goldbach\'s Conjecture)', '<p>Every even integer greater than 2 is the sum of two primes. Stated in 1742 in a letter to Euler; still open.</p>'),
W('Goldbach checker', 'every way to write an even number as p + q', el => {
  el.innerHTML = `<div class="row"><label>n = <input class="t" type="number" id="gn" value="36" step="2" min="4" max="5000" style="width:7em"></label><button class="btn sm" id="gr">Random even</button></div><div class="out" id="go"></div>`;
  const go = () => {
    let n = +$('#gn', el).value; if (n % 2) n++; n = Math.max(4, Math.min(5000, n));
    const P2 = []; for (let p = 2; p <= n / 2; p++) if (D.isPrime(p) && D.isPrime(n - p)) P2.push(`${p} + ${n - p}`);
    $('#go', el).innerHTML = `<b>${n}</b> has ${P2.length} Goldbach decomposition${P2.length === 1 ? '' : 's'}:<div class="chips" style="margin-top:6px">${P2.map(s => `<span class="chip">${s}</span>`).join('')}</div>`;
  };
  $('#gr', el).onclick = () => { $('#gn', el).value = 2 * (2 + Math.floor(Math.random() * 1500)); go(); };
  el.addEventListener('input', go); go();
}),
def('Definition 2.2.3 (Mathematical Proof)', '<p>A <b>proof</b> of a theorem β is a sequence of statements <span class="m">α<sub>1</sub>, …, α<sub>m</sub></span> where α<sub>m</sub> is β and each α<sub>i</sub> is an axiom, a previously proved theorem, a hypothesis, a definition, or inferred from earlier statements by a rule of inference. It is written in complete sentences.</p><p>We write <span class="m">⟹</span> for "implies" and <span class="m">⟺</span> for "if and only if" in proofs, keeping → and ↔ for formulas.</p>')
],
quiz: [
{ q: 'A statement assumed to be true without proof is', o: ['a lemma', 'an axiom', 'a corollary', 'a conjecture'], a: 1, w: 'Axioms are where we start; we do not prove them.' },
{ q: 'Goldbach\'s statement is called a conjecture because', o: ['it is false', 'it has been checked for many numbers but has no proof', 'it is an axiom', 'it was proved by Euler'], a: 1, w: 'Verifying many cases does not prove it for all even integers.' },
{ q: 'A corollary is', o: ['an easy consequence of a theorem already proved', 'a helper used to prove a bigger theorem', 'an unproved statement', 'a definition'], a: 0, w: 'That is the notes\' definition. A helper result is a lemma.' },
{ q: 'To refute a universal conjecture it suffices to', o: ['check 1000 cases', 'find one counterexample', 'find a lemma', 'state its converse'], a: 1, w: '¬∀x P(x) ≡ ∃x ¬P(x): one counterexample is enough.' }
]});

/* ---------------- 2.3 ---------------- */
const METHODS = {
  'Direct proof': { form: 'To prove p → q: assume p, then deduce q.', thm: 'Theorem 2.3.3. If n is an odd integer, then n² is odd.', steps: ['Choose an arbitrary integer n and assume n is odd.', 'By definition of odd, n = 2k + 1 for some integer k.', 'Then n² = (2k + 1)² = 4k² + 4k + 1 = 2(2k² + 2k) + 1.', 'Let m = 2k² + 2k, an integer. So n² = 2m + 1.', 'By definition, n² is odd. ∎'] },
  'Contraposition': { form: 'To prove p → q: prove the equivalent ¬q → ¬p directly.', thm: 'Theorem 2.3.6. If 3n + 2 is odd, then n is odd.', steps: ['We prove the contrapositive: if n is not odd, then 3n + 2 is not odd.', 'Assume n is even, so n = 2k for some integer k.', '3n + 2 = 3(2k) + 2 = 6k + 2 = 2(3k + 1).', 'So 3n + 2 is even, i.e. not odd.', 'Since ¬q → ¬p ≡ p → q, the theorem holds. ∎'] },
  'Contradiction': { form: 'To prove p: assume ¬p and derive a contradiction (something of the form r ∧ ¬r).', thm: 'Theorem 2.3.8. √2 is irrational.', steps: ['Assume, for contradiction, that √2 is rational.', 'Then √2 = m/n with integers m, n, n ≠ 0, and we may take the fraction in lowest terms (m and n have no common factor 2).', 'Squaring: 2 = m²/n², so m² = 2n². Thus m² is even.', 'By Corollary 2.3.4, m is even: m = 2k. Then 4k² = 2n², so n² = 2k², and n² is even.', 'So n is even too. Both m and n are even, contradicting lowest terms.', 'Hence √2 is irrational. ∎'] },
  'If and only if': { form: 'To prove p ↔ q: prove p → q and q → p.', thm: 'Theorem 2.3.10. n is odd if and only if n² is odd.', steps: ['(⟹) If n is odd, then n² is odd: this is Theorem 2.3.3.', '(⟸) If n² is odd, then n is odd: prove the contrapositive.', 'Assume n is even, n = 2k. Then n² = 4k² = 2(2k²) is even.', 'Both directions hold, so n is odd ⟺ n² is odd. ∎'] },
  'Existence': { form: 'To prove ∃x P(x): exhibit a witness (constructive) or show one must exist (non-constructive).', thm: 'Theorem 2.3.14. There exist irrational x, y with x^y rational.', steps: ['Let r = √2^√2. Either r is rational or it is not.', 'Case 1: r is rational. Take x = y = √2 (irrational by 2.3.8). Then x^y = r is rational.', 'Case 2: r is irrational. Take x = r and y = √2. Then x^y = (√2^√2)^√2 = √2^(√2·√2) = √2² = 2, rational.', 'Either way such a pair exists, though we do not know which case holds: a non-constructive proof. ∎'] }
};
sec({ id: '2-3', title: 'Proof Techniques',
lead: 'A toolbox of strategies: direct, contraposition, contradiction, biconditional, existence, and disproof by counterexample.',
body: [
P('<p><b>Universal theorems.</b> To prove <span class="m">∀x P(x)</span>: choose an arbitrary element c, use axioms, definitions, rules and earlier theorems to show P(c), then conclude ∀x P(x) by Universal Generalisation.</p>'),
thm('Theorem 2.3.1', '<p>For any real number x, we have that <span class="m">x · 0 = 0</span>.</p>', '<p>Choose an arbitrary real r. By the Additive Identity Axiom 0 + 0 = 0. Multiply by r: r·(0 + 0) = r·0. By Distributivity r·0 + r·0 = r·0. Add the additive inverse of r·0 to both sides: r·0 = 0. Since r was arbitrary, ∀x (x·0 = 0). ∎</p>'),
def('Definition 2.3.2 (Even and Odd Integers)', '<p>An integer n is <b>even</b> iff there is an integer k with <span class="m">n = 2k</span>, and <b>odd</b> iff there is an integer k with <span class="m">n = 2k + 1</span>.</p>'),
W('Proof method explorer', 'pick a technique and walk through the notes\' proof', el => {
  let m = 'Direct proof', k = 0;
  el.innerHTML = `<div class="row">${Object.keys(METHODS).map(x => `<button class="btn sm" data-m="${x}">${x}</button>`).join('')}</div><div id="pm"></div><div class="row"><button class="btn" id="pb">Back</button><button class="btn pri" id="pn">Next step</button><button class="btn" id="pa">Show all</button></div>`;
  const draw = () => {
    const M = METHODS[m];
    $$('[data-m]', el).forEach(b => b.classList.toggle('on', b.dataset.m === m));
    $('#pm', el).innerHTML = `<div class="out"><b>Strategy.</b> ${M.form}</div><p><b>${M.thm}</b></p>${M.steps.map((s, i) => i <= k ? `<div class="step ${i === k ? 'on' : ''}">${s}</div>` : '').join('')}`;
  };
  on(el, 'click', '[data-m]', b => { m = b.dataset.m; k = 0; draw(); });
  $('#pn', el).onclick = () => { k = Math.min(k + 1, METHODS[m].steps.length - 1); draw(); };
  $('#pb', el).onclick = () => { k = Math.max(0, k - 1); draw(); };
  $('#pa', el).onclick = () => { k = METHODS[m].steps.length - 1; draw(); };
  draw();
}),
thm('Theorem 2.3.3', '<p>If n is an odd integer, then n² is odd. (Direct proof.)</p>'),
thm('Corollary 2.3.4', '<p>If n² is an even integer, then n is even.</p>'),
thm('Theorem 2.3.5', '<p>If m and n are perfect squares, then mn is a perfect square.</p>', '<p>m = a², n = b² for integers a, b. Then mn = a²b² = (ab)², a perfect square. ∎</p>'),
thm('Theorem 2.3.6', '<p>Let n be an integer. If 3n + 2 is odd, then n is odd. (Contraposition.)</p>'),
def('Definition 2.3.7 (Rational and Irrational Real Numbers)', '<p>A real r is <b>rational</b> iff <span class="m">r = m/n</span> for integers m, n with n ≠ 0. A real number that is not rational is <b>irrational</b>.</p>'),
thm('Theorem 2.3.8', '<p>The number √2 is irrational. (Contradiction.)</p>'),
thm('Theorem 2.3.9', '<p>If 5n is odd, then n is odd. (Contradiction: assume n even, n = 2k, then 5n = 2(5k) is even.)</p>'),
thm('Theorem 2.3.10', '<p>n is odd if and only if n² is odd.</p>'),
thm('Corollary 2.3.11', '<p>n is even if and only if n² is even.</p>'),
thm('Theorem 2.3.12', '<p>For an integer n the following are equivalent: (i) n is even; (ii) n + 3 is odd; (iii) n² is even. Proved as a cycle (i) ⟹ (ii) ⟹ (iii) ⟹ (i).</p>'),
W('Parity table', 'watch Theorems 2.3.10 and 2.3.12 hold for many n', el => {
  el.innerHTML = `<div class="scroll" id="pt"></div>`;
  const N = [...Array(13)].map((_, i) => i - 3);
  const p = x => ((x % 2) + 2) % 2 ? 'odd' : 'even';
  $('#pt', el).innerHTML = `<table class="tt" style="font-family:inherit"><tr><th>n</th>${N.map(n => `<td>${n}</td>`).join('')}</tr>${[['n', n => n], ['n + 3', n => n + 3], ['n²', n => n * n], ['3n + 2', n => 3 * n + 2], ['5n', n => 5 * n]].map(([l, f]) => `<tr><th class="m">${l}</th>${N.map(n => `<td style="background:${p(f(n)) === 'odd' ? 'var(--acc-soft)' : 'var(--blue-soft)'}">${p(f(n))}</td>`).join('')}</tr>`).join('')}</table><p>The n row and the n² row always match; the n + 3 row is always the opposite. Checking cases illustrates a theorem, the proof establishes it.</p>`;
}),
thm('Theorem 2.3.13', '<p>There is a positive integer that is a sum of two cubes in two different ways. (Constructive existence: 1729 = 10³ + 9³ = 12³ + 1³.)</p>'),
W('Taxicab search', 'find every number up to N that is a sum of two cubes in two ways', el => {
  el.innerHTML = `<div class="row"><label>N = <select class="t" id="tN"><option>2000</option><option>20000</option><option>100000</option></select></label></div><div class="out" id="to"></div>`;
  const go = () => {
    const N = +$('#tN', el).value, M = {};
    for (let a = 1; a ** 3 < N; a++) for (let b = a; a ** 3 + b ** 3 <= N; b++) (M[a ** 3 + b ** 3] = M[a ** 3 + b ** 3] || []).push(`${b}³ + ${a}³`);
    const hits = Object.entries(M).filter(([, v]) => v.length > 1);
    $('#to', el).innerHTML = hits.map(([n, v]) => `<div><b>${n}</b> = ${v.join(' = ')}</div>`).join('') || 'None';
  };
  el.addEventListener('change', go); go();
}),
thm('Theorem 2.3.14', '<p>There exist irrational numbers x and y such that <span class="m">x<sup>y</sup></span> is rational. (Non-constructive existence.)</p>'),
H('Counterexamples'),
P('<p>To disprove <span class="m">∀x P(x)</span>, show <span class="m">∃x ¬P(x)</span>: find one counterexample.</p>'),
W('Counterexample hunter', 'test a universal claim case by case until it breaks', el => {
  const C = [['If p is prime, then 2ᵖ − 1 is prime (Example 2.11)', n => D.isPrime(n), n => { const v = 2 ** n - 1; return [v, D.isPrime(v), D.factor(v).join(' × ')]; }, 'p'], ['n² + n + 41 is prime for every n ≥ 0 (Exercise)', () => true, n => { const v = n * n + n + 41; return [v, D.isPrime(v), D.factor(v).join(' × ')]; }, 'n']];
  el.innerHTML = `<div class="row"><select class="t" id="cs">${C.map((c, i) => `<option value="${i}">${c[0]}</option>`).join('')}</select><button class="btn pri" id="cn">Test next case</button><button class="btn" id="cr">Restart</button></div><div id="co"></div>`;
  let n, out;
  const reset = () => { n = 0; out = []; draw(); };
  const draw = () => { $('#co', el).innerHTML = out.map(([k, v, ok, f]) => `<div class="step ${ok ? '' : 'on'}"><span class="m">${C[+$('#cs', el).value][3]} = ${k}</span>: ${v} ${ok ? '<span class="tag y">prime</span>' : `<span class="tag n">not prime</span> = ${f}. <b>Counterexample found.</b>`}</div>`).join(''); };
  $('#cn', el).onclick = () => {
    const c = C[+$('#cs', el).value]; if (out.length && !out[out.length - 1][2]) return;
    while (!c[1](n)) n++;
    const [v, ok, f] = c[2](n); out.push([n, v, ok, f]); n++; draw();
  };
  $('#cr', el).onclick = reset; $('#cs', el).onchange = reset; reset();
})
],
quiz: [
{ q: 'To prove "if 3n + 2 is odd then n is odd" by contraposition, you assume', o: ['3n + 2 is odd', 'n is even', 'n is odd and 3n + 2 is even', '3n + 2 is even'], a: 1, w: 'The contrapositive is "if n is not odd then 3n + 2 is not odd", so you assume n is even.' },
{ q: 'A proof by contradiction of a statement p starts by assuming', o: ['p', '¬p', 'p → q', 'nothing'], a: 1, w: 'Assume the negation and derive a contradiction.' },
{ q: 'Theorem 2.3.14 is called non-constructive because', o: ['it uses induction', 'it shows a pair exists without telling us which pair', 'it has no proof', 'it uses a counterexample'], a: 1, w: 'Either (√2, √2) or (√2^√2, √2) works, but the proof does not decide which.' },
{ q: 'Which n is a counterexample to "n² + n + 41 is prime for all n ≥ 0"?', o: ['n = 1', 'n = 10', 'n = 40', 'n = 39'], a: 2, w: '40² + 40 + 41 = 1681 = 41².' },
{ q: 'To prove three statements are equivalent it is enough to prove', o: ['(i) ⟹ (ii) only', '(i) ⟹ (ii) ⟹ (iii) ⟹ (i)', '(i) ⟹ (iii)', 'that all three are true'], a: 1, w: 'A cycle of implications gives every direction, as in Theorem 2.3.12.' }
]});
}
