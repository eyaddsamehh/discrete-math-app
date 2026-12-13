{
const { sec, def, thm, ex, note, H, P, W, $, $$, esc, on, TF } = D;

// ---- roster parsing for small sets ----
const roster = s => { const t = s.replace(/[{}\s]/g, ''); return t ? [...new Set(t.split(',').filter(Boolean))] : []; };
const showSet = a => a.length ? `{${a.join(', ')}}` : '∅';

/* ---------------- 4.1 ---------------- */
sec({ id: '4-1', title: 'Sets and Subsets',
lead: 'A set is the simplest container in mathematics: all that matters is what is inside.',
body: [
def('Definition 4.1.1', '<p>A <b>set</b> is a collection of objects, called its <b>elements</b> or <b>members</b>. We write <span class="m">a ∈ A</span> when a is an element of A and <span class="m">a ∉ A</span> otherwise.</p><p>Roster form lists elements: <span class="m">{1, 2, 3}</span>. Set-builder form describes them: <span class="m">{x ∈ ℤ⁺ | x < 4}</span>. Standard sets: ℕ = {0, 1, 2, …}, ℤ, ℤ⁺, ℚ, ℝ.</p>'),
def('Definition 4.1.2 (Equality of Sets)', '<p>Two sets are equal iff they contain the same elements: <span class="m">A = B ⟷ ∀x (x ∈ A ↔ x ∈ B)</span>. Order and repetition do not matter: {1, 2, 2, 3} = {3, 1, 2}.</p>'),
def('Definition 4.1.3 (Empty Set and Singletons)', '<p>The <b>empty set</b> ∅ = {} has no elements. A set with exactly one element is a <b>singleton</b>. Note <span class="m">∅ ≠ {∅}</span>: the first is an empty box, the second is a box containing an empty box.</p>'),
W('Boxes inside boxes', 'click a set to see its elements and size', el => {
  const S = [['∅', [], 0], ['{∅}', [['∅']], 1], ['{∅, {∅}}', [['∅'], ['{∅}']], 2], ['{{1, 2}, 3}', [['{1, 2}'], ['3']], 2], ['{1, 2, 3}', [['1'], ['2'], ['3']], 3]];
  el.innerHTML = `<div class="row">${S.map((s, i) => `<button class="btn sym" data-i="${i}">${s[0]}</button>`).join('')}</div><div id="bx"></div>`;
  const box = (label, kids) => `<div style="display:inline-flex;gap:8px;align-items:center;border:2.5px solid var(--blue);border-radius:12px;padding:10px 12px;margin:4px;min-width:44px;min-height:44px;background:var(--blue-soft)">${kids.length ? kids.map(k => k[0] === '∅' ? box('∅', []) : k[0] === '{∅}' ? box('{∅}', [['∅']]) : k[0] === '{1, 2}' ? box('{1,2}', [['1'], ['2']]) : `<span class="m" style="font-size:20px">${k[0]}</span>`).join('') : ''}</div>`;
  const go = i => { $$('[data-i]', el).forEach(b => b.classList.toggle('on', +b.dataset.i === i)); const [n, k, c] = S[i]; $('#bx', el).innerHTML = `<div style="margin:10px 0">${box(n, k)}</div><p><span class="m">${n}</span> has <b>${c}</b> element${c === 1 ? '' : 's'}${c ? ': ' + k.map(x => `<span class="m">${x[0]}</span>`).join(', ') : ''}. Its cardinality is ${c}.</p>`; };
  on(el, 'click', '[data-i]', b => go(+b.dataset.i)); go(1);
}),
def('Definition 4.1.4 (Subset)', '<p>A is a <b>subset</b> of B, <span class="m">A ⊆ B</span>, iff every element of A is an element of B: <span class="m">∀x (x ∈ A → x ∈ B)</span>.</p>'),
thm('Lemma 4.1.5', '<p><span class="m">A = B</span> if and only if <span class="m">A ⊆ B</span> and <span class="m">B ⊆ A</span>. (This is how set equalities are proved: two inclusions.)</p>'),
thm('Lemma 4.1.6', '<p>For any set S: (i) <span class="m">∅ ⊆ S</span>; (ii) <span class="m">S ⊆ S</span>.</p>', '<p>(i) We need ∀x (x ∈ ∅ → x ∈ S). The hypothesis x ∈ ∅ is always false, so the implication is vacuously true. (ii) x ∈ S → x ∈ S is a tautology. ∎</p>'),
def('Definition 4.1.7 (Proper Subset)', '<p>A is a <b>proper subset</b> of B, <span class="m">A ⊊ B</span>, iff A ⊆ B and A ≠ B, i.e. <span class="m">∀x(x ∈ A → x ∈ B) ∧ ∃z(z ∈ B ∧ z ∉ A)</span>.</p>'),
def('Definition 4.1.8', '<p>If A has exactly n distinct elements (n ∈ ℕ), its <b>cardinality</b> is n, written <span class="m">|A| = n</span>, and A is <b>finite</b>.</p>'),
W('Subset checker', 'type two sets in roster form', el => {
  el.innerHTML = `<div class="row"><label>A = <input class="t mono" id="sa" value="{1, 2, 3}" style="width:11em"></label><label>B = <input class="t mono" id="sb" value="{1, 2, 3, 4, 5}" style="width:11em"></label></div><div class="row"><button class="btn sm" data-p="{1,2,3}|{1,2,3,4,5}">proper subset</button><button class="btn sm" data-p="{3,1,2,2}|{1,2,3}">equal</button><button class="btn sm" data-p="{1,6}|{1,2,3}">not a subset</button><button class="btn sm" data-p="{}|{a,b}">empty set</button></div><div id="so"></div>`;
  on(el, 'click', '[data-p]', b => { const [x, y] = b.dataset.p.split('|'); $('#sa', el).value = x; $('#sb', el).value = y; go(); });
  const go = () => {
    const A = roster($('#sa', el).value), B = roster($('#sb', el).value);
    const out = A.filter(x => !B.includes(x)), extra = B.filter(x => !A.includes(x));
    const sub = !out.length, eq = sub && !extra.length;
    $('#so', el).innerHTML = `<div class="chips" style="margin:8px 0">${[...new Set([...A, ...B])].map(x => `<span class="chip ${A.includes(x) && B.includes(x) ? 'y' : A.includes(x) ? 'n' : ''}">${esc(x)}</span>`).join('')}</div>
<div class="cols"><div class="out">|A| = ${A.length}, |B| = ${B.length}</div><div class="out">A ⊆ B: <span class="tag ${sub ? 'y' : 'n'}">${TF(sub)}</span>${sub ? '' : ` because ${out.map(esc).join(', ')} ∈ A but ∉ B`}</div><div class="out">A = B: <span class="tag ${eq ? 'y' : 'n'}">${TF(eq)}</span></div><div class="out">A ⊊ B: <span class="tag ${sub && !eq ? 'y' : 'n'}">${TF(sub && !eq)}</span>${sub && !eq ? ` (witness ${esc(extra[0])})` : ''}</div></div><p style="font-size:14px;color:var(--mute)">Green: in both. Red: in A only (these break A ⊆ B). Plain: in B only.</p>`;
  };
  el.addEventListener('input', go); go();
})
],
quiz: [
{ q: 'How many elements does <span class="m">{∅, {∅}, {1, 2}}</span> have?', o: ['2', '3', '4', '5'], a: 1, w: 'Its elements are ∅, {∅} and {1, 2}. What is inside them does not count.' },
{ q: 'Which is true for every set S?', o: ['∅ ∈ S', '∅ ⊆ S', '{∅} ⊆ S', 'S ⊊ S'], a: 1, w: 'Lemma 4.1.6: the empty set is a subset of every set (vacuously). It need not be an element.' },
{ q: '{1, 2, 2, 3} and {3, 2, 1} are', o: ['equal', 'different since sizes differ', 'different since the order differs', 'not sets'], a: 0, w: 'Sets are determined by their elements; repeats and order do not matter.' },
{ q: 'To prove A = B for sets, the standard method is to prove', o: ['|A| = |B|', 'A ⊆ B and B ⊆ A', 'A ∩ B ≠ ∅', 'A ∈ B'], a: 1, w: 'Lemma 4.1.5.' }
]});

/* ---------------- 4.2 ---------------- */
// set expression parser: expr := term ((∪|−) term)* ; term := fac (∩ fac)* ; fac := ¬fac | fac' | (expr) | A|B|C|U|∅
function setParse(src) {
  const t = src.replace(/\s+/g, '').replace(/\bU\b/g, 'U').replace(/u/g, '∪').replace(/n/g, '∩').replace(/[\\-]/g, '−').replace(/[~!]/g, '¬').replace(/[+|]/g, '∪').replace(/[&*^]/g, '∩');
  let p = 0;
  const expr = () => { let a = term(); while (t[p] === '∪' || t[p] === '−') { const o = t[p++]; const b = term(); a = { o, a, b }; } return a; };
  const term = () => { let a = fac(); while (t[p] === '∩') { p++; a = { o: '∩', a, b: fac() }; } return a; };
  const fac = () => {
    let a;
    if (t[p] === '¬') { p++; a = { o: 'c', a: fac() }; }
    else if (t[p] === '(') { p++; a = expr(); if (t[p++] !== ')') throw new Error('Missing )'); }
    else if ('ABCU∅'.includes(t[p]) && t[p]) a = { v: t[p++] };
    else throw new Error(t[p] ? `Unexpected ${t[p]}` : 'Expression ended early');
    while (t[p] === "'" || t[p] === '′' || t[p] === 'ᶜ') { p++; a = { o: 'c', a }; }
    return a;
  };
  const e = expr(); if (p < t.length) throw new Error(`Unexpected ${t[p]}`); return e;
}
const setEval = (e, r) => e.v ? (e.v === 'U' ? true : e.v === '∅' ? false : r[e.v]) : e.o === 'c' ? !setEval(e.a, r) : e.o === '∪' ? setEval(e.a, r) || setEval(e.b, r) : e.o === '∩' ? setEval(e.a, r) && setEval(e.b, r) : setEval(e.a, r) && !setEval(e.b, r);
const REG = []; for (const A of [1, 0]) for (const B of [1, 0]) for (const C of [1, 0]) REG.push({ A: !!A, B: !!B, C: !!C });
let vennN = 0;
function venn(e, w = 300) {
  const id = 'v' + (vennN++), c = { A: [110, 110], B: [190, 110], C: [150, 180] }, r = 70;
  let defs = Object.entries(c).map(([k, [x, y]]) => `<clipPath id="${id}c${k}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><mask id="${id}m${k}"><rect width="300" height="270" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="#000"/></mask>`).join('');
  let g = '';
  REG.forEach(R => {
    if (!setEval(e, R)) return;
    let s = `<rect x="2" y="2" width="296" height="266" fill="var(--acc)" opacity=".75"/>`;
    ['A', 'B', 'C'].forEach(k => { s = R[k] ? `<g clip-path="url(#${id}c${k})">${s}</g>` : `<g mask="url(#${id}m${k})">${s}</g>`; });
    g += s;
  });
  const outl = Object.entries(c).map(([k, [x, y]]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="2"/><text x="${x + (k === 'A' ? -48 : k === 'B' ? 48 : 0)}" y="${y + (k === 'C' ? 58 : -40)}" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor">${k}</text>`).join('');
  return `<svg viewBox="0 0 300 270" style="width:100%;max-width:${w}px;display:block"><defs>${defs}</defs><rect x="2" y="2" width="296" height="266" rx="10" fill="none" stroke="var(--mute)" stroke-width="1.5"/>${g}${outl}<text x="14" y="26" font-size="16" fill="var(--mute)">U</text></svg>`;
}
const showSetE = (e, top = 1) => e.v ? e.v : e.o === 'c' ? (e.a.v ? e.a.v + '′' : `(${showSetE(e.a, 0)})′`) : (s => top ? s : `(${s})`)(`${showSetE(e.a, 0)} ${e.o} ${showSetE(e.b, 0)}`);

sec({ id: '4-2', title: 'Set Operations',
lead: 'Union, intersection, difference and complement are ∨, ∧, "and not" and ¬ wearing set clothes.',
body: [
def('Definition 4.2.1 (Power Set)', '<p>The <b>power set</b> of S is the set of all subsets of S: <span class="m">𝒫(S) = {x | x ⊆ S}</span>. Example: 𝒫({a, b}) = {∅, {a}, {b}, {a, b}}.</p>'),
thm('Theorem 4.2.2', '<p>If S is finite then <span class="m">|𝒫(S)| = 2<sup>|S|</sup></span>.</p>', '<p>Let S = {s<sub>1</sub>, …, s<sub>n</sub>}. Match each subset A ⊆ S with the binary string x<sub>1</sub>…x<sub>n</sub> where x<sub>i</sub> = 1 iff s<sub>i</sub> ∈ A. This is a one-to-one correspondence between subsets and binary strings of length n, and there are 2<sup>n</sup> such strings. ∎</p>'),
W('Power set via binary strings', 'each subset is a choice of in (1) or out (0) for every element', el => {
  el.innerHTML = `<div class="row"><label>S = <input class="t mono" id="ps" value="{a, b, c}" style="width:12em"></label></div><div id="po"></div>`;
  const go = () => {
    const S = roster($('#ps', el).value).slice(0, 5), n = S.length, L = [];
    for (let i = 0; i < 2 ** n; i++) { const bits = i.toString(2).padStart(n, '0'); L.push([bits, S.filter((_, j) => bits[j] === '1')]); }
    const by = {}; L.forEach(x => (by[x[1].length] = by[x[1].length] || []).push(x));
    $('#po', el).innerHTML = `<p>|S| = ${n}, so |𝒫(S)| = 2<sup>${n}</sup> = <b>${2 ** n}</b>${roster($('#ps', el).value).length > 5 ? ' (showing the first 5 elements only)' : ''}.</p>` + Object.keys(by).map(k => `<div class="row" style="justify-content:center">${by[k].map(([b, s]) => `<span class="chip" title="${b}" style="text-align:center"><small style="color:var(--mute);display:block;font-family:Instrument Sans,sans-serif">${b || '—'}</small>${esc(showSet(s))}</span>`).join('')}</div>`).join('') + `<p style="color:var(--mute);font-size:15px">Rows group subsets by size: ${Object.keys(by).map(k => by[k].length).join(', ')}. These are the binomial coefficients of Section 6.2.</p>`;
  };
  el.addEventListener('input', go); go();
}),
def('Definition 4.2.3 (Cartesian Product)', '<p><span class="m">A × B = {(a, b) | a ∈ A and b ∈ B}</span>, the set of ordered pairs. In general A × B ≠ B × A, and |A × B| = |A|·|B|.</p>'),
W('Cartesian product grid', '', el => {
  el.innerHTML = `<div class="row"><label>A = <input class="t mono" id="ca" value="{1, 2, 3}" style="width:9em"></label><label>B = <input class="t mono" id="cb" value="{x, y}" style="width:9em"></label></div><div id="co" class="scroll"></div>`;
  const go = () => { const A = roster($('#ca', el).value), B = roster($('#cb', el).value); $('#co', el).innerHTML = `<table class="tt"><tr><th>A × B</th>${B.map(b => `<th>${esc(b)}</th>`).join('')}</tr>${A.map(a => `<tr><th>${esc(a)}</th>${B.map(b => `<td>(${esc(a)}, ${esc(b)})</td>`).join('')}</tr>`).join('')}</table><p>|A × B| = ${A.length} · ${B.length} = <b>${A.length * B.length}</b></p>`; };
  el.addEventListener('input', go); go();
}),
def('Definitions 4.2.4 – 4.2.9', '<ul><li><b>Union</b> <span class="m">A ∪ B = {x | x ∈ A ∨ x ∈ B}</span></li><li><b>Intersection</b> <span class="m">A ∩ B = {x | x ∈ A ∧ x ∈ B}</span>; A and B are <b>disjoint</b> iff A ∩ B = ∅</li><li><b>Difference</b> <span class="m">A − B = {x | x ∈ A ∧ x ∉ B}</span></li><li><b>Complement</b> <span class="m">A′ = U − A = {x ∈ U | x ∉ A}</span>, relative to a universal set U (the notes write it with a bar)</li></ul>'),
W('Venn diagram painter', 'type an expression in A, B, C, U, ∅ with ∪ ∩ − and ′ for complement', el => {
  const pre = ['A ∪ B', 'A ∩ B', 'A − B', "A'", 'A ∩ (B ∪ C)', "(A ∩ B)'", 'A − (B ∩ C)', "A' ∩ B' ∩ C'"];
  el.innerHTML = `<div class="row"><input class="t mono" id="vx" value="A ∩ (B ∪ C)" style="flex:1 1 240px" aria-label="Set expression"></div><div class="row">${['∪', '∩', '−', "'", '(', ')', 'A', 'B', 'C'].map(c => `<button class="btn sym sm" data-ins="${c}">${c === "'" ? '′' : c}</button>`).join('')}</div><div class="row">${pre.map(p => `<button class="btn sm" data-p="${p}"><span class="m">${p.replace(/'/g, '′')}</span></button>`).join('')}</div><div id="vo" style="display:flex;gap:18px;flex-wrap:wrap;align-items:center"></div>`;
  const inp = $('#vx', el);
  on(el, 'click', '[data-ins]', b => { const s = inp.selectionStart ?? inp.value.length; inp.value = inp.value.slice(0, s) + b.dataset.ins + inp.value.slice(inp.selectionEnd ?? s); inp.focus(); inp.setSelectionRange(s + 1, s + 1); go(); });
  on(el, 'click', '[data-p]', b => { inp.value = b.dataset.p; go(); });
  const go = () => { try { const e = setParse(inp.value); const lab = r => (r.A ? 'A' : '') + (r.B ? 'B' : '') + (r.C ? 'C' : '') || 'outside all'; const R = REG.filter(r => setEval(e, r)); $('#vo', el).innerHTML = `<div style="flex:1 1 260px;max-width:340px">${venn(e, 340)}</div><div style="flex:1 1 200px"><b class="m" style="font-size:20px">${showSetE(e)}</b><p>Shaded regions: ${R.length ? R.map(r => `<span class="chip">${lab(r)}</span>`).join(' ') : 'none, it is ∅'}</p><p style="color:var(--mute);font-size:15px">A region is named by the sets it lies inside. "AB" means inside A and B but outside C.</p></div>`; } catch (er) { $('#vo', el).innerHTML = `<p class="err">${esc(er.message)}</p>`; } };
  inp.addEventListener('input', go); go();
}),
thm('Lemma 4.2.7', '<p>For finite sets: <span class="m">|A ∪ B| = |A| + |B| − |A ∩ B|</span> (elements in both are counted twice by |A| + |B|).</p>'),
thm('Lemma 4.2.10 (De Morgan Laws for Sets)', '<p class="disp">(A ∩ B)′ = A′ ∪ B′ &nbsp;&nbsp;&nbsp; (A ∪ B)′ = A′ ∩ B′</p>', '<p>(A ∩ B)′ = {x | ¬(x ∈ A ∧ x ∈ B)} = {x | x ∉ A ∨ x ∉ B} = A′ ∪ B′, using De Morgan\'s law of logic. ∎</p>'),
thm('Lemma 4.2.11 (Distributive Law for Sets)', '<p class="disp">A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)</p>'),
W('Set identity checker', 'two sets are equal when the same regions are shaded', el => {
  const pre = [["(A ∩ B)'", "A' ∪ B'", 'De Morgan'], ['A ∩ (B ∪ C)', '(A ∩ B) ∪ (A ∩ C)', 'distributive'], ['A − B', "A ∩ B'", 'difference'], ['A ∪ (B ∩ C)', '(A ∪ B) ∩ C', 'not an identity'], ["(A ∪ B)'", "A' ∪ B'", 'common mistake']];
  el.innerHTML = `<div class="row"><input class="t mono" id="i1" style="flex:1 1 180px" aria-label="Left side"><b>=</b><input class="t mono" id="i2" style="flex:1 1 180px" aria-label="Right side"></div><div class="row">${pre.map((p, i) => `<button class="btn sm" data-i="${i}">${p[2]}</button>`).join('')}</div><div id="io"></div>`;
  on(el, 'click', '[data-i]', b => { const p = pre[+b.dataset.i]; $('#i1', el).value = p[0]; $('#i2', el).value = p[1]; go(); });
  const go = () => { try { const a = setParse($('#i1', el).value), b = setParse($('#i2', el).value); const diff = REG.filter(r => setEval(a, r) !== setEval(b, r)); $('#io', el).innerHTML = `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;max-width:620px">${venn(a)}${venn(b)}</div><p>${diff.length ? `<span class="no">Not equal.</span> They differ in region${diff.length > 1 ? 's' : ''} ${diff.map(r => `<span class="chip">${(r.A ? 'A' : '') + (r.B ? 'B' : '') + (r.C ? 'C' : '') || 'outside'}</span>`).join(' ')}. Pick an element there for a counterexample.` : '<span class="ok">Equal.</span> Every one of the 8 regions agrees. A Venn diagram suggests the identity; a proof uses two inclusions or set-builder notation.'}</p>`; } catch (er) { $('#io', el).innerHTML = `<p class="err">${esc(er.message)}</p>`; } };
  el.addEventListener('input', go); pre && (($('#i1', el).value = pre[0][0]), ($('#i2', el).value = pre[0][1])); go();
}),
thm('Theorem 4.2.12', '<p>For any sets A and B, <span class="m">𝒫(A ∩ B) = 𝒫(A) ∩ 𝒫(B)</span>.</p>', '<p>(⊆) Let X ∈ 𝒫(A ∩ B). Then X ⊆ A ∩ B, so every element of X is in A and in B; thus X ⊆ A and X ⊆ B, i.e. X ∈ 𝒫(A) ∩ 𝒫(B). (⊇) If X ⊆ A and X ⊆ B then every element of X lies in A ∩ B, so X ∈ 𝒫(A ∩ B). ∎ (Note 𝒫(A ∪ B) ≠ 𝒫(A) ∪ 𝒫(B) in general: try A = {1}, B = {2}.)</p>'),
def('Definitions 4.2.13 – 4.2.14 (Union and Intersection of Sets)', '<p>For a collection {A<sub>i</sub> | i ∈ I}: <span class="m">⋃A<sub>i</sub></span> contains the elements in at least one A<sub>i</sub>; <span class="m">⋂A<sub>i</sub></span> contains the elements in every A<sub>i</sub>. Example: with A<sub>i</sub> = {1, …, i}, ⋃<sub>i=1</sub><sup>n</sup> A<sub>i</sub> = A<sub>n</sub> and ⋂ A<sub>i</sub> = A<sub>1</sub> = {1}.</p>'),
thm('Theorem 4.2.15', '<p>General De Morgan: <span class="m">(⋃A<sub>i</sub>)′ = ⋂A<sub>i</sub>′</span> and <span class="m">(⋂A<sub>i</sub>)′ = ⋃A<sub>i</sub>′</span>.</p>')
],
quiz: [
{ q: '|𝒫({1, 2, 3, 4})| is', o: ['4', '8', '16', '24'], a: 2, w: 'Theorem 4.2.2: 2⁴ = 16.' },
{ q: 'If |A| = 10, |B| = 7 and |A ∩ B| = 3, then |A ∪ B| is', o: ['17', '14', '20', '13'], a: 1, w: 'Lemma 4.2.7: 10 + 7 − 3 = 14.' },
{ q: '<span class="m">(A ∪ B)′</span> equals', o: ["A′ ∪ B′", "A′ ∩ B′", 'A ∩ B', "A − B′"], a: 1, w: 'De Morgan for sets (Lemma 4.2.10).' },
{ q: 'A − B is the same as', o: ["A ∩ B′", "A′ ∩ B", "A ∪ B′", 'B − A'], a: 0, w: 'x ∈ A − B means x ∈ A and x ∉ B.' },
{ q: 'If |A| = 3 and |B| = 4, how many ordered pairs are in A × B?', o: ['7', '12', '81', '64'], a: 1, w: '|A × B| = 3·4 = 12.' }
]});

/* ---------------- 4.3 ---------------- */
sec({ id: '4-3', title: 'Functions',
lead: 'A function sends each input to exactly one output. Injective, surjective and bijective say how the arrows land.',
body: [
def('Definition 4.3.1 (Function)', '<p>A function <span class="m">f : A → B</span> assigns to each a ∈ A <b>exactly one</b> b ∈ B; we write f(a) = b or a ↦ b. A is the <b>domain</b>, B the <b>codomain</b>, b the <b>image</b> of a and a a <b>preimage</b> of b. The <b>range</b> is the set of all images.</p>'),
def('Definition 4.3.2 (Graph of a Function)', '<p><span class="m">Graph(f) = {(a, b) | a ∈ A ∧ b ∈ B ∧ f(a) = b} ⊆ A × B</span>.</p>'),
def('Definition 4.3.3', '<p>For S ⊆ A, the <b>image</b> of S is <span class="m">f(S) = {f(s) | s ∈ S}</span>; f(A) = range(f).</p>'),
def('Definition 4.3.4 (Injectivity)', '<p>f is <b>injective</b> (one-to-one) iff a<sub>1</sub> ≠ a<sub>2</sub> implies f(a<sub>1</sub>) ≠ f(a<sub>2</sub>). Equivalently <span class="m">∀a<sub>1</sub>∀a<sub>2</sub> (f(a<sub>1</sub>) = f(a<sub>2</sub>) → a<sub>1</sub> = a<sub>2</sub>)</span>: no two arrows hit the same target.</p>'),
def('Definition 4.3.5 (Surjectivity)', '<p>f is <b>surjective</b> (onto) iff <span class="m">∀b ∈ B ∃a ∈ A (f(a) = b)</span>: every element of the codomain is hit, so range = codomain.</p>'),
def('Definition 4.3.6 (Bijection)', '<p>f is <b>bijective</b> (a one-to-one correspondence) iff it is injective and surjective: every element of B is hit exactly once.</p>'),
W('Arrow diagram builder', 'click an element of A, then an element of B, to draw its arrow', el => {
  let nA = 4, nB = 4, f = { 0: 1, 1: 0, 2: 3 }, pick = null;
  const BL = 'abcdefg';
  el.innerHTML = `<div class="row"><label>|A| = <select class="t" id="na">${[2, 3, 4, 5].map(n => `<option ${n === 4 ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>|B| = <select class="t" id="nb">${[2, 3, 4, 5].map(n => `<option ${n === 4 ? 'selected' : ''}>${n}</option>`).join('')}</select></label><button class="btn sm" id="rnd">Random function</button><button class="btn sm" id="bij">Random bijection</button><button class="btn sm" id="clr">Clear</button><button class="btn sm" id="inv">Inverse f⁻¹</button></div><svg class="cv" id="fs" viewBox="0 0 420 260" style="max-width:520px;cursor:pointer"></svg><div class="cols" id="fo"></div>`;
  let showInv = false;
  const draw = () => {
    const yA = i => 40 + i * (200 / Math.max(1, nA - 1)) * (nA > 1 ? 1 : 0) + (nA === 1 ? 100 : 0), yB = j => 40 + j * (200 / Math.max(1, nB - 1));
    let g = `<ellipse cx="80" cy="140" rx="54" ry="124" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="2"/><ellipse cx="340" cy="140" rx="54" ry="124" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="2"/><text x="80" y="14" text-anchor="middle" font-weight="700" fill="currentColor">${showInv ? 'B' : 'A'}</text><text x="340" y="14" text-anchor="middle" font-weight="700" fill="currentColor">${showInv ? 'A' : 'B'}</text><defs><marker id="fah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>`;
    const hits = {}; Object.values(f).forEach(b => hits[b] = (hits[b] || 0) + 1);
    Object.entries(f).forEach(([a, b]) => { const bad = hits[b] > 1; if (showInv) g += `<path d="M108 ${yB(b)} L310 ${yA(+a)}" stroke="var(--blue)" stroke-width="2.5" marker-end="url(#fah)" color="var(--blue)"/>`; else g += `<path d="M108 ${yA(+a)} L310 ${yB(b)}" stroke="${bad ? 'var(--bad)' : 'var(--blue)'}" stroke-width="2.5" marker-end="url(#fah)" color="${bad ? 'var(--bad)' : 'var(--blue)'}"/>`; });
    const L = showInv ? [nB, nA] : [nA, nB];
    for (let i = 0; i < nA; i++) g += `<g data-a="${i}" style="cursor:pointer"><circle cx="${showInv ? 340 : 80}" cy="${yA(i)}" r="19" fill="${pick === i ? 'var(--acc)' : 'var(--bg)'}" stroke="currentColor" stroke-width="2"/><text x="${showInv ? 340 : 80}" y="${yA(i) + 6}" text-anchor="middle" font-size="17" class="mt" fill="currentColor">${i + 1}</text></g>`;
    for (let j = 0; j < nB; j++) g += `<g data-b="${j}" style="cursor:pointer"><circle cx="${showInv ? 80 : 340}" cy="${yB(j)}" r="19" fill="${hits[j] ? 'var(--bg)' : 'var(--panel)'}" stroke="${hits[j] ? 'currentColor' : 'var(--mute)'}" stroke-width="2" stroke-dasharray="${hits[j] ? '' : '4 3'}"/><text x="${showInv ? 80 : 340}" y="${yB(j) + 6}" text-anchor="middle" font-size="17" class="mt" fill="currentColor">${BL[j]}</text></g>`;
    $('#fs', el).innerHTML = g;
    const total = Object.keys(f).length === nA, coll = Object.entries(hits).filter(([, c]) => c > 1).map(([b]) => BL[b]), miss = [...Array(nB).keys()].filter(j => !hits[j]).map(j => BL[j]);
    const inj = total && !coll.length, sur = total && !miss.length;
    const rng = [...new Set(Object.values(f))].sort().map(j => BL[j]);
    $('#fo', el).innerHTML = !total ? `<div class="out">Not a function yet: ${[...Array(nA).keys()].filter(i => !(i in f)).map(i => i + 1).join(', ')} ha${nA - Object.keys(f).length > 1 ? 've' : 's'} no image. Every element of A needs exactly one arrow.</div>` :
      `<div class="out">Range = {${rng.join(', ')}}</div><div class="out">Injective <span class="tag ${inj ? 'y' : 'n'}">${TF(inj)}</span><br>${inj ? 'No target is hit twice.' : `${coll.join(', ')} ${coll.length > 1 ? 'are' : 'is'} hit more than once (red arrows).`}</div><div class="out">Surjective <span class="tag ${sur ? 'y' : 'n'}">${TF(sur)}</span><br>${sur ? 'Every element of B is hit.' : `${miss.join(', ')} ${miss.length > 1 ? 'are' : 'is'} never hit (dashed).`}</div><div class="out">Bijective <span class="tag ${inj && sur ? 'y' : 'n'}">${TF(inj && sur)}</span><br>${inj && sur ? 'So f⁻¹ exists: press Inverse.' : nA !== nB ? `Impossible here, since |A| ≠ |B|.` : 'Fix the problems above.'}</div>`;
    $('#inv', el).disabled = !(inj && sur); if (!(inj && sur)) showInv = false; $('#inv', el).textContent = showInv ? 'Back to f' : 'Inverse f⁻¹';
  };
  on(el, 'click', '[data-a]', g => { if (showInv) return; pick = +g.dataset.a; draw(); });
  on(el, 'click', '[data-b]', g => { if (showInv || pick === null) return; f[pick] = +g.dataset.b; pick = null; draw(); });
  $('#na', el).onchange = e => { nA = +e.target.value; f = {}; pick = null; draw(); };
  $('#nb', el).onchange = e => { nB = +e.target.value; f = {}; pick = null; draw(); };
  $('#rnd', el).onclick = () => { f = {}; for (let i = 0; i < nA; i++) f[i] = Math.floor(Math.random() * nB); draw(); };
  $('#bij', el).onclick = () => { nB = nA; $('#nb', el).value = nA; const p = D.shuffle([...Array(nA).keys()]); f = {}; p.forEach((b, i) => f[i] = b); draw(); };
  $('#clr', el).onclick = () => { f = {}; pick = null; draw(); };
  $('#inv', el).onclick = () => { showInv = !showInv; draw(); };
  draw();
}),
def('Definition 4.3.7 (Identity Function)', '<p><span class="m">id<sub>A</sub> : A → A</span>, id<sub>A</sub>(x) = x.</p>'),
def('Definition 4.3.8 (Inverse Function)', '<p>If f : A → B is a bijection, <span class="m">f<sup>−1</sup> : B → A</span> sends each b to the unique a with f(a) = b. So f(a) = b ⟺ f<sup>−1</sup>(b) = a: reverse every arrow. Only bijections have inverses.</p>'),
def('Definition 4.3.9 (Composition of Functions)', '<p>For g : A → B and f : B → C, <span class="m">(f ∘ g)(x) = f(g(x))</span>: first g, then f. Usually f ∘ g ≠ g ∘ f.</p>'),
W('Composition f ∘ g', 'follow each element of A across two hops', el => {
  el.innerHTML = `<div class="row"><button class="btn sm" id="cn">New random g and f</button></div><div id="cv"></div>`;
  const go = () => {
    const g = [0, 1, 2].map(() => Math.floor(Math.random() * 4)), f = [0, 1, 2, 3].map(() => Math.floor(Math.random() * 3));
    const A = ['1', '2', '3'], B = ['a', 'b', 'c', 'd'], C = ['α', 'β', 'γ'], y3 = i => 50 + i * 70, y4 = i => 30 + i * 60;
    let s = `<defs><marker id="cah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--mute)"/></marker></defs>`;
    g.forEach((b, i) => s += `<path d="M78 ${y3(i)} L240 ${y4(b)}" stroke="var(--blue)" stroke-width="2.5" marker-end="url(#cah)"/>`);
    f.forEach((c, j) => s += `<path d="M278 ${y4(j)} L440 ${y3(c)}" stroke="var(--acc)" stroke-width="2.5" marker-end="url(#cah)"/>`);
    g.forEach((b, i) => s += `<path d="M60 ${y3(i) + 20} Q 260 ${280} 460 ${y3(f[b]) + 20}" stroke="var(--good)" stroke-width="2" stroke-dasharray="5 4" fill="none" opacity=".7"/>`);
    const nd = (x, y, t) => `<circle cx="${x}" cy="${y}" r="18" fill="var(--bg)" stroke="currentColor" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" class="mt" fill="currentColor">${t}</text>`;
    A.forEach((t, i) => s += nd(60, y3(i), t)); B.forEach((t, i) => s += nd(260, y4(i), t)); C.forEach((t, i) => s += nd(460, y3(i), t));
    s += `<text x="160" y="16" text-anchor="middle" fill="var(--blue)" font-weight="700" class="mt" font-style="italic">g</text><text x="360" y="16" text-anchor="middle" fill="var(--acc)" font-weight="700" class="mt" font-style="italic">f</text>`;
    $('#cv', el).innerHTML = `<svg viewBox="0 0 520 290" style="width:100%;max-width:560px">${s}</svg><p>${A.map((a, i) => `<span class="m">(f ∘ g)(${a}) = f(g(${a})) = f(${B[g[i]]}) = ${C[f[g[i]]]}</span>`).join('<br>')}</p><p style="color:var(--mute);font-size:15px">Dashed green: the composite arrows from A straight to C.</p>`;
  };
  $('#cn', el).onclick = go; go();
}),
thm('Theorem 4.3.10 (Properties of the Floor and Ceiling Functions)', '<p>⌊x⌋ is the largest integer ≤ x and ⌈x⌉ the smallest integer ≥ x. For real x and integer n:</p><p class="m">(i) ⌊x⌋ = n ⟺ n ≤ x < n + 1 &nbsp; (ii) ⌈x⌉ = n ⟺ n − 1 < x ≤ n<br>(iii) ⌊x⌋ = n ⟺ x − 1 < n ≤ x &nbsp; (iv) ⌈x⌉ = n ⟺ x ≤ n < x + 1</p>'),
W('Floor and ceiling on the number line', 'drag x', el => {
  el.innerHTML = `<div class="row"><label>x = <input type="range" id="xr" min="-4" max="4" step="0.05" value="1.3" style="width:260px"> <b id="xv" class="m"></b></label></div><svg class="cv" id="xs" viewBox="0 0 560 90"></svg><p id="xt" class="m"></p>`;
  const go = () => {
    const x = +$('#xr', el).value, X = v => 40 + (v + 4.5) * 53;
    const fl = Math.floor(x), ce = Math.ceil(x); $('#xv', el).textContent = x.toFixed(2);
    let s = `<line x1="10" x2="550" y1="50" y2="50" stroke="currentColor" stroke-width="2"/>`;
    for (let k = -4; k <= 4; k++) s += `<line x1="${X(k)}" x2="${X(k)}" y1="44" y2="56" stroke="currentColor" stroke-width="2"/><text x="${X(k)}" y="78" text-anchor="middle" font-size="14" fill="currentColor">${k}</text>`;
    s += `<rect x="${X(fl)}" y="44" width="${X(fl + 1) - X(fl)}" height="12" fill="var(--blue)" opacity=".25"/>`;
    s += `<circle cx="${X(fl)}" cy="50" r="8" fill="var(--blue)"/><circle cx="${X(ce)}" cy="50" r="8" fill="none" stroke="var(--acc)" stroke-width="3"/><path d="M${X(x)} 18 L${X(x)} 42" stroke="currentColor" stroke-width="2.5"/><text x="${X(x)}" y="14" text-anchor="middle" font-size="14" class="mt" fill="currentColor">x</text>`;
    $('#xs', el).innerHTML = s;
    $('#xt', el).innerHTML = `⌊${x.toFixed(2)}⌋ = <b style="color:var(--blue)">${fl}</b> &nbsp; since ${fl} ≤ ${x.toFixed(2)} < ${fl + 1}<br>⌈${x.toFixed(2)}⌉ = <b style="color:var(--acc)">${ce}</b> &nbsp; since ${ce - 1} < ${x.toFixed(2)} ≤ ${ce}`;
  };
  el.addEventListener('input', go); go();
}),
thm('Theorem 4.3.11', '<p>For f : ℝ → ℝ: f is injective iff every horizontal line meets the graph <b>at most once</b>, and surjective iff every horizontal line meets it <b>at least once</b>.</p>'),
W('Horizontal line test', 'move the line and count the crossings', el => {
  const F = [['x²', x => x * x], ['x³', x => x ** 3], ['2x + 1', x => 2 * x + 1], ['eˣ', x => Math.exp(x)], ['x³ − 3x', x => x ** 3 - 3 * x], ['⌊x⌋', x => Math.floor(x)]];
  const verdict = { 'x²': [0, 0], 'x³': [1, 1], '2x + 1': [1, 1], 'eˣ': [1, 0], 'x³ − 3x': [0, 1], '⌊x⌋': [0, 0] };
  el.innerHTML = `<div class="row"><select class="t" id="hf">${F.map((f, i) => `<option value="${i}">f(x) = ${f[0]}</option>`).join('')}</select><label>line y = <input type="range" id="hy" min="-6" max="6" step="0.1" value="2"> <b id="hv"></b></label></div><svg class="cv" id="hs" viewBox="0 0 400 300" style="max-width:480px"></svg><p id="ht"></p>`;
  const go = () => {
    const [nm, f] = F[+$('#hf', el).value], y0 = +$('#hy', el).value; $('#hv', el).textContent = y0;
    const X = x => 200 + x * 40, Y = y => 150 - y * 22;
    let s = `<line x1="0" x2="400" y1="150" y2="150" stroke="var(--line)"/><line x1="200" x2="200" y1="0" y2="300" stroke="var(--line)"/>`, pts = [], cross = 0;
    let prev = null;
    for (let i = 0; i <= 800; i++) { const x = -5 + i / 80, y = f(x); if (prev !== null && Math.abs(y - prev) > 1.5 && nm === '⌊x⌋') pts.push(null); pts.push(Number.isFinite(y) && Math.abs(y) < 50 ? [X(x), Y(y)] : null); if (prev !== null && ((prev - y0) * (y - y0) < 0 || y === y0) && !(nm === '⌊x⌋' && Math.abs(y - prev) > .5 && y !== y0)) cross++; prev = y; }
    let d = '', pen = false; pts.forEach(p => { if (!p) { pen = false; return; } d += (pen ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); pen = true; });
    s += `<path d="${d}" fill="none" stroke="var(--blue)" stroke-width="3"/><line x1="0" x2="400" y1="${Y(y0)}" y2="${Y(y0)}" stroke="var(--acc)" stroke-width="2.5"/>`;
    $('#hs', el).innerHTML = s;
    const [inj, sur] = verdict[nm];
    $('#ht', el).innerHTML = `The line y = ${y0} meets the graph <b>${nm === '⌊x⌋' ? (Number.isInteger(y0) ? 'infinitely many times (a whole step)' : '0 times') : cross + ' time' + (cross === 1 ? '' : 's')}</b> in the window shown.<br>Overall, f(x) = ${nm} is ${inj ? '<span class="tag y">injective</span>' : '<span class="tag n">not injective</span>'} and ${sur ? '<span class="tag y">surjective</span>' : '<span class="tag n">not surjective</span>'} as a function ℝ → ℝ.`;
  };
  el.addEventListener('input', go); el.addEventListener('change', go); go();
}),
def('Definition 4.3.12', '<p>f : ℝ → ℝ is <b>increasing</b> iff ∀x∀y (x ≤ y → f(x) ≤ f(y)), and <b>strictly increasing</b> iff ∀x∀y (x < y → f(x) < f(y)). Decreasing is defined the same way with the inequality reversed. A strictly increasing function is injective.</p>')
],
quiz: [
{ q: 'f : {1,2,3} → {a,b,c} with f(1)=a, f(2)=a, f(3)=c is', o: ['injective only', 'surjective only', 'neither injective nor surjective', 'bijective'], a: 2, w: 'a is hit twice (not injective) and b is never hit (not surjective).' },
{ q: 'f : ℝ → ℝ, f(x) = x² is not injective because', o: ['f(0) = 0', 'f(−2) = f(2) with −2 ≠ 2', 'it is not defined everywhere', 'its range is ℝ'], a: 1, w: 'Two different inputs share an output.' },
{ q: 'If g(x) = x + 1 and f(x) = 2x, then (f ∘ g)(3) is', o: ['7', '8', '6', '9'], a: 1, w: 'First g: g(3) = 4. Then f: f(4) = 8.' },
{ q: '⌊−2.5⌋ equals', o: ['−2', '−3', '−2.5', '2'], a: 1, w: 'The largest integer ≤ −2.5 is −3.' },
{ q: 'A function f : A → B has an inverse exactly when f is', o: ['injective', 'surjective', 'bijective', 'increasing'], a: 2, w: 'Definition 4.3.8 requires a bijection, so that each b has exactly one preimage.' }
]});

/* ---------------- 4.4 ---------------- */
sec({ id: '4-4', title: 'Cardinality of Infinite Sets',
lead: 'Comparing sizes by pairing elements, not by counting, shows that some infinities are bigger than others.',
body: [
def('Definition 4.4.1 (Equal Cardinality)', '<p>A and B have <b>equal cardinality</b>, <span class="m">|A| = |B|</span>, iff there is a bijection from A to B.</p>'),
def('Definition 4.4.2 (Countably Infinite Sets)', '<p>S is <b>countably infinite</b> iff there is a bijection ℕ → S, i.e. |S| = |ℕ| = <span class="m">ℵ<sub>0</sub></span>.</p>'),
thm('Lemma 4.4.3', '<p>S is countably infinite iff its elements can be listed in a sequence indexed by ℕ without repetitions.</p>'),
W('Hilbert\'s Grand Hotel', 'every room is full, yet there is always space', el => {
  let mode = 'full';
  el.innerHTML = `<div class="row"><button class="btn on" data-m="full">Full hotel</button><button class="btn" data-m="one">One new guest: n ↦ n + 1</button><button class="btn" data-m="inf">Infinitely many new guests: n ↦ 2n</button></div><svg class="cv" id="hh" viewBox="0 0 640 170"></svg><p id="ht"></p>`;
  const go = () => {
    $$('[data-m]', el).forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    const R = 12, X = i => 26 + i * 52; let s = '';
    for (let i = 0; i < R; i++) s += `<rect x="${X(i) - 22}" y="70" width="44" height="60" rx="5" fill="var(--panel)" stroke="var(--line)" stroke-width="2"/><text x="${X(i)}" y="150" text-anchor="middle" font-size="13" fill="var(--mute)">room ${i}</text>`;
    s += `<text x="632" y="104" text-anchor="end" font-size="22" fill="var(--mute)">…</text>`;
    for (let g = 0; g < R; g++) {
      const to = mode === 'one' ? g + 1 : mode === 'inf' ? 2 * g : g;
      if (to < R) s += `<circle cx="${X(to)}" cy="100" r="14" fill="var(--blue)"/><text x="${X(to)}" y="105" text-anchor="middle" font-size="12" fill="var(--bg)" font-weight="700">g${g}</text>`;
      if (mode !== 'full' && to !== g && to < R + 2) s += `<path d="M${X(g)} 66 Q ${(X(g) + X(Math.min(to, R)))/2} ${30 - (to - g) * 2} ${X(Math.min(to, R - .3))} 66" fill="none" stroke="var(--blue)" stroke-width="1.6" opacity=".6"/>`;
    }
    if (mode === 'one') s += `<circle cx="${X(0)}" cy="100" r="14" fill="var(--acc)"/><text x="${X(0)}" y="105" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">new</text>`;
    if (mode === 'inf') for (let k = 0; 2 * k + 1 < R; k++) s += `<circle cx="${X(2 * k + 1)}" cy="100" r="14" fill="var(--acc)"/><text x="${X(2 * k + 1)}" y="105" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">n${k}</text>`;
    $('#hh', el).innerHTML = s;
    $('#ht', el).innerHTML = { full: 'Guest g<sub>n</sub> is in room n, for every n ∈ ℕ. No room is free.', one: 'Each guest moves from room n to room n + 1. Room 0 is free for the newcomer. This is the bijection ℕ → ℤ⁺, n ↦ n + 1 (Example 4.49).', inf: 'Each guest moves from room n to room 2n. All odd rooms empty out for a bus of new guests n<sub>0</sub>, n<sub>1</sub>, … (n<sub>k</sub> takes room 2k + 1). This is why |ℕ| equals the size of the evens and of the odds (Example 4.48).' }[mode];
  };
  on(el, 'click', '[data-m]', b => { mode = b.dataset.m; go(); }); go();
}),
thm('Lemma 4.4.4', '<p>The set of integers is countably infinite: <span class="m">|ℕ| = |ℤ|</span>. List them as 0, 1, −1, 2, −2, 3, −3, …</p>'),
W('The listing of ℤ', 'a bijection f : ℕ → ℤ', el => {
  el.innerHTML = `<div class="scroll"><table class="tt"><tr><th>n ∈ ℕ</th>${[...Array(13).keys()].map(n => `<td>${n}</td>`).join('')}<td>…</td></tr><tr><th>f(n) ∈ ℤ</th>${[...Array(13).keys()].map(n => `<td style="background:${n % 2 ? 'var(--blue-soft)' : 'var(--acc-soft)'}">${n % 2 ? (n + 1) / 2 : -(n / 2) || 0}</td>`).join('')}<td>…</td></tr></table></div><p>Odd n go to the positive integers (n + 1)/2, even n to 0 and the negatives −n/2. Each integer appears exactly once, so f is a bijection.</p>`;
}),
thm('Theorem 4.4.5', '<p>The set of rational numbers ℚ is countably infinite.</p>', '<p>Arrange the positive rationals p/q in an infinite array (row p, column q). Walk the diagonals p + q = 2, 3, 4, …, skipping fractions not in lowest terms (they already appeared). This lists every positive rational once. Then list ℚ as 0, r<sub>1</sub>, −r<sub>1</sub>, r<sub>2</sub>, −r<sub>2</sub>, … ∎</p>'),
W('Walking the rationals', 'step along the diagonals; grey fractions are repeats and are skipped', el => {
  const N = 6, path = []; for (let s = 2; s <= N + 1; s++) for (let p = 1; p < s; p++) path.push([p, s - p]);
  let k = 0;
  el.innerHTML = `<div class="row"><button class="btn pri" id="qn">Next</button><button class="btn" id="qa">Run all</button><button class="btn" id="qr">Reset</button></div><div style="display:flex;gap:18px;flex-wrap:wrap"><svg id="qs" viewBox="0 0 340 340" style="width:100%;max-width:340px"></svg><div style="flex:1 1 200px"><p><b>List so far</b></p><div class="chips" id="ql"></div></div></div>`;
  const draw = () => {
    const X = q => 30 + (q - 1) * 52, Y = p => 30 + (p - 1) * 52; let s = '', list = [];
    let d = path.slice(0, k).map(([p, q], i) => `${i ? 'L' : 'M'}${X(q)} ${Y(p)}`).join(' ');
    s += `<path d="${d}" fill="none" stroke="var(--acc)" stroke-width="2.5"/>`;
    path.slice(0, k).forEach(([p, q]) => { if (D.gcd(p, q) === 1) list.push(`${p}/${q}`); });
    for (let p = 1; p <= N; p++) for (let q = 1; q <= N; q++) {
      const idx = path.findIndex(([a, b]) => a === p && b === q), seen = idx >= 0 && idx < k, dup = D.gcd(p, q) > 1;
      s += `<circle cx="${X(q)}" cy="${Y(p)}" r="20" fill="${seen ? (dup ? 'var(--panel)' : 'var(--blue)') : 'var(--bg)'}" stroke="${dup ? 'var(--line)' : 'var(--blue)'}" stroke-width="2"/><text x="${X(q)}" y="${Y(p) + 5}" text-anchor="middle" font-size="14" class="mt" fill="${seen && !dup ? 'var(--bg)' : dup ? 'var(--mute)' : 'currentColor'}">${p}/${q}</text>`;
    }
    $('#qs', el).innerHTML = s;
    $('#ql', el).innerHTML = list.map((x, i) => `<span class="chip">r<sub>${i + 1}</sub> = ${x}</span>`).join('') || 'Press Next.';
  };
  let timer;
  $('#qn', el).onclick = () => { k = Math.min(path.length, k + 1); draw(); };
  $('#qr', el).onclick = () => { clearInterval(timer); k = 0; draw(); };
  $('#qa', el).onclick = () => { clearInterval(timer); timer = setInterval(() => { k++; draw(); if (k >= path.length) clearInterval(timer); }, 160); };
  draw();
}),
thm('Lemma 4.4.6', '<p>If |A| = |B| and |B| = |C| then |A| = |C| (compose the bijections).</p>'),
thm('Corollary 4.4.7', '<p>Any two of ℕ, ℤ and ℚ have the same cardinality.</p>'),
def('Definition 4.4.8 (Countable and Uncountable Sets)', '<p>A set is <b>countable</b> iff it is finite or countably infinite, and <b>uncountable</b> otherwise.</p>'),
thm('Theorem 4.4.9', '<p>The union of two countable sets is countable (list them alternately).</p>'),
thm('Theorem 4.4.10', '<p>The set (0, 1) of real numbers between 0 and 1 is uncountable.</p>', '<p>Suppose (0, 1) were countable, listed as r<sub>1</sub>, r<sub>2</sub>, … with r<sub>i</sub> = 0.d<sub>i1</sub>d<sub>i2</sub>d<sub>i3</sub>…. Define s = 0.s<sub>1</sub>s<sub>2</sub>… with s<sub>i</sub> = 1 if d<sub>ii</sub> ≠ 1 and s<sub>i</sub> = 2 if d<sub>ii</sub> = 1. Then s ∈ (0, 1) but s differs from each r<sub>i</sub> in the i<sup>th</sup> digit, so s is not in the list. Contradiction. ∎</p>'),
W('Cantor\'s diagonal argument', 'whatever list you give, the diagonal builds a number that is missing from it', el => {
  const start = ['037142556987', '416527901478', '962561478521', '120869853333', '457315708365', '881024690113', '205918374462', '734001298576'];
  let L = start.slice(), k = 0;
  el.innerHTML = `<div class="row"><button class="btn pri" id="dn">Next diagonal digit</button><button class="btn" id="da">All</button><button class="btn" id="dr">Random new list</button><button class="btn" id="de">Example 4.50</button></div><div class="scroll" id="dt"></div><div class="out" id="ds"></div>`;
  const sd = d => d === '1' ? '2' : '1';
  const draw = () => {
    $('#dt', el).innerHTML = `<table class="tt" style="font-size:19px">${L.map((r, i) => `<tr><th>r<sub>${i + 1}</sub></th><td style="border:0;text-align:left">0.${r.split('').map((d, j) => `<span style="display:inline-block;width:1.15em;text-align:center;${i === j ? `background:${j < k ? 'var(--acc)' : 'var(--hi)'};color:${j < k ? '#fff' : 'inherit'};border-radius:4px;font-weight:700` : ''}">${d}</span>`).join('')}…</td></tr>`).join('')}<tr><th style="color:var(--acc)">s</th><td style="border:0;text-align:left;color:var(--acc);font-weight:700">0.${L.map((r, j) => `<span style="display:inline-block;width:1.15em;text-align:center">${j < k ? sd(r[j]) : '·'}</span>`).join('')}…</td></tr></table>`;
    $('#ds', el).innerHTML = k === 0 ? 'Rule: s<sub>i</sub> = 1 if d<sub>ii</sub> ≠ 1, and s<sub>i</sub> = 2 if d<sub>ii</sub> = 1.' : `d<sub>${k}${k}</sub> = ${L[k - 1][k - 1]}, so s<sub>${k}</sub> = ${sd(L[k - 1][k - 1])}. Now s ≠ r<sub>${k}</sub> because they differ in digit ${k}.` + (k === L.length ? ` <b>s differs from every listed number, so the list was not complete.</b> The same happens for any infinite list.` : '');
  };
  $('#dn', el).onclick = () => { k = Math.min(L.length, k + 1); draw(); };
  $('#da', el).onclick = () => { k = L.length; draw(); };
  $('#dr', el).onclick = () => { L = L.map(() => [...Array(12)].map(() => Math.floor(Math.random() * 10)).join('')); k = 0; draw(); };
  $('#de', el).onclick = () => { L = start.slice(); k = 0; draw(); };
  draw();
}),
thm('Lemma 4.4.11', '<p>If A ⊆ B and B is countable, then A is countable.</p>'),
thm('Corollary 4.4.12', '<p>If A ⊆ B and A is uncountable, then B is uncountable.</p>'),
thm('Corollary 4.4.13', '<p>The set of real numbers ℝ is uncountable.</p>'),
thm('Corollary 4.4.14', '<p>The set of irrational numbers is uncountable. (Otherwise ℝ = ℚ ∪ irrationals would be a union of two countable sets.)</p>'),
def('Definition 4.4.15', '<p><span class="m">|A| ≤ |B|</span> when there is an injection A → B; <span class="m">|A| < |B|</span> when there is an injection but no bijection.</p>'),
thm('Lemma 4.4.16', '<p>(i) S finite ⟺ |S| < |ℕ|. (ii) S countably infinite ⟺ |S| = |ℕ|. (iii) S countable ⟺ |S| ≤ |ℕ|. (iv) S uncountable ⟺ |ℕ| < |S|.</p>'),
thm('Corollary 4.4.17', '<p><span class="m">|ℕ| < |ℝ|</span>.</p>'),
thm('Theorem 4.4.18 (Cantor\'s Theorem)', '<p>For any set S, <span class="m">|S| < |𝒫(S)|</span>.</p>', '<p>x ↦ {x} is an injection S → 𝒫(S), so |S| ≤ |𝒫(S)|. Suppose f : S → 𝒫(S) were surjective. Let D = {x ∈ S | x ∉ f(x)}. Then D = f(d) for some d. If d ∈ D then d ∉ f(d) = D; if d ∉ D then d ∈ f(d) = D. Contradiction either way, so no f is surjective. ∎</p>'),
W('Cantor\'s theorem on a small set', 'choose f : S → 𝒫(S); the set D is never hit', el => {
  const S = ['1', '2', '3'], PS = []; for (let i = 0; i < 8; i++) PS.push(S.filter((_, j) => i >> j & 1));
  let f = [1, 6, 0];
  el.innerHTML = `<p style="margin-top:0">S = {1, 2, 3}, so 𝒫(S) has 8 elements but only 3 can be images.</p><div class="row" id="cf"></div><div class="row"><button class="btn sm" id="cr">Random f</button></div><div id="co"></div>`;
  const draw = () => {
    $('#cf', el).innerHTML = S.map((x, i) => `<label class="m">f(${x}) = <select class="t" data-i="${i}">${PS.map((p, k) => `<option value="${k}" ${k === f[i] ? 'selected' : ''}>${showSet(p)}</option>`).join('')}</select></label>`).join('');
    const Dset = S.filter((x, i) => !PS[f[i]].includes(x));
    $('#co', el).innerHTML = `<div class="scroll"><table class="tt"><tr><th>x</th><th>f(x)</th><th>x ∈ f(x)?</th><th>x ∈ D?</th></tr>${S.map((x, i) => { const inn = PS[f[i]].includes(x); return `<tr><td>${x}</td><td>${showSet(PS[f[i]])}</td><td>${inn ? 'yes' : 'no'}</td><td class="${inn ? 'F' : 'T'}">${inn ? 'no' : 'yes'}</td></tr>`; }).join('')}</table></div><p>D = {x ∈ S | x ∉ f(x)} = <b class="m">${showSet(Dset)}</b>. ${S.map((x, i) => `D ≠ f(${x}) since they disagree about ${x}`).join('; ')}. So <b>D is not in the range</b>: f is not surjective, and this works for every f you choose.</p>`;
  };
  on(el, 'change', 'select', s => { f[+s.dataset.i] = +s.value; draw(); });
  $('#cr', el).onclick = () => { f = f.map(() => Math.floor(Math.random() * 8)); draw(); };
  draw();
}),
P('<p>Applying Cantor\'s Theorem again and again gives an endless ladder of infinities: <span class="m">|ℕ| < |𝒫(ℕ)| < |𝒫(𝒫(ℕ))| < …</span></p>'),
thm('Theorem 4.4.19 (Schröder–Bernstein Theorem)', '<p>If |A| ≤ |B| and |B| ≤ |A|, then |A| = |B|: injections both ways give a bijection.</p>'),
note('<span class="lab">The Continuum Hypothesis</span><p>Is there a set S with |ℕ| < |S| < |ℝ|? Cantor conjectured not. Hilbert listed it first among his 1900 problems. Gödel (1940) and Cohen (1963) showed it can be neither proved nor disproved from the usual ZFC axioms.</p>')
],
quiz: [
{ q: 'Two sets have the same cardinality when', o: ['one is a subset of the other', 'there is a bijection between them', 'both are infinite', 'there is a surjection from one to the other'], a: 1, w: 'Definition 4.4.1.' },
{ q: 'Which set is uncountable?', o: ['ℤ', 'ℚ', 'the even natural numbers', '(0, 1)'], a: 3, w: 'Theorem 4.4.10, by the diagonal argument. The others are all countably infinite.' },
{ q: 'In the diagonal argument, if d₁₁ = 1, d₂₂ = 7, d₃₃ = 1, then s begins', o: ['0.212…', '0.121…', '0.171…', '0.282…'], a: 0, w: 's_i = 2 when d_ii = 1 and 1 otherwise: 2, 1, 2.' },
{ q: 'Cantor\'s Theorem says', o: ['|ℕ| = |ℝ|', '|S| < |𝒫(S)| for every set S', 'every infinite set is countable', '|ℚ| < |ℝ| only'], a: 1, w: 'Theorem 4.4.18, true for finite and infinite S.' },
{ q: 'Hilbert\'s hotel can take one new guest because', o: ['n ↦ n + 1 is a bijection from ℕ onto ℕ − {0}', 'the hotel has a free room', 'ℕ is finite', 'n ↦ 2n is surjective'], a: 0, w: 'Shifting everyone up one room frees room 0.' }
]});

/* ---------------- 4.5 ---------------- */
sec({ id: '4-5', title: 'Russell\'s Paradox',
lead: 'In naive set theory any collection is a set. In 1901 Bertrand Russell showed that this leads to a contradiction.',
body: [
P('<p>Consider the collection of all sets that are not members of themselves:</p><p class="disp">R = {S is a set | S ∉ S}</p><p>For instance ∅ ∈ R and ℕ ∈ R. Does R belong to itself?</p>'),
W('Ask the question', 'pick an answer and follow the definition', el => {
  el.innerHTML = `<div class="row"><button class="btn" data-a="1">Suppose R ∈ R</button><button class="btn" data-a="0">Suppose R ∉ R</button></div><div id="ro"></div>`;
  on(el, 'click', '[data-a]', b => {
    $$('[data-a]', el).forEach(x => x.classList.toggle('on', x === b));
    $('#ro', el).innerHTML = b.dataset.a === '1' ? `<div class="step on">R ∈ R.</div><div class="step">Members of R are exactly the sets that are <b>not</b> members of themselves.</div><div class="step">So R is not a member of itself: <b>R ∉ R</b>. That contradicts the assumption.</div><p>We have shown R ∈ R → R ∉ R. Now try the other button.</p>` : `<div class="step on">R ∉ R.</div><div class="step">Then R satisfies the membership condition "S ∉ S".</div><div class="step">So R is a member of R: <b>R ∈ R</b>. Contradiction again.</div><p>Together: <span class="m">R ∈ R ↔ R ∉ R</span>, which has the form p ↔ ¬p, a contradiction. So R cannot be a set.</p>`;
  });
}),
W('Barber Paradox', 'a town\'s barber shaves all those men, and only those, who do not shave themselves', el => {
  el.innerHTML = `<p style="margin-top:0">Who shaves the barber?</p><div class="row"><button class="btn" data-b="1">The barber shaves himself</button><button class="btn" data-b="0">The barber does not shave himself</button></div><div class="out" id="bo">Pick one.</div>`;
  on(el, 'click', '[data-b]', b => { $$('[data-b]', el).forEach(x => x.classList.toggle('on', x === b)); $('#bo', el).innerHTML = b.dataset.b === '1' ? 'Then he is a man who shaves himself, and the barber shaves only men who do <b>not</b>. So he must not shave himself. <span class="no">Contradiction.</span>' : 'Then he is a man who does not shave himself, and the barber shaves <b>all</b> such men. So he must shave himself. <span class="no">Contradiction.</span> No such barber can exist.'; });
}),
P('<p>The moral: not every collection can be a set. Mathematics instead builds sets from axioms, <b>Axiomatic Set Theory</b> with the Zermelo–Fraenkel axioms plus Choice (ZFC):</p>'),
note('<ul><li><b>Empty Set</b>: an empty set exists.</li><li><b>Extensionality</b>: sets are equal iff they have the same elements.</li><li><b>Pairing</b>: for any two sets there is a set whose members are exactly these two.</li><li><b>Union</b>: for any set x there is a set containing precisely the elements of the elements of x.</li><li><b>Power Set</b>: the power set of any set exists.</li><li><b>Infinity</b>: an infinite set exists.</li><li><b>Choice</b>: from any collection of nonempty sets there is a set containing exactly one element of each.</li></ul>'),
P('<p>Bertrand Russell (1872–1970) wrote <i>Principia Mathematica</i> with Alfred North Whitehead, an attempt to derive all of mathematics from primitive axioms, and won the 1950 Nobel Prize for Literature.</p>')
],
quiz: [
{ q: 'Russell\'s collection R is', o: ['{S | S ∈ S}', '{S | S ∉ S}', '∅', '𝒫(ℕ)'], a: 1, w: 'The sets that are not members of themselves.' },
{ q: 'The statement R ∈ R ↔ R ∉ R has the form', o: ['p ∨ ¬p, a tautology', 'p ↔ ¬p, a contradiction', 'p → p', 'a contingency'], a: 1, w: 'p ↔ ¬p is false in every row of its truth table.' },
{ q: 'Russell\'s paradox shows that', o: ['ℝ is uncountable', 'not every collection of objects can be regarded as a set', 'the empty set does not exist', 'every set contains itself'], a: 1, w: 'That is why set theory is built on axioms such as ZFC.' }
]});
}
