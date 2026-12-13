{
const { sec, def, thm, ex, note, H, P, W, $, $$, esc, on, TF, mod } = D;

// property checks with reasons; M is boolean matrix over labels L
function props(M, L) {
  const n = L.length, r = {}, pair = (i, j) => `(${L[i]}, ${L[j]})`;
  let c;
  c = L.findIndex((_, i) => !M[i][i]); r.reflexive = c < 0 ? [1, 'every element is related to itself'] : [0, `${pair(c, c)} is missing`];
  c = L.findIndex((_, i) => M[i][i]); r.irreflexive = c < 0 ? [1, 'no element is related to itself'] : [0, `${pair(c, c)} is present`];
  const find = f => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = f(i, j); if (x) return x; } return null; };
  c = find((i, j) => M[i][j] && !M[j][i] && [i, j]); r.symmetric = !c ? [1, 'every arrow has its reverse'] : [0, `${pair(...c)} ∈ R but ${pair(c[1], c[0])} ∉ R`];
  c = find((i, j) => M[i][j] && M[j][i] && [i, j]); r.asymmetric = !c ? [1, 'no arrow has its reverse, and no loops'] : [0, c[0] === c[1] ? `loop ${pair(c[0], c[0])}` : `both ${pair(...c)} and ${pair(c[1], c[0])}`];
  c = find((i, j) => i !== j && M[i][j] && M[j][i] && [i, j]); r.antisymmetric = !c ? [1, 'no two distinct elements are related both ways'] : [0, `both ${pair(...c)} and ${pair(c[1], c[0])} with ${L[c[0]]} ≠ ${L[c[1]]}`];
  c = null; for (let i = 0; i < n && !c; i++) for (let j = 0; j < n && !c; j++) for (let k = 0; k < n && !c; k++) if (M[i][j] && M[j][k] && !M[i][k]) c = [i, j, k];
  r.transitive = !c ? [1, 'every path x → y → z has a shortcut x → z'] : [0, `${pair(c[0], c[1])} and ${pair(c[1], c[2])} but not ${pair(c[0], c[2])}`];
  return r;
}
D.relProps = props;

function digraph(M, L, opt = {}) {
  const n = L.length, R = 105, cx = 140, cy = 135, pos = L.map((_, i) => [cx + R * Math.sin(2 * Math.PI * i / n), cy - R * Math.cos(2 * Math.PI * i / n)]);
  let s = `<defs><marker id="rah${opt.id || ''}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--blue)"/></marker></defs>`;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (M[i][j]) {
    const [x1, y1] = pos[i], [x2, y2] = pos[j];
    if (i === j) { const a = Math.atan2(y1 - cy, x1 - cx), lx = x1 + 30 * Math.cos(a), ly = y1 + 30 * Math.sin(a); s += `<circle cx="${lx}" cy="${ly}" r="12" fill="none" stroke="var(--blue)" stroke-width="2"/>`; continue; }
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, both = M[j][i], off = both ? 7 : 0;
    const sx = x1 + ux * 20 - uy * off, sy = y1 + uy * 20 + ux * off, ex2 = x2 - ux * 22 - uy * off, ey = y2 - uy * 22 + ux * off;
    s += `<line x1="${sx}" y1="${sy}" x2="${ex2}" y2="${ey}" stroke="var(--blue)" stroke-width="2" marker-end="url(#rah${opt.id || ''})"/>`;
  }
  pos.forEach(([x, y], i) => s += `<circle cx="${x}" cy="${y}" r="17" fill="${opt.color ? opt.color(i) : 'var(--bg)'}" stroke="currentColor" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">${L[i]}</text>`);
  return `<svg viewBox="0 0 280 275" style="width:100%;max-width:300px">${s}</svg>`;
}
D.digraph = digraph;

const PRE = {
  '≤': (a, b) => a <= b, '<': (a, b) => a < b, '=': (a, b) => a === b, 'divides': (a, b) => b % a === 0, '≡ mod 2': (a, b) => (a - b) % 2 === 0, 'a + b = 5': (a, b) => a + b === 5, 'empty': () => false, 'all pairs': () => true
};

sec({ id: '7-1', title: 'Relations',
lead: 'A relation records which elements are related to which. It is just a set of ordered pairs.',
body: [
def('Definition 7.1.1 (Relation between Sets)', '<p>A <b>relation from A to B</b> is a subset <span class="m">R ⊆ A × B</span>. If (a, b) ∈ R we write <span class="m">aRb</span> and say a is related to b. Example 7.1: A = {1, 2}, B = {a, b, c}, R = {(1, a), (1, b), (2, b)}.</p>'),
def('Definition 7.1.2 (Relation)', '<p>A <b>relation on A</b> is a subset of A × A. It can be drawn as a <b>directed graph</b> (digraph): an arrow from a to b when aRb, and a loop when aRa.</p>'),
def('Definition 7.1.3 (Properties of Relations)', '<ul><li><b>reflexive</b>: ∀x (xRx)</li><li><b>irreflexive</b>: ∀x ¬(xRx)</li><li><b>symmetric</b>: ∀x∀y (xRy → yRx)</li><li><b>asymmetric</b>: ∀x∀y (xRy → ¬(yRx))</li><li><b>antisymmetric</b>: ∀x∀y ((x ≠ y ∧ xRy) → ¬(yRx))</li><li><b>transitive</b>: ∀x∀y∀z ((xRy ∧ yRz) → xRz)</li></ul>'),
W('Relation lab', 'click cells of the matrix to add or remove pairs; properties update live', el => {
  let n = 4, M;
  const set = name => { const f = PRE[name]; M = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => f(i + 1, j + 1))); };
  el.innerHTML = `<div class="row"><label>A = {1, …, <select class="t" id="rn">${[2, 3, 4, 5, 6].map(k => `<option ${k === 4 ? 'selected' : ''}>${k}</option>`).join('')}</select>}</label>${Object.keys(PRE).map(k => `<button class="btn sm" data-p="${k}">${k}</button>`).join('')}</div><div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center"><div class="scroll" id="rm"></div><div id="rg" style="flex:1 1 240px"></div></div><div id="rp" class="cols"></div>`;
  set('≤');
  const draw = () => {
    const L = [...Array(n)].map((_, i) => i + 1);
    $('#rm', el).innerHTML = `<table class="tt"><tr><th>R</th>${L.map(b => `<th>${b}</th>`).join('')}</tr>${L.map((a, i) => `<tr><th>${a}</th>${L.map((b, j) => `<td class="click" data-i="${i}" data-j="${j}" tabindex="0" style="width:40px;height:40px;background:${M[i][j] ? 'var(--blue)' : 'var(--bg)'};color:${M[i][j] ? 'var(--bg)' : 'var(--mute)'}">${M[i][j] ? 1 : 0}</td>`).join('')}</tr>`).join('')}</table>`;
    $('#rg', el).innerHTML = digraph(M, L, { id: 'lab' });
    const pr = props(M, L);
    $('#rp', el).innerHTML = Object.entries(pr).map(([k, [v, why]]) => `<div class="out"><b>${k}</b> <span class="tag ${v ? 'y' : 'n'}">${v ? 'yes' : 'no'}</span><br><span style="font-size:14.5px">${why}</span></div>`).join('') + `<div class="out" style="grid-column:1/-1">R = {${L.flatMap((a, i) => L.filter((b, j) => M[i][j]).map(b => `(${a}, ${b})`)).join(', ')}}, |R| = ${M.flat().filter(Boolean).length}${pr.reflexive[0] && pr.symmetric[0] && pr.transitive[0] ? ' — an <b>equivalence relation</b> (7.2)' : ''}${pr.reflexive[0] && pr.antisymmetric[0] && pr.transitive[0] ? ' — a <b>partial order</b> (7.3)' : ''}</div>`;
  };
  const flip = c => { M[+c.dataset.i][+c.dataset.j] = !M[+c.dataset.i][+c.dataset.j]; draw(); };
  on(el, 'click', '[data-i]', flip); on(el, 'keydown', '[data-i]', (c, e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(c); } });
  on(el, 'click', '[data-p]', b => { set(b.dataset.p); draw(); });
  $('#rn', el).onchange = e => { n = +e.target.value; set('≤'); draw(); };
  draw();
}),
note('<span class="lab">Reading the matrix</span><ul><li>Reflexive: the whole diagonal is 1. Irreflexive: the whole diagonal is 0.</li><li>Symmetric: the matrix equals its mirror image across the diagonal.</li><li>Antisymmetric: off the diagonal, never 1 in both (i, j) and (j, i).</li><li>A relation can be both symmetric and antisymmetric (the equality relation), or neither.</li></ul>')
],
quiz: [
{ q: 'On {1, 2, 3}, R = {(1,1), (2,2), (3,3), (1,2)} is', o: ['reflexive and symmetric', 'reflexive, antisymmetric and transitive', 'irreflexive', 'symmetric and transitive only'], a: 1, w: 'All loops are present; (1,2) has no reverse, so not symmetric but antisymmetric; transitivity holds.' },
{ q: 'The relation < on ℤ is', o: ['reflexive', 'symmetric', 'asymmetric and transitive', 'an equivalence relation'], a: 2, w: 'a < b rules out b < a, and a < b < c gives a < c.' },
{ q: 'Which property says: if x is related to y and y to z, then x is related to z?', o: ['reflexive', 'symmetric', 'transitive', 'antisymmetric'], a: 2, w: 'Definition 7.1.3.' },
{ q: 'How many relations are there on a set with 3 elements?', o: ['9', '2⁹ = 512', '3³ = 27', '8'], a: 1, w: 'A relation is any subset of A × A, which has 9 pairs, so 2⁹ subsets.' }
]});

/* ---------------- 7.2 ---------------- */
const COLS = ['#2f5ee0', '#e8401c', '#0f9b62', '#9a5bd6', '#d69a1b', '#1aa3b8', '#c23a8a', '#5d6b10'];
sec({ id: '7-2', title: 'Equivalence Relations',
lead: 'An equivalence relation says when two objects count as "the same" for a purpose. It always cuts the set into disjoint classes.',
body: [
def('Definition 7.2.1 (Equivalence Relation)', '<p>A relation on A is an <b>equivalence relation</b> if it is <b>reflexive</b>, <b>symmetric</b> and <b>transitive</b>. We often write x ∼ y.</p><p>Examples: equality; congruence modulo m; "has the same birthday as"; logical equivalence ≡ of propositions.</p>'),
def('Definition 7.2.2 (Equivalence Class)', '<p>The <b>equivalence class</b> of x is <span class="m">[x] = {y ∈ A | y ∼ x}</span>.</p>'),
W('Congruence classes modulo m', 'Example 7.16 on ℕ, with m adjustable', el => {
  el.innerHTML = `<div class="row"><label>m = <input type="range" id="mm" min="2" max="8" value="4"> <b id="mv"></b></label></div><div id="mg" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:4px"></div><div id="mc" style="margin-top:12px"></div>`;
  const go = () => {
    const m = +$('#mm', el).value; $('#mv', el).textContent = m;
    $('#mg', el).innerHTML = [...Array(40).keys()].map(k => `<div style="height:38px;display:flex;align-items:center;justify-content:center;border-radius:7px;background:${COLS[k % m]};color:#fff;font-weight:700">${k}</div>`).join('');
    $('#mc', el).innerHTML = [...Array(m).keys()].map(r => `<div class="m" style="margin:3px 0"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${COLS[r]}"></span> [${r}] = {${[0, 1, 2, 3].map(t => r + t * m).join(', ')}, …} = {${m}k + ${r} | k ∈ ℕ}</div>`).join('') + `<p>${m} classes; every natural number is in exactly one. This is Corollary 7.2.5 in action.</p>`;
  };
  el.addEventListener('input', go); go();
}),
thm('Theorem 7.2.3', '<p>For an equivalence relation on A and x, y ∈ A: (i) <span class="m">x ∈ [x]</span>; (ii) <span class="m">x ∼ y ⟺ [x] = [y]</span>; (iii) <span class="m">[x] ≠ [y] ⟺ [x] ∩ [y] = ∅</span>; (iv) <span class="m">x ≁ y ⟺ [x] ∩ [y] = ∅</span>.</p>'),
thm('Corollary 7.2.4', '<p>Either [x] = [y] or [x] ∩ [y] = ∅: two classes never partly overlap.</p>'),
thm('Corollary 7.2.5', '<p>A is the union of the distinct equivalence classes, which are pairwise disjoint.</p>'),
def('Definition 7.2.6 (Partition of a Set)', '<p>A <b>partition</b> of a nonempty set S is a collection {A<sub>i</sub> | i ∈ I} of subsets such that each A<sub>i</sub> ≠ ∅, A<sub>i</sub> ∩ A<sub>j</sub> = ∅ for i ≠ j, and <span class="m">S = ⋃A<sub>i</sub></span>.</p><p>Equivalence classes form a partition, and conversely every partition defines an equivalence relation: x ∼ y iff x and y lie in the same block.</p>'),
W('Partition ⟷ equivalence relation', 'click an element to move it to the next block', el => {
  const S = [1, 2, 3, 4, 5, 6]; let g = [0, 0, 1, 2, 1, 2];
  el.innerHTML = `<div class="row" id="pe"></div><div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center"><div class="scroll" id="pm"></div><div id="pg" style="flex:1 1 240px"></div></div><p id="pt"></p>`;
  const draw = () => {
    $('#pe', el).innerHTML = S.map((x, i) => `<button class="btn" data-i="${i}" style="background:${COLS[g[i]]};color:#fff;border-color:${COLS[g[i]]};min-width:48px">${x}</button>`).join('');
    const M = S.map((_, i) => S.map((_, j) => g[i] === g[j]));
    $('#pm', el).innerHTML = `<table class="tt"><tr><th>∼</th>${S.map(b => `<th>${b}</th>`).join('')}</tr>${S.map((a, i) => `<tr><th>${a}</th>${S.map((b, j) => `<td style="background:${M[i][j] ? COLS[g[i]] + '55' : 'var(--bg)'}">${M[i][j] ? 1 : 0}</td>`).join('')}</tr>`).join('')}</table>`;
    $('#pg', el).innerHTML = digraph(M, S, { id: 'part', color: i => COLS[g[i]] + '66' });
    const blocks = [...new Set(g)].map(k => S.filter((_, i) => g[i] === k));
    const pr = props(M, S);
    $('#pt', el).innerHTML = `Partition: {${blocks.map(b => `{${b.join(', ')}}`).join(', ')}}. The relation "same block" is reflexive ${pr.reflexive[0] ? '✓' : '✗'}, symmetric ${pr.symmetric[0] ? '✓' : '✗'}, transitive ${pr.transitive[0] ? '✓' : '✗'}. With blocks ordered by their elements, the matrix shows one filled square per block.`;
  };
  on(el, 'click', '[data-i]', b => { const i = +b.dataset.i; g[i] = (g[i] + 1) % 6; draw(); }); draw();
})
],
quiz: [
{ q: 'An equivalence relation must be', o: ['reflexive, symmetric, transitive', 'reflexive, antisymmetric, transitive', 'irreflexive and symmetric', 'total'], a: 0, w: 'Definition 7.2.1. Antisymmetric instead of symmetric gives a partial order.' },
{ q: 'For congruence modulo 3 on ℕ, [7] equals', o: ['{7}', '{1, 4, 7, 10, …}', '{0, 3, 6, …}', '{7, 14, 21, …}'], a: 1, w: '7 mod 3 = 1, so [7] = [1] = {3k + 1}.' },
{ q: 'If [x] ∩ [y] ≠ ∅, then', o: ['[x] = [y]', 'x ≁ y', '[x] ⊊ [y]', 'nothing follows'], a: 0, w: 'Classes are equal or disjoint (Corollary 7.2.4).' },
{ q: 'Which collection is a partition of {1, 2, 3, 4}?', o: ['{{1, 2}, {2, 3}, {4}}', '{{1}, {2, 3, 4}}', '{{1, 2}, {3}}', '{∅, {1, 2, 3, 4}}'], a: 1, w: 'Blocks must be nonempty, disjoint, and cover the set.' }
]});

/* ---------------- 7.3 ---------------- */
function hasse(S, le, label = x => x) {
  const n = S.length, below = (i, j) => i !== j && le(S[i], S[j]);
  const cover = (i, j) => below(i, j) && !S.some((_, k) => k !== i && k !== j && below(i, k) && below(k, j));
  const lvl = S.map(() => 0); for (let r = 0; r < n; r++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (below(i, j)) lvl[j] = Math.max(lvl[j], lvl[i] + 1);
  const L = Math.max(...lvl) + 1, rows = [...Array(L)].map((_, l) => S.map((_, i) => i).filter(i => lvl[i] === l));
  const W2 = 460, Hh = L * 76 + 20, pos = [];
  rows.forEach((r, l) => r.forEach((i, k) => pos[i] = [(k + .5) * W2 / r.length, Hh - 34 - l * 76]));
  const minimal = S.map((_, j) => !S.some((_, i) => below(i, j))), maximal = S.map((_, i) => !S.some((_, j) => below(i, j)));
  let s = '';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (cover(i, j)) s += `<line x1="${pos[i][0]}" y1="${pos[i][1]}" x2="${pos[j][0]}" y2="${pos[j][1]}" stroke="var(--mute)" stroke-width="2"/>`;
  S.forEach((x, i) => { const t = String(label(x)), w = Math.max(36, t.length * 9 + 14); s += `<rect x="${pos[i][0] - w / 2}" y="${pos[i][1] - 16}" width="${w}" height="32" rx="16" fill="${minimal[i] && maximal[i] ? '#9a5bd6' : minimal[i] ? 'var(--blue)' : maximal[i] ? 'var(--acc)' : 'var(--bg)'}" stroke="currentColor" stroke-width="1.5"/><text x="${pos[i][0]}" y="${pos[i][1] + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="${minimal[i] || maximal[i] ? '#fff' : 'currentColor'}">${t}</text>`; });
  return { svg: `<svg viewBox="0 0 ${W2} ${Hh}" style="width:100%;max-width:520px">${s}</svg>`, minimal: S.filter((_, i) => minimal[i]), maximal: S.filter((_, i) => maximal[i]), total: S.every((a, i) => S.every((b, j) => i === j || le(a, b) || le(b, a))) };
}
sec({ id: '7-3', title: 'Partial and Total Orders',
lead: 'Orders that let some pairs be incomparable, drawn as Hasse diagrams.',
body: [
def('Definition 7.3.1 (Partial Order)', '<p>A <b>partial order</b> ⪯ on S is reflexive, antisymmetric and transitive. (S, ⪯) is a <b>poset</b>. Examples: (ℤ, ≤), (ℤ⁺, |), (𝒫(S), ⊆).</p>'),
def('Definition 7.3.2 (Comparable Elements)', '<p>a and b are <b>comparable</b> iff a ⪯ b or b ⪯ a; otherwise <b>incomparable</b>. Under divisibility 3 and 6 are comparable, 3 and 7 are not.</p>'),
P('<p>A <b>Hasse diagram</b> draws a poset with smaller elements lower, leaving out loops (reflexivity) and arrows implied by transitivity, and drops the arrowheads since all edges point up.</p>'),
def('Definition 7.3.5 (Minimal and Maximal Elements)', '<p>a is <b>minimal</b> if no x ≠ a has x ⪯ a; b is <b>maximal</b> if no x ≠ b has b ⪯ x. In a Hasse diagram: nothing below, nothing above.</p>'),
W('Hasse diagram of a divisibility poset', 'Example 7.25 by default; type your own numbers', el => {
  el.innerHTML = `<div class="row"><input class="t mono" id="hs" value="2, 3, 5, 6, 8, 9, 24, 25, 32" style="flex:1 1 260px" aria-label="Elements"></div><div class="row"><button class="btn sm" data-p="2, 3, 5, 6, 8, 9, 24, 25, 32">Example 7.25</button><button class="btn sm" data-p="1, 2, 3, 4, 5, 6, 7, 8, 9, 10">1 to 10</button><button class="btn sm" data-p="1, 2, 3, 4, 6, 8, 12, 24">divisors of 24</button><button class="btn sm" data-p="1, 2, 4, 8, 16">chain</button></div><div id="ho"></div>`;
  on(el, 'click', '[data-p]', b => { $('#hs', el).value = b.dataset.p; go(); });
  const go = () => {
    const S = [...new Set($('#hs', el).value.split(/[,\s]+/).map(Number).filter(x => Number.isInteger(x) && x > 0))].slice(0, 16).sort((a, b) => a - b);
    if (!S.length) { $('#ho', el).innerHTML = '<p class="err">Type some positive integers.</p>'; return; }
    const h = hasse(S, (a, b) => b % a === 0);
    $('#ho', el).innerHTML = h.svg + `<p><span class="tag b" style="background:var(--blue);color:#fff">minimal</span> ${h.minimal.join(', ')} &nbsp; <span class="tag" style="background:var(--acc);color:#fff">maximal</span> ${h.maximal.join(', ')}${h.minimal.length === 1 ? ` &nbsp; (least element ${h.minimal[0]})` : ''}${h.maximal.length === 1 ? ` &nbsp; (greatest element ${h.maximal[0]})` : ''}</p><p>${h.total ? '<span class="ok">Every pair is comparable: this is a total order (a chain).</span>' : 'Some pairs are incomparable, so this partial order is not total.'}</p>`;
  };
  el.addEventListener('input', go); go();
}),
W('Hasse diagram of (𝒫(S), ⊆)', 'Example 7.22', el => {
  el.innerHTML = `<div class="row"><label>|S| = <select class="t" id="ps"><option>2</option><option selected>3</option><option>4</option></select></label></div><div id="po"></div>`;
  const go = () => {
    const k = +$('#ps', el).value, S = [...Array(2 ** k).keys()];
    const lab = m => m ? '{' + [...Array(k).keys()].filter(i => m >> i & 1).map(i => i + 1).join(',') + '}' : '∅';
    const h = hasse(S, (a, b) => (a & b) === a, lab);
    $('#po', el).innerHTML = h.svg + `<p>{1} and {2} are incomparable, so ⊆ is a partial but not a total order. Minimal: ∅. Maximal: S itself. The picture is a ${k}-dimensional cube.</p>`;
  };
  $('#ps', el).onchange = go; go();
}),
def('Definition 7.3.3 (Total Order)', '<p>A poset in which every two elements are comparable is a <b>totally ordered</b> (linearly ordered) set, e.g. (ℝ, ≤). Its Hasse diagram is a single chain.</p>'),
def('Definition 7.3.4 (Well-Order)', '<p>A total order (S, ⪯) is a <b>well-order</b> if every nonempty subset has a least element. (ℕ, ≤) is well-ordered; (ℤ, ≤) is not: {m ∈ ℤ | m ≤ 3} has no least element. Every well-order is total, and every total order is partial.</p>')
],
quiz: [
{ q: 'A partial order is', o: ['reflexive, symmetric, transitive', 'reflexive, antisymmetric, transitive', 'irreflexive and transitive', 'total and symmetric'], a: 1, w: 'Definition 7.3.1.' },
{ q: 'In ({2, 3, 6, 12}, |), the maximal element(s) are', o: ['12', '6 and 12', '2 and 3', '2'], a: 0, w: 'Everything divides 12, and 12 divides nothing else in the set.' },
{ q: 'Which poset is total?', o: ['(𝒫({1, 2}), ⊆)', '({1, 2, 3}, |)', '({1, 2, 4, 8}, |)', '(ℤ⁺, |)'], a: 2, w: '1 | 2 | 4 | 8 is a chain, so every pair is comparable.' },
{ q: 'Why is (ℤ, ≤) not well-ordered?', o: ['It is not total', 'Some nonempty subsets have no least element', 'It is not reflexive', 'ℤ is uncountable'], a: 1, w: 'For example the negative integers have no least element.' }
]});
}
