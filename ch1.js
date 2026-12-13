{
const { sec, def, thm, ex, note, H, P, W, $, $$, esc, parse, evalF, show, varsOf, subs, order, rows, TF, table, classify, on } = D;

// shared: formula input with symbol keys
function formulaInput(el, id, val) {
  el.insertAdjacentHTML('beforeend', `<div class="row"><input class="t mono" id="${id}" value="${esc(val)}" style="flex:1 1 260px" spellcheck="false" aria-label="Formula"></div>
<div class="row">${['¬', '∧', '∨', '⊕', '→', '↔', '(', ')', 'p', 'q', 'r'].map(c => `<button class="btn sym sm" data-ins="${c}">${c}</button>`).join('')}</div>`);
  const inp = $('#' + id, el);
  on(el, 'click', '[data-ins]', b => { if (!inp.closest('.row').parentElement.contains(b)) return; const s = inp.selectionStart ?? inp.value.length, e2 = inp.selectionEnd ?? s; inp.value = inp.value.slice(0, s) + b.dataset.ins + inp.value.slice(e2); inp.focus(); inp.setSelectionRange(s + 1, s + 1); inp.dispatchEvent(new Event('input')); });
  return inp;
}
D.formulaInput = formulaInput;

/* ---------------- 1.1 ---------------- */
sec({ id: '1-1', title: 'Propositional Logic',
lead: 'Logic is the language every later chapter is written in. We start with statements that are simply true or false and the operators that glue them together.',
body: [
def('Definition 1.1.1 (Proposition)', '<p>A <b>proposition</b> is a declarative statement that is either true or false, but not both.</p><p>"Cairo is the capital of Egypt" is a proposition (true). "1 + 1 = 3" is a proposition (false). "What time is it?" and "x + 1 = 2" are not: a question declares nothing, and the truth of the second depends on <span class="m">x</span>. We use propositional variables <span class="m">p, q, r, α, β, γ</span> and write T for true and F for false.</p>'),
def('Definition 1.1.2 (Negation)', '<p>The negation of α, written <span class="m">¬α</span>, is "it is not the case that α". It is false when α is true and true when α is false.</p>'),
def('Definition 1.1.3 (Conjunction)', '<p><span class="m">(α ∧ β)</span>, "α and β", is true only when both α and β are true.</p>'),
def('Definition 1.1.4 (Disjunction)', '<p><span class="m">(α ∨ β)</span>, "α or β", is true when α, or β, or both are true. It is false only when both are false.</p>'),
def('Definition 1.1.5 (Exclusive-Or)', '<p><span class="m">(α ⊕ β)</span>, "α or β but not both", is true only when exactly one of α, β is true.</p>'),
def('Definition 1.1.6 (Implication)', '<p>The conditional <span class="m">(α → β)</span>, "if α, then β", has hypothesis (premise) α and conclusion β. It is <b>false only when α is true and β is false</b>; otherwise it is true.</p><p>Other readings: α implies β; β if α; α is sufficient for β; β is necessary for α; α only if β; β whenever α.</p>'),
def('Definition 1.1.7 (Biconditional Statement)', '<p><span class="m">(α ↔ β)</span>, "α if and only if β", is true only when α and β have the same truth value.</p>'),
W('Connective switchboard', 'flip α and β and watch every connective respond', el => {
  let a = true, b = false;
  const C = [['¬α', 'not α', (a) => !a], ['α ∧ β', 'α and β', (a, b) => a && b], ['α ∨ β', 'α or β', (a, b) => a || b], ['α ⊕ β', 'α or β, not both', (a, b) => a !== b], ['α → β', 'if α then β', (a, b) => !a || b], ['α ↔ β', 'α iff β', (a, b) => a === b]];
  el.innerHTML = `<div class="row"><button class="btn" id="sa"></button><button class="btn" id="sb"></button></div><div class="out" id="sw"></div><p id="swn" style="color:var(--mute);font-size:15px"></p>`;
  const draw = () => {
    $('#sa', el).textContent = `α = ${TF(a)}`; $('#sa', el).className = 'btn ' + (a ? 'on' : '');
    $('#sb', el).textContent = `β = ${TF(b)}`; $('#sb', el).className = 'btn ' + (b ? 'on' : '');
    $('#sw', el).innerHTML = `<div class="bars">${C.map(([f, r, fn]) => { const v = fn(a, b); return `<div class="r" style="grid-template-columns:5.5em minmax(0,1fr) 2em"><span class="m">${f}</span><span>${r}</span><span class="tag ${v ? 'y' : 'n'}">${TF(v)}</span></div>`; }).join('')}</div>`;
    $('#swn', el).textContent = a && !b ? 'This is the one case where α → β is false: a true hypothesis with a false conclusion.' : !a ? 'α is false, so α → β is true no matter what β is (a "vacuously true" implication).' : 'Both true: every connective except ⊕ is true here.';
  };
  $('#sa', el).onclick = () => { a = !a; draw(); }; $('#sb', el).onclick = () => { b = !b; draw(); }; draw();
}),
def('Definition 1.1.8 (Compound Proposition)', '<p>Defined recursively: (i) any propositional variable is a compound proposition; (ii) if α and β are compound propositions, so are <span class="m">¬α, (α∧β), (α∨β), (α→β), (α↔β)</span>.</p><p>Order of operations when brackets are dropped: <span class="m">¬</span> first, then <span class="m">∧</span>, then <span class="m">∨</span>, then <span class="m">→</span>, then <span class="m">↔</span>. A compound proposition with <span class="m">n</span> variables has a truth table with <span class="m">2<sup>n</sup></span> rows.</p>'),
W('Truth table builder', 'type any compound proposition; columns build up from the inside out', el => {
  const presets = ['(p → q) ∧ (q → p)', 'p ∨ ¬p', '(p ∧ q) → r', '¬(p ∧ q) ↔ (¬p ∨ ¬q)', '(p ⊕ q) ∧ p', 'p ∧ ¬p'];
  el.innerHTML = `<p style="margin-top:0">Typing shortcuts: <code>-&gt;</code> for →, <code>&lt;-&gt;</code> for ↔, <code>~</code> for ¬, <code>&amp;</code> for ∧, <code>|</code> for ∨.</p>`;
  const inp = formulaInput(el, 'ttf', presets[0]);
  el.insertAdjacentHTML('beforeend', `<div class="row">${presets.map(p => `<button class="btn sm" data-p="${esc(p)}"><span class="m">${esc(p)}</span></button>`).join('')}</div><div id="tto"></div>`);
  on(el, 'click', '[data-p]', b => { inp.value = b.dataset.p; go(); });
  const go = () => {
    const o = $('#tto', el);
    try {
      const e = parse(inp.value), vs = order(varsOf(e)); if (vs.length > 5) throw new Error('Use at most 5 variables');
      const cols = subs(e).map(x => ({ label: x.k, e: x.e })); if (cols.length) cols[cols.length - 1].res = 1; else cols.push({ label: show(e), e, res: 1 });
      const k = classify(e);
      o.innerHTML = table(vs, cols) + `<p>${vs.length} variable${vs.length > 1 ? 's' : ''}, so ${2 ** vs.length} rows. This proposition is a <span class="tag ${k === 'tautology' ? 'y' : k === 'contradiction' ? 'n' : 'b'}">${k}</span> (see Definition 1.3.1).</p>`;
    } catch (er) { o.innerHTML = `<p class="err">${esc(er.message)}</p>`; }
  };
  inp.addEventListener('input', go); go();
}),
P('<h3>Contrapositive, converse and inverse</h3><p>From <span class="m">(α → β)</span> we form three new conditionals: the <b>contrapositive</b> <span class="m">(¬β → ¬α)</span>, the <b>converse</b> <span class="m">(β → α)</span>, and the <b>inverse</b> <span class="m">(¬α → ¬β)</span>.</p>'),
W('Four conditionals side by side', 'which ones always agree with the original?', el => {
  el.innerHTML = `<div class="row"><label>If <input class="t" id="ch" value="there is electricity" style="width:14em"></label><label>then <input class="t" id="cc" value="there is light" style="width:12em"></label></div><div id="co"></div>`;
  const neg = s => 'there is no ' + s.replace(/^there is (a |an )?/, '');
  const go = () => {
    const h = $('#ch', el).value.trim() || 'α', c = $('#cc', el).value.trim() || 'β';
    const n = s => /^there is /.test(s) ? neg(s) : 'not (' + s + ')';
    const F = [['Original', 'α → β', `If ${h}, then ${c}.`], ['Contrapositive', '¬β → ¬α', `If ${n(c)}, then ${n(h)}.`], ['Converse', 'β → α', `If ${c}, then ${h}.`], ['Inverse', '¬α → ¬β', `If ${n(h)}, then ${n(c)}.`]];
    $('#co', el).innerHTML = `<div class="cols">${F.map(([k, f, s]) => `<div class="out"><b>${k}</b> <span class="m">${f}</span><br>${esc(s)}</div>`).join('')}</div>` +
      table(['α', 'β'], F.map(([k, f]) => ({ label: k, e: parse(f), res: k === 'Original' || k === 'Contrapositive' }))) +
      '<p>The highlighted columns are identical: a conditional is <b>equivalent to its contrapositive</b>. The converse and inverse match each other but not the original.</p>';
  };
  el.addEventListener('input', go); go();
}),
W('The coins of Logistan (Example 1.8)', 'rule: if a coin shows a King on one side, it has a duck on the other', el => {
  const coins = [['King', 'which animal is on the back?', true], ['Queen', 'the rule says nothing about Queens', false], ['Cat', 'a King on the back would break the rule', true], ['Duck', 'a duck is allowed with either royal', false]];
  let picked = new Set();
  el.innerHTML = `<p style="margin-top:0">Four coins show <b>King, Queen, Cat, Duck</b>. Click the coins you must flip to check the rule, then press Check.</p><div class="row" id="cn"></div><div class="row"><button class="btn pri" id="ck">Check</button></div><div id="cr"></div>`;
  const draw = () => { $('#cn', el).innerHTML = coins.map(([t], i) => `<button class="btn ${picked.has(i) ? 'on' : ''}" data-i="${i}" style="border-radius:50%;width:84px;height:84px">${t}</button>`).join(''); };
  on(el, 'click', '[data-i]', b => { const i = +b.dataset.i; picked.has(i) ? picked.delete(i) : picked.add(i); draw(); });
  $('#ck', el).onclick = () => {
    const right = [0, 2].every(i => picked.has(i)) && picked.size === 2;
    $('#cr', el).innerHTML = `<div class="out"><p>${right ? '<span class="ok">Exactly right.</span>' : '<span class="no">Not yet.</span>'} Flip <b>King</b> and <b>Cat</b>.</p><ul>${coins.map(([t, why, need]) => `<li><b>${t}</b>: ${need ? 'flip' : 'leave'}. ${why}.</li>`).join('')}</ul><p>The rule is K → D. It can only fail when K is true and D is false. The Cat coin is "¬D", so by the contrapositive ¬D → ¬K it must not hide a King.</p></div>`;
  };
  draw();
})
],
quiz: [
{ q: 'Which of these is a proposition?', o: ['x + 2 = 5', 'Close the door.', '7 is an even number.', 'Is it raining?'], a: 2, w: '"7 is an even number" is a declarative statement with a definite truth value (false). The others depend on a variable, give a command, or ask a question.' },
{ q: 'When is <span class="m">(α → β)</span> false?', o: ['When α is false and β is true', 'When α is true and β is false', 'When both are false', 'When both are true'], a: 1, w: 'By Definition 1.1.6 an implication is false only when the hypothesis is true and the conclusion is false.' },
{ q: 'The contrapositive of "If it rains, then the ground is wet" is', o: ['If the ground is wet, then it rains.', 'If it does not rain, then the ground is not wet.', 'If the ground is not wet, then it does not rain.', 'It rains and the ground is not wet.'], a: 2, w: 'The contrapositive of α → β is ¬β → ¬α. The first option is the converse and the second is the inverse.' },
{ q: 'How many rows does the truth table of <span class="m">(p ∧ q) → (r ∨ s)</span> have?', o: ['4', '8', '16', '32'], a: 2, w: 'There are 4 propositional variables, so 2<sup>4</sup> = 16 rows.' },
{ q: '<span class="m">(α ⊕ β)</span> is true when', o: ['α and β are both true', 'exactly one of α, β is true', 'at least one is true', 'both are false'], a: 1, w: 'Exclusive-or means "α or β but not both".' }
]});

/* ---------------- 1.2 ---------------- */
sec({ id: '1-2', title: 'Applications of Logic',
lead: 'The same five connectives run computers, search engines, circuits and puzzles.',
body: [
H('Manipulation of information'),
P('<p>Computers store information as bit strings. With 1 for T and 0 for F, the bit operations AND, OR, XOR are exactly <span class="m">∧, ∨, ⊕</span> applied position by position.</p>'),
W('Bit string calculator', 'click any bit to flip it', el => {
  let A = '0110110110'.split('').map(Number), B = '1100011101'.split('').map(Number), op = 'AND';
  const f = { AND: (x, y) => x & y, OR: (x, y) => x | y, XOR: (x, y) => x ^ y };
  el.innerHTML = `<div class="row">${Object.keys(f).map(k => `<button class="btn" data-op="${k}">${k}</button>`).join('')}</div><div id="bo" class="scroll"></div>`;
  const cell = (b, r, i, cl = '') => `<button class="btn sm ${b ? 'on' : ''} ${cl}" ${r ? `data-r="${r}" data-i="${i}"` : 'disabled'} style="width:38px;padding:0;font-family:var(--m)">${b}</button>`;
  const draw = () => {
    $$('[data-op]', el).forEach(b => b.classList.toggle('on', b.dataset.op === op));
    const C = A.map((x, i) => f[op](x, B[i]));
    $('#bo', el).innerHTML = `<table class="tt"><tr><th></th><td style="border:0">${A.map((b, i) => cell(b, 'A', i)).join('')}</td></tr><tr><th>${op}</th><td style="border:0">${B.map((b, i) => cell(b, 'B', i)).join('')}</td></tr><tr><th>=</th><td style="border:0;border-top:2px solid var(--ink)">${C.map(b => cell(b)).join('')}</td></tr></table>`;
  };
  on(el, 'click', '[data-op]', b => { op = b.dataset.op; draw(); });
  on(el, 'click', '[data-r]', b => { const R = b.dataset.r === 'A' ? A : B; R[+b.dataset.i] ^= 1; draw(); });
  draw();
}),
H('Translating natural languages'),
ex('Examples from the notes', '<ul><li>"If you can access the internet from campus, then either you are a computer hacker or a university student": <span class="m">t → (h ∨ s)</span>.</li><li>"Dina is tired, but she went to play football": <span class="m">t ∧ f</span> ("but" is "and").</li><li>"I will go to the beach unless the weather is cloudy": <span class="m">¬c → b</span> ("unless" means "if not").</li><li>"You can\'t get a job unless you have experience": <span class="m">¬e → ¬j</span>.</li><li>"You cannot ride the roller coaster if you are under one meter tall unless you are older than 16": <span class="m">(u ∧ ¬d) → ¬r</span>.</li></ul>'),
H('System specifications'),
P('<p>Specifications are <b>consistent</b> when some assignment of truth values makes all of them true at once. Example 1.11: <span class="m">s ∨ t</span>, <span class="m">¬s</span>, <span class="m">s → t</span> are consistent, using s = F, t = T.</p>'),
W('Consistency checker', 'list specifications separated by commas', el => {
  el.innerHTML = `<div class="row"><input class="t mono" id="spi" value="s ∨ t, ¬s, s → t" style="flex:1 1 300px" spellcheck="false" aria-label="Specifications"></div><div class="row"><button class="btn sm" data-p="s ∨ t, ¬s, s → t">Example 1.11</button><button class="btn sm" data-p="p → q, q → r, p, ¬r">Inconsistent set</button><button class="btn sm" data-p="p ∨ q, ¬p ∨ ¬q, p → q">Another</button></div><div id="spo"></div>`;
  const inp = $('#spi', el);
  on(el, 'click', '[data-p]', b => { inp.value = b.dataset.p; go(); });
  const go = () => {
    try {
      const fs = inp.value.split(',').map(x => x.trim()).filter(Boolean).map(x => ({ label: x, e: parse(x) }));
      const vs = order(new Set(fs.flatMap(f => [...varsOf(f.e)])));
      let hits = 0;
      const t = table(vs, fs, { mark: (env, vals) => vals.every(Boolean) ? (hits++, 'good') : '' });
      $('#spo', el).innerHTML = t + (hits ? `<p class="ok">Consistent: the green row${hits > 1 ? 's make' : ' makes'} every specification true.</p>` : '<p class="no">Inconsistent: no row makes all specifications true.</p>');
    } catch (er) { $('#spo', el).innerHTML = `<p class="err">${esc(er.message)}</p>`; }
  };
  inp.addEventListener('input', go); go();
}),
P('<p><b>Boolean searches</b> use the same connectives: searching "New AND Cairo AND Universities" returns pages containing all three words.</p>'),
H('Digital circuit design'),
P('<p>Claude Shannon observed in his 1938 MIT master\'s thesis that propositional logic describes hardware. Circuits are built from three gates: the inverter (¬), the OR gate (∨) and the AND gate (∧). Example 1.12 asks for a circuit computing <span class="m">((p ∧ ¬q) ∨ ¬r)</span>.</p>'),
W('Live circuit for ((p ∧ ¬q) ∨ ¬r)', 'click the inputs; lit wires carry 1', el => {
  const st = { p: 1, q: 0, r: 1 };
  el.innerHTML = `<div class="row">${['p', 'q', 'r'].map(k => `<button class="btn" data-k="${k}"></button>`).join('')}</div><svg class="cv" id="circ" viewBox="0 0 560 230" aria-label="Logic circuit"></svg>`;
  const draw = () => {
    $$('[data-k]', el).forEach(b => { b.textContent = `${b.dataset.k} = ${st[b.dataset.k]}`; b.className = 'btn ' + (st[b.dataset.k] ? 'on' : ''); });
    const nq = 1 - st.q, nr = 1 - st.r, and = st.p & nq, out = and | nr;
    const col = v => v ? 'var(--acc)' : 'var(--line)';
    const w = (d, v) => `<path d="${d}" fill="none" stroke="${col(v)}" stroke-width="${v ? 4 : 3}"/>`;
    const lab = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="15" fill="currentColor" class="mt">${t}</text>`;
    const inv = (x, y) => `<path d="M${x} ${y - 14} L${x + 26} ${y} L${x} ${y + 14}z" fill="var(--bg)" stroke="currentColor" stroke-width="2"/><circle cx="${x + 31}" cy="${y}" r="5" fill="var(--bg)" stroke="currentColor" stroke-width="2"/>`;
    const andG = (x, y) => `<path d="M${x} ${y - 26} h24 a26 26 0 0 1 0 52 h-24z" fill="var(--bg)" stroke="currentColor" stroke-width="2"/><text x="${x + 22}" y="${y + 5}" text-anchor="middle" font-size="12" fill="var(--mute)">AND</text>`;
    const orG = (x, y) => `<path d="M${x} ${y - 26} q40 0 56 26 q-16 26 -56 26 q14 -26 0 -52z" fill="var(--bg)" stroke="currentColor" stroke-width="2"/><text x="${x + 24}" y="${y + 5}" text-anchor="middle" font-size="12" fill="var(--mute)">OR</text>`;
    $('#circ', el).innerHTML =
      w('M40 40 H250', st.p) + w('M40 100 H110', st.q) + w('M147 100 H200 V68 H250', nq) + w('M40 180 H110', st.r) + w('M147 180 H340 V166 H376', nr) +
      w('M300 54 H330 V114 H376', and) + w('M426 140 H516', out) +
      inv(110, 100) + inv(110, 180) + andG(250, 54) + orG(370, 140) +
      lab(14, 45, 'p') + lab(14, 105, 'q') + lab(14, 185, 'r') + lab(160, 92, '¬q') + lab(160, 172, '¬r') + lab(298, 40, 'p∧¬q') +
      `<circle cx="530" cy="140" r="14" fill="${out ? 'var(--acc)' : 'var(--panel)'}" stroke="currentColor" stroke-width="2"/>` + lab(530, 168, `output ${out}`, 'middle');
  };
  on(el, 'click', '[data-k]', b => { st[b.dataset.k] ^= 1; draw(); });
  draw();
}),
H('Logic puzzles'),
P('<p>Example 1.13. Knights always tell the truth and knaves always lie. A says "B is a knight". B says "We are of opposite types". The method: try every case and throw away the ones that lead to a contradiction.</p>'),
W('Knights and knaves case checker', 'a person\'s statement must be true exactly when they are a knight', el => {
  const types = ['knight', 'knave'];
  el.innerHTML = `<div class="row"><button class="btn on" data-z="2">Example 1.13 (two people)</button><button class="btn" data-z="3">Exercise with a spy</button></div><div id="kk"></div>`;
  const two = () => {
    const R = [];
    for (const A of types) for (const B of types) {
      const sA = B === 'knight', sB = A !== B;
      const okA = (A === 'knight') === sA, okB = (B === 'knight') === sB;
      R.push(`<tr class="${okA && okB ? 'good' : 'bad'}"><td>${A}</td><td>${B}</td><td>${TF(sA)}</td><td>${TF(sB)}</td><td>${okA && okB ? 'consistent' : !okA ? 'A\'s claim clashes with A\'s type' : 'B\'s claim clashes with B\'s type'}</td></tr>`);
    }
    return `<div class="scroll"><table class="tt"><tr><th>A</th><th>B</th><th>"B is a knight"</th><th>"opposite types"</th><th>verdict</th></tr>${R.join('')}</table></div><p>Only one case survives: <b>both A and B are knaves</b>, as the notes conclude.</p>`;
  };
  const three = () => {
    const P3 = [['knight', 'knave', 'spy'], ['knight', 'spy', 'knave'], ['knave', 'knight', 'spy'], ['knave', 'spy', 'knight'], ['spy', 'knight', 'knave'], ['spy', 'knave', 'knight']];
    const R = P3.map(([A, B, C]) => {
      const s = [A === 'knight', A !== 'knave', B !== 'knave'], who = [A, B, C];
      const ok = who.map((t, i) => t === 'spy' || (t === 'knight') === s[i]);
      const good = ok.every(Boolean);
      return `<tr class="${good ? 'good' : 'bad'}"><td>${A}</td><td>${B}</td><td>${C}</td>${s.map((v, i) => `<td>${TF(v)}${ok[i] ? '' : ' ✗'}</td>`).join('')}</tr>`;
    });
    return `<p>A: "I am the knight". B: "A is not the knave". C: "B is not the knave". Exactly one knight, one knave, one spy; spies may say anything.</p><div class="scroll"><table class="tt"><tr><th>A</th><th>B</th><th>C</th><th>A's claim</th><th>B's claim</th><th>C's claim</th></tr>${R.join('')}</table></div><p>✗ marks a knight saying something false or a knave saying something true. The surviving row: <b>A is the knave, B is the spy, C is the knight</b>.</p>`;
  };
  const go = z => { $$('[data-z]', el).forEach(b => b.classList.toggle('on', b.dataset.z == z)); $('#kk', el).innerHTML = z == 2 ? two() : three(); };
  on(el, 'click', '[data-z]', b => go(b.dataset.z)); go(2);
})
],
quiz: [
{ q: '"I will go to the beach unless the weather is cloudy" translates to', o: ['b → c', '¬c → b', 'c → b', 'b ∧ ¬c'], a: 1, w: '"Unless" means "if not": if it is not cloudy, then I go to the beach.' },
{ q: 'What is <span class="m">1011 XOR 0110</span>?', o: ['0010', '1111', '1101', '0011'], a: 2, w: 'XOR gives 1 where the bits differ: 1⊕0=1, 0⊕1=1, 1⊕1=0, 1⊕0=1, so 1101.' },
{ q: 'A set of specifications is consistent when', o: ['every specification is a tautology', 'some single assignment makes all of them true', 'each one is true for some assignment, possibly different ones', 'none of them is a contradiction'], a: 1, w: 'Consistency needs one assignment that satisfies all of them at the same time.' },
{ q: 'In the circuit for <span class="m">((p ∧ ¬q) ∨ ¬r)</span>, which input gives output 0?', o: ['p=1, q=0, r=1', 'p=0, q=0, r=0', 'p=1, q=1, r=1', 'p=1, q=0, r=0'], a: 2, w: 'With q=1 the AND gate gives 0, and with r=1 the inverter gives 0, so the OR gate outputs 0.' }
]});

/* ---------------- 1.3 ---------------- */
sec({ id: '1-3', title: 'Logical Equivalence',
lead: 'Two different-looking propositions can say exactly the same thing. This lesson is about recognising and proving that.',
body: [
def('Definition 1.3.1 (Tautology; Contradiction; and Contingency)', '<ul><li>A <b>tautology</b> is always true, whatever the truth values of its variables. Example: <span class="m">p ∨ ¬p</span>.</li><li>A <b>contradiction</b> (fallacy) is always false. Example: <span class="m">p ∧ ¬p</span>.</li><li>A <b>contingency</b> is neither.</li></ul>'),
def('Definition 1.3.2 (Logical Equivalence)', '<p>α and β are <b>logically equivalent</b>, written <span class="m">α ≡ β</span>, if they have the same truth value in every case. Equivalently, <span class="m">(α ↔ β)</span> is a tautology.</p>'),
W('Equivalence checker', 'compare two propositions row by row', el => {
  const P2 = [['¬(p ∨ q)', '¬p ∧ ¬q', 'De Morgan'], ['p → q', '¬q → ¬p', 'contrapositive'], ['p → q', 'q → p', 'converse'], ['¬(p ∧ q)', '¬p ∧ ¬q', 'Example 1.20'], ['p ∨ (q ∧ r)', '(p ∨ q) ∧ (p ∨ r)', 'distributive'], ['¬(p → q)', 'p ∧ ¬q', 'Example 1.23'], ['p ↔ q', '(p → q) ∧ (q → p)', 'biconditional']];
  el.innerHTML = `<div class="cols"><div><b>α</b><div id="e1"></div></div><div><b>β</b><div id="e2"></div></div></div><div class="row">${P2.map(([a, b, n], i) => `<button class="btn sm" data-i="${i}">${n}</button>`).join('')}</div><div id="eo"></div>`;
  const i1 = formulaInput($('#e1', el), 'eqa', P2[0][0]), i2 = formulaInput($('#e2', el), 'eqb', P2[0][1]);
  on(el, 'click', '[data-i]', b => { const [a, c] = P2[+b.dataset.i]; i1.value = a; i2.value = c; go(); });
  const go = () => {
    try {
      const a = parse(i1.value), b = parse(i2.value), vs = order(new Set([...varsOf(a), ...varsOf(b)]));
      let bad = 0;
      const t = table(vs, [{ label: show(a), e: a, res: 1 }, { label: show(b), e: b, res: 1 }], { mark: (env, v) => v[0] !== v[1] ? (bad++, 'bad') : '' });
      $('#eo', el).innerHTML = t + (bad ? `<p class="no">Not equivalent: they differ in ${bad} row${bad > 1 ? 's' : ''} (shown in red). One such row is enough to prove <span class="m">α ≢ β</span>.</p>` : '<p class="ok">Equivalent: the two highlighted columns agree in every row, so α ≡ β.</p>');
    } catch (er) { $('#eo', el).innerHTML = `<p class="err">${esc(er.message)}</p>`; }
  };
  el.addEventListener('input', go); go();
}),
note(`<span class="lab">Famous logical equivalences</span><div class="scroll"><table class="tt" style="font-size:16px"><tr><th>Law</th><th>Equivalences</th></tr>
<tr><td>Identity</td><td>α ∧ T ≡ α, α ∨ F ≡ α</td></tr><tr><td>Domination</td><td>α ∨ T ≡ T, α ∧ F ≡ F</td></tr><tr><td>Idempotent</td><td>α ∨ α ≡ α, α ∧ α ≡ α</td></tr><tr><td>Double negation</td><td>¬¬α ≡ α</td></tr><tr><td>Commutative</td><td>α ∨ β ≡ β ∨ α, α ∧ β ≡ β ∧ α</td></tr><tr><td>Associative</td><td>(α ∨ β) ∨ γ ≡ α ∨ (β ∨ γ), same for ∧</td></tr><tr><td>Distributive</td><td>α ∨ (β ∧ γ) ≡ (α ∨ β) ∧ (α ∨ γ)<br>α ∧ (β ∨ γ) ≡ (α ∧ β) ∨ (α ∧ γ)</td></tr><tr><td>De Morgan</td><td>¬(α ∧ β) ≡ ¬α ∨ ¬β, ¬(α ∨ β) ≡ ¬α ∧ ¬β</td></tr><tr><td>Conditional</td><td>α → β ≡ ¬α ∨ β ≡ ¬β → ¬α<br>α ∨ β ≡ ¬α → β, α ∧ β ≡ ¬(α → ¬β)</td></tr><tr><td>Biconditional</td><td>α ↔ β ≡ (α → β) ∧ (β → α) ≡ ¬α ↔ ¬β</td></tr></table></div>`),
ex('Example 1.24', '<p>Show <span class="m">¬(p ∨ (¬p ∧ q)) ≡ ¬p ∧ ¬q</span> using laws instead of a table.</p>', '<p class="m">¬(p ∨ (¬p ∧ q)) ≡ ¬((p ∨ ¬p) ∧ (p ∨ q)) &nbsp;(distributive)<br>≡ ¬(T ∧ (p ∨ q)) &nbsp;(p ∨ ¬p is a tautology)<br>≡ ¬(p ∨ q) &nbsp;(identity)<br>≡ ¬p ∧ ¬q &nbsp;(De Morgan)</p>'),
ex('Example 1.25', '<p>Show <span class="m">(p ∧ q) → (p ∨ q)</span> is a tautology.</p>', '<p class="m">≡ ¬(p ∧ q) ∨ (p ∨ q) ≡ (¬p ∨ ¬q) ∨ (p ∨ q) ≡ (¬p ∨ p) ∨ (¬q ∨ q) ≡ T ∨ T ≡ T</p>'),
P('<p>A proposition is <b>satisfiable</b> if some assignment makes it true, and <b>unsatisfiable</b> otherwise (then it is a contradiction). A <b>disjunctive normal form</b> (DNF) is a disjunction of conjunctions of variables or their negations. Every compound proposition is equivalent to one in DNF.</p>'),
W('DNF from any truth table (Example 1.27)', 'click the α column to set each output', el => {
  let out = [1, 0, 0, 1, 0, 1, 1, 0];
  el.innerHTML = `<div id="dn"></div><div class="row"><button class="btn sm" id="dr">Example 1.27</button><button class="btn sm" id="dx">Random table</button></div><div class="out" id="dd"></div>`;
  const vs = ['p', 'q', 'r'];
  const draw = () => {
    const R = rows(vs);
    $('#dn', el).innerHTML = `<div class="scroll"><table class="tt"><tr><th>Case</th>${vs.map(v => `<th>${v}</th>`).join('')}<th class="res">α (click)</th><th>term</th></tr>${R.map((env, i) => { const term = vs.map(v => (env[v] ? '' : '¬') + v).join(' ∧ '); return `<tr class="${out[i] ? 'good' : ''}"><td>${i + 1}</td>${vs.map(v => `<td class="${TF(env[v])}">${TF(env[v])}</td>`).join('')}<td class="res click ${TF(out[i])}" data-r="${i}" tabindex="0">${TF(out[i])}</td><td>${out[i] ? term : ''}</td></tr>`; }).join('')}</table></div>`;
    const terms = R.map((env, i) => out[i] ? '(' + vs.map(v => (env[v] ? '' : '¬') + v).join(' ∧ ') + ')' : null).filter(Boolean);
    $('#dd', el).innerHTML = terms.length ? `<b>α ≡</b> <span class="m">${terms.join(' ∨ ')}</span><br><span style="color:var(--mute);font-size:15px">Each true row contributes the conjunction that is true in that row only.</span>` : 'α is never true, so it is the contradiction <span class="m">p ∧ ¬p</span>.';
  };
  on(el, 'click', '[data-r]', c => { out[+c.dataset.r] ^= 1; draw(); });
  on(el, 'keydown', '[data-r]', (c, e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); out[+c.dataset.r] ^= 1; draw(); } });
  $('#dr', el).onclick = () => { out = [1, 0, 0, 1, 0, 1, 1, 0]; draw(); };
  $('#dx', el).onclick = () => { out = out.map(() => Math.random() < .5 ? 1 : 0); draw(); };
  draw();
})
],
quiz: [
{ q: 'Which is a tautology?', o: ['p → ¬p', '(p ∧ q) → p', 'p ∧ ¬p', 'p ↔ ¬p'], a: 1, w: 'If p ∧ q is true then p is true, so (p ∧ q) → p is never false. (This is the Simplification rule you meet in 2.1.)' },
{ q: 'By De Morgan, <span class="m">¬(p ∧ q)</span> is equivalent to', o: ['¬p ∧ ¬q', '¬p ∨ ¬q', 'p ∨ q', '¬p → q'], a: 1, w: 'The negation of a conjunction is the disjunction of the negations.' },
{ q: 'To show <span class="m">α ≢ β</span> it is enough to', o: ['find one row where they differ', 'show both are contingencies', 'show both have the same variables', 'check every row agrees'], a: 0, w: 'Equivalence must hold in every row, so a single row where the values differ is a counterexample.' },
{ q: '<span class="m">p → q</span> is equivalent to', o: ['q → p', '¬p → ¬q', '¬p ∨ q', 'p ∧ ¬q'], a: 2, w: 'α → β ≡ ¬α ∨ β. The options q → p and ¬p → ¬q are the converse and the inverse; p ∧ ¬q is the negation.' },
{ q: 'A DNF for the proposition true only in the row p = T, q = F is', o: ['p ∨ ¬q', 'p ∧ ¬q', '¬p ∧ q', 'p → q'], a: 1, w: 'The conjunction p ∧ ¬q is true exactly in that row.' }
]});

/* ---------------- 1.4 ---------------- */
const preds = [
  ['x is even', x => x % 2 === 0], ['x is prime', x => D.isPrime(x)], ['x > 5', x => x > 5], ['x² < 30', x => x * x < 30], ['x ≥ 1', x => x >= 1], ['x is a perfect square', x => Number.isInteger(Math.sqrt(x))], ['x + 3 < 2x', x => x + 3 < 2 * x]
];
sec({ id: '1-4', title: 'Predicate Logic',
lead: 'Propositional logic cannot say "every" or "some". Predicates and quantifiers can.',
body: [
def('Definition 1.4.1 (Predicate)', '<p>A <b>predicate</b> is a descriptive statement involving variables which becomes a proposition once values are assigned to the variables. Values come from a fixed set called the <b>domain</b> (universe of discourse). We write <span class="m">P(x<sub>1</sub>, …, x<sub>n</sub>)</span>.</p><p>Example: P(x) = "x > 3" is neither true nor false, but P(5) is true and P(2) is false.</p>'),
def('Definition 1.4.2 (Universal and Existential Quantification)', '<ul><li><span class="m">∀x P(x)</span>: "for all x in the domain, P(x) is true". It is false as soon as one <b>counterexample</b> exists.</li><li><span class="m">∃x P(x)</span>: "there exists x in the domain with P(x) true". One <b>witness</b> is enough to make it true.</li></ul><p>Over a finite domain <span class="m">{a<sub>1</sub>,…,a<sub>n</sub>}</span>: ∀x P(x) ≡ P(a<sub>1</sub>) ∧ … ∧ P(a<sub>n</sub>) and ∃x P(x) ≡ P(a<sub>1</sub>) ∨ … ∨ P(a<sub>n</sub>).</p>'),
W('Quantifier playground', 'choose a domain and a predicate', el => {
  el.innerHTML = `<div class="row"><label>Domain from <input class="t" type="number" id="qa" value="1" style="width:5em"></label><label>to <input class="t" type="number" id="qb" value="12" style="width:5em"></label><select class="t" id="qp">${preds.map((p, i) => `<option value="${i}">P(x): ${p[0]}</option>`).join('')}</select></div><div class="chips" id="qc" style="margin:10px 0"></div><div class="cols" id="qo"></div>`;
  const go = () => {
    let a = Math.max(-30, Math.min(60, +$('#qa', el).value || 0)), b = Math.max(a, Math.min(a + 60, +$('#qb', el).value || 0));
    const [nm, f] = preds[+$('#qp', el).value], D2 = []; for (let x = a; x <= b; x++) D2.push(x);
    const T = D2.filter(f), Fx = D2.filter(x => !f(x));
    $('#qc', el).innerHTML = D2.map(x => `<span class="chip ${f(x) ? 'y' : 'n'}">${x}</span>`).join('');
    $('#qo', el).innerHTML = `<div class="out"><b class="m">∀x P(x)</b> is <span class="tag ${Fx.length ? 'n' : 'y'}">${TF(!Fx.length)}</span><br>${Fx.length ? `Counterexample: x = ${Fx[0]}, since "${nm}" fails there.` : `Every element satisfies "${nm}".`}</div><div class="out"><b class="m">∃x P(x)</b> is <span class="tag ${T.length ? 'y' : 'n'}">${TF(!!T.length)}</span><br>${T.length ? `Witness: x = ${T[0]}.` : 'No element works.'}</div><div class="out"><b class="m">¬∀x P(x) ≡ ∃x ¬P(x)</b><br>is ${TF(!!Fx.length)} both ways: ${Fx.length ? Fx.length + ' element(s) fail P' : 'nothing fails P'}.</div>`;
  };
  el.addEventListener('input', go); el.addEventListener('change', go); go();
}),
def('Definition 1.4.3 (First-Order Formula)', '<p>(i) Any predicate is a formula. (ii) If φ and ψ are formulas, so are <span class="m">¬φ, (φ ∧ ψ), (φ ∨ ψ), (φ → ψ), (φ ↔ ψ), ∀x φ, ∃x φ</span>.</p>'),
def('Definition 1.4.4 (Logical Equivalence)', '<p>Statements φ and ψ of predicate logic are equivalent, <span class="m">φ ≡ ψ</span>, if they have the same truth value in every domain. Truth tables no longer suffice: we argue about an arbitrary domain.</p>'),
thm('De Morgan\'s Laws for Predicate Logic', '<p class="disp">¬∀x P(x) ≡ ∃x ¬P(x) &nbsp;&nbsp;&nbsp; ¬∃x P(x) ≡ ∀x ¬P(x)</p><p>Also: ∀x(P(x) ∧ Q(x)) ≡ ∀xP(x) ∧ ∀xQ(x), and ∃x(P(x) ∨ Q(x)) ≡ ∃xP(x) ∨ ∃xQ(x).</p>'),
ex('Example 1.42', '<p>Domain: all mammals. H(x): "x is a human", T(x): "x can teach".</p><ul><li>"All humans can teach": <span class="m">∀x(H(x) → T(x))</span>. Note the <b>→</b> with ∀.</li><li>"Some humans can teach": <span class="m">∃x(H(x) ∧ T(x))</span>. Note the <b>∧</b> with ∃.</li></ul>', '<p>Negation of the first: <span class="m">¬∀x(H(x) → T(x)) ≡ ∃x¬(¬H(x) ∨ T(x)) ≡ ∃x(H(x) ∧ ¬T(x))</span>, "there is a human who cannot teach".</p><p>Negation of the second: <span class="m">¬∃x(H(x) ∧ T(x)) ≡ ∀x(¬H(x) ∨ ¬T(x)) ≡ ∀x(H(x) → ¬T(x))</span>, "every human cannot teach".</p>'),
W('Why ∀ pairs with → and ∃ pairs with ∧', 'a domain of animals', el => {
  const A = [['Laila', 1, 1], ['Omar', 1, 0], ['cat', 0, 0], ['dolphin', 0, 0], ['Nour', 1, 1]];
  el.innerHTML = `<div class="row"><button class="btn sm" id="tg">Let Omar learn to teach</button></div><div id="hm"></div>`;
  const go = () => {
    const r = (f) => A.map(([n, h, t]) => `<span class="chip ${f(h, t) ? 'y' : 'n'}">${n}</span>`).join(' ');
    const all = A.every(([, h, t]) => !h || t), allAnd = A.every(([, h, t]) => h && t), some = A.some(([, h, t]) => h && t), someImp = A.some(([, h, t]) => !h || t);
    $('#hm', el).innerHTML = `<div class="scroll"><table class="tt" style="font-family:inherit"><tr><th>formula</th><th>per element</th><th>value</th></tr>
<tr><td class="m">∀x(H(x) → T(x))</td><td>${r((h, t) => !h || t)}</td><td class="${TF(all)}">${TF(all)}</td></tr>
<tr><td class="m">∀x(H(x) ∧ T(x))</td><td>${r((h, t) => h && t)}</td><td class="${TF(allAnd)}">${TF(allAnd)}</td></tr>
<tr><td class="m">∃x(H(x) ∧ T(x))</td><td>${r((h, t) => h && t)}</td><td class="${TF(some)}">${TF(some)}</td></tr>
<tr><td class="m">∃x(H(x) → T(x))</td><td>${r((h, t) => !h || t)}</td><td class="${TF(someImp)}">${TF(someImp)}</td></tr></table></div>
<p>Humans: Laila, Omar, Nour. ∀x(H ∧ T) wrongly demands that the cat is a human who teaches. ∃x(H → T) is made true by the cat alone, because a non-human makes the implication vacuously true.</p>`;
  };
  $('#tg', el).onclick = e => { A[1][2] ^= 1; e.target.textContent = A[1][2] ? 'Make Omar unable to teach' : 'Let Omar learn to teach'; go(); };
  go();
})
],
quiz: [
{ q: 'The negation of <span class="m">∀x (x² > x)</span> over ℝ is', o: ['∀x (x² ≤ x)', '∃x (x² ≤ x)', '∃x (x² > x)', '¬∃x (x² > x)'], a: 1, w: '¬∀x P(x) ≡ ∃x ¬P(x), and ¬(x² > x) is x² ≤ x (Example 1.40).' },
{ q: 'Over the domain {1, 2, 3, 4}, is <span class="m">∀x (x is prime)</span> true?', o: ['Yes', 'No, 1 and 4 are counterexamples', 'No, there is no witness', 'It is not a proposition'], a: 1, w: 'A universal statement fails when a single counterexample exists; 1 and 4 are not prime.' },
{ q: '"Some students passed" with S(x) = "x is a student", P(x) = "x passed" is', o: ['∃x(S(x) → P(x))', '∃x(S(x) ∧ P(x))', '∀x(S(x) ∧ P(x))', '∀x(S(x) → P(x))'], a: 1, w: 'Existential statements use ∧: there is something that is a student and passed.' },
{ q: '<span class="m">¬∃x P(x)</span> is equivalent to', o: ['∃x ¬P(x)', '∀x ¬P(x)', '¬∀x P(x)', '∀x P(x)'], a: 1, w: 'De Morgan for quantifiers: "nothing has P" means "everything lacks P".' }
]});

/* ---------------- 1.5 ---------------- */
const rels = [
  ['x < y', (x, y) => x < y], ['x ≤ y', (x, y) => x <= y], ['x + y = 6', (x, y) => x + y === 6], ['x divides y', (x, y) => y % x === 0], ['x = y', (x, y) => x === y], ['x · y is even', (x, y) => (x * y) % 2 === 0], ['y = x + 1', (x, y) => y === x + 1]
];
sec({ id: '1-5', title: 'Nested Quantifiers',
lead: 'When one quantifier sits inside another, the order matters. Think of them as nested loops.',
body: [
P('<p>In <span class="m">∀x ∃y P(x, y)</span> the scope of ∀x is <span class="m">∃y P(x, y)</span>. Read left to right: "for every x there is some y (which may depend on x) with P(x, y)". A variable inside the scope of a quantifier for it is <b>bound</b>; otherwise it is <b>free</b>.</p>'),
ex('Example 1.43', '<p>Domain: positive integers.</p><ul><li><span class="m">∀x ∃y (x < y)</span>: every positive integer is less than some integer. True.</li><li><span class="m">∃x ∀y (y ≤ x)</span>: there is a maximum positive integer. False.</li><li><span class="m">∀x ∃y (P(y) ∧ x < y)</span>, P(y) = "y is prime": any positive integer is less than some prime. True (Theorem 5.3.7).</li></ul>'),
W('Nested quantifiers as loops', 'domain {1,…,n}; green cells are where P(x, y) is true', el => {
  el.innerHTML = `<div class="row"><select class="t" id="np">${rels.map((r, i) => `<option value="${i}">P(x, y): ${r[0]}</option>`).join('')}</select><label>n = <input type="range" id="nn" min="2" max="8" value="5"></label></div>
<div class="cols" style="align-items:start"><div id="ng" class="scroll"></div><div id="nq"></div></div><div class="out" id="nx">Click a statement to see the loop that decides it.</div>`;
  let pick = 1;
  const Q = [['∀x ∀y', 'every cell is green'], ['∀x ∃y', 'every row has a green cell'], ['∃x ∀y', 'some row is entirely green'], ['∃y ∀x', 'some column is entirely green'], ['∃x ∃y', 'at least one cell is green'], ['∀y ∃x', 'every column has a green cell']];
  const go = () => {
    const n = +$('#nn', el).value, [nm, f] = rels[+$('#np', el).value], X = [...Array(n)].map((_, i) => i + 1);
    const M = X.map(x => X.map(y => f(x, y)));
    const val = [M.every(r => r.every(Boolean)), M.every(r => r.some(Boolean)), M.some(r => r.every(Boolean)), X.some((_, j) => M.every(r => r[j])), M.some(r => r.some(Boolean)), X.every((_, j) => M.some(r => r[j]))];
    // highlight
    let hr = new Set(), hc = new Set(), bad = new Set(), why = '';
    if (pick === 0) { const i = M.findIndex(r => r.some(v => !v)); why = val[0] ? 'Both loops ran to the end without meeting a red cell.' : `Stopped at x=${i + 1}, y=${M[i].findIndex(v => !v) + 1}: a red cell.`; if (!val[0]) bad.add(i); }
    if (pick === 1) { X.forEach((_, i) => M[i].some(Boolean) ? hr.add(i) : bad.add(i)); why = val[1] ? 'For each x (row) the inner loop found some y.' : `Row x=${[...bad][0] + 1} has no green cell, so the inner ∃y fails there.`; }
    if (pick === 2) { const i = M.findIndex(r => r.every(Boolean)); if (i >= 0) hr.add(i); why = val[2] ? `x=${i + 1} works for every y. One x beats all y.` : 'No single row is green all the way across.'; }
    if (pick === 3) { const j = X.findIndex((_, j) => M.every(r => r[j])); if (j >= 0) hc.add(j); why = val[3] ? `y=${j + 1} works for every x.` : 'No column is green all the way down.'; }
    if (pick === 4) { const i = M.findIndex(r => r.some(Boolean)); if (i >= 0) { hr.add(i); } why = val[4] ? `Found x=${i + 1}, y=${M[i].findIndex(Boolean) + 1}.` : 'The grid has no green cell.'; }
    if (pick === 5) { X.forEach((_, j) => M.some(r => r[j]) ? hc.add(j) : 0); why = val[5] ? 'Every column contains a green cell.' : 'Some column has no green cell.'; }
    $('#ng', el).innerHTML = `<table class="tt"><tr><th>x \\ y</th>${X.map(y => `<th>${y}</th>`).join('')}</tr>${M.map((r, i) => `<tr><th>${i + 1}</th>${r.map((v, j) => `<td style="background:${v ? 'var(--good-soft)' : 'var(--bad-soft)'};${hr.has(i) || hc.has(j) ? 'outline:3px solid var(--blue);outline-offset:-3px' : ''}${bad.has(i) && pick !== 5 ? ';outline:3px solid var(--bad);outline-offset:-3px' : ''}">${v ? 'T' : 'F'}</td>`).join('')}</tr>`).join('')}</table>`;
    $('#nq', el).innerHTML = Q.map(([q, d], i) => `<button class="btn ${i === pick ? 'on' : ''}" data-q="${i}" style="display:flex;width:100%;justify-content:space-between;margin:4px 0;text-align:left"><span class="m">${q} P(x,y)</span><span class="tag ${val[i] ? 'y' : 'n'}">${TF(val[i])}</span></button>`).join('');
    const loop = { 0: 'for x: for y: if not P → return F; return T', 1: 'for x: { found = F; for y: if P → found = T; if not found → return F }; return T', 2: 'for x: { if (for all y: P) → return T }; return F', 3: 'for y: { if (for all x: P) → return T }; return F', 4: 'for x: for y: if P → return T; return F', 5: 'for y: { if no x has P → return F }; return T' }[pick];
    $('#nx', el).innerHTML = `<b class="m">${Q[pick][0]} P(x, y)</b> means ${Q[pick][1]}.<br><code>${loop}</code><br>${why}`;
  };
  on(el, 'click', '[data-q]', b => { pick = +b.dataset.q; go(); });
  el.addEventListener('input', go); el.addEventListener('change', go); go();
}),
note('<span class="lab">Order matters</span><p><span class="m">∀x ∃y P(x,y)</span> and <span class="m">∃y ∀x P(x,y)</span> are different. Try P = "x ≤ y": every x has some y ≥ x (take y = n), and here even ∃y∀x holds because y = n is a column of T. With "y = x + 1", ∀x∃y fails at x = n in a finite domain, but over all positive integers it is true while ∃y∀x is false.</p><p>Negating: push ¬ through and flip each quantifier: <span class="m">¬∀x∃y P(x,y) ≡ ∃x∀y ¬P(x,y)</span>.</p>'),
ex('Example 1.44', '<p>Domain ℝ. Translate <span class="m">∀x(x ≠ 0 → ∃y(xy = 1))</span>.</p>', '<p>"Every nonzero real number has a multiplicative inverse."</p>')
],
quiz: [
{ q: 'Over the positive integers, <span class="m">∃x ∀y (y ≤ x)</span> says', o: ['every integer has a larger one', 'there is a largest positive integer', 'there is a smallest positive integer', 'all integers are equal'], a: 1, w: 'One x is at least every y, i.e. a maximum. It is false.' },
{ q: 'The negation of <span class="m">∀x ∃y P(x, y)</span> is', o: ['∃x ∀y ¬P(x, y)', '∀x ∃y ¬P(x, y)', '∃x ∃y ¬P(x, y)', '∀y ∃x ¬P(x, y)'], a: 0, w: 'Push the negation inward, flipping each quantifier: ¬∀x∃y P ≡ ∃x¬∃y P ≡ ∃x∀y ¬P.' },
{ q: 'In a grid of P(x,y) values (rows x, columns y), <span class="m">∀x ∃y P(x, y)</span> is true when', o: ['some row is all T', 'every row contains a T', 'every column contains a T', 'every cell is T'], a: 1, w: 'For each row x, the inner ∃y needs at least one T in that row.' },
{ q: 'Which is true over ℝ?', o: ['∃y ∀x (x + y = 0)', '∀x ∃y (x + y = 0)', '∀x ∀y (x + y = 0)', '∃x ∀y (xy = 1)'], a: 1, w: 'For each x take y = −x. No single y works for every x.' }
]});
}
