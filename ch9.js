{
const { sec, def, thm, ex, note, H, P, W, $, $$, esc, on } = D;
const mat = (M, opt = {}) => `<table class="tt" style="${opt.style || ''}">${opt.title ? `<caption style="font-family:var(--m);padding:2px">${opt.title}</caption>` : ''}${M.map((r, i) => `<tr>${r.map((v, j) => `<td ${opt.attr ? opt.attr(i, j) : ''} style="min-width:38px;height:36px;${opt.cell ? opt.cell(i, j, v) : ''}">${opt.fmt ? opt.fmt(v, i, j) : v}</td>`).join('')}</tr>`).join('')}</table>`;
const mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)));
const bmul = (A, B) => A.map(r => B[0].map((_, j) => r.some((a, k) => a && B[k][j]) ? 1 : 0));
const T = A => A[0].map((_, j) => A.map(r => r[j]));
const rnd = (m, n, lo, hi) => [...Array(m)].map(() => [...Array(n)].map(() => lo + Math.floor(Math.random() * (hi - lo + 1))));

/* ---------------- 9.1 ---------------- */
sec({ id: '9-1', title: 'Real Matrices',
lead: 'A matrix is a rectangle of numbers. The interesting operation is multiplication: rows meet columns.',
body: [
def('Definition 9.1.1 (Matrix)', '<p>An <b>m × n matrix</b> A = [a<sub>ij</sub>] has m rows and n columns; a<sub>ij</sub> is the entry in row i, column j. It is <b>square</b> of order n if m = n.</p>'),
def('Definition 9.1.2 (Equality of Matrices)', '<p>A = B iff they have the same dimension and a<sub>ij</sub> = b<sub>ij</sub> for all i, j.</p>'),
P('<p><b>Sum:</b> for A, B of the same dimension, A + B = [a<sub>ij</sub> + b<sub>ij</sub>]. <b>Scalar multiple:</b> cA = [c·a<sub>ij</sub>]. <b>Product:</b> if A is m × k and B is k × n, then AB is the m × n matrix with</p><p class="disp">(AB)<sub>ij</sub> = a<sub>i1</sub>b<sub>1j</sub> + a<sub>i2</sub>b<sub>2j</sub> + ⋯ + a<sub>ik</sub>b<sub>kj</sub></p><p>row i of A times column j of B. AB is undefined unless the number of columns of A equals the number of rows of B.</p>'),
W('Matrix multiplication, one entry at a time', 'click any entry of AB, or press Step', el => {
  let A = [[1, 2, 0], [3, -1, 4]], B = [[2, 1], [0, 3], [-1, 2]], pick = [0, 0];
  el.innerHTML = `<div class="row"><button class="btn pri" id="ms">Step</button><button class="btn" id="mr">Random 2×3 · 3×2</button><button class="btn" id="mq">Random 3×3 · 3×3</button><button class="btn" id="mc">Swap to BA</button></div><div id="mo" style="display:flex;gap:16px;flex-wrap:wrap;align-items:center"></div><div class="out m" id="mt"></div>`;
  const draw = () => {
    const C = mul(A, B), [i, j] = pick;
    $('#mo', el).innerHTML = `<div><b>A</b> (${A.length}×${A[0].length})${mat(A, { cell: (r) => r === i ? 'background:var(--blue-soft);font-weight:700' : '' })}</div><b style="font-size:24px">·</b><div><b>B</b> (${B.length}×${B[0].length})${mat(B, { cell: (r, c) => c === j ? 'background:var(--acc-soft);font-weight:700' : '' })}</div><b style="font-size:24px">=</b><div><b>AB</b> (${C.length}×${C[0].length})${mat(C, { attr: (r, c) => `data-r="${r}" data-c="${c}" class="click" tabindex="0"`, cell: (r, c) => r === i && c === j ? 'background:var(--hi);outline:2px solid var(--acc);font-weight:700' : '' })}</div>`;
    $('#mt', el).innerHTML = `(AB)<sub>${i + 1}${j + 1}</sub> = ${A[i].map((a, k) => `(${a})(${B[k][j]})`).join(' + ')} = <b>${C[i][j]}</b>`;
  };
  on(el, 'click', '[data-r]', c => { pick = [+c.dataset.r, +c.dataset.c]; draw(); });
  $('#ms', el).onclick = () => { const C0 = B[0].length; let [i, j] = pick; j++; if (j >= C0) { j = 0; i = (i + 1) % A.length; } pick = [i, j]; draw(); };
  $('#mr', el).onclick = () => { A = rnd(2, 3, -3, 5); B = rnd(3, 2, -3, 5); pick = [0, 0]; draw(); };
  $('#mq', el).onclick = () => { A = rnd(3, 3, -2, 4); B = rnd(3, 3, -2, 4); pick = [0, 0]; draw(); };
  $('#mc', el).onclick = () => { [A, B] = [B, A]; pick = [0, 0]; draw(); };
  draw();
}),
note('<span class="lab">AB ≠ BA</span><p>Press "Swap to BA" above. For a 2×3 times 3×2 the products are even different sizes (2×2 versus 3×3). For square matrices they usually still differ: matrix multiplication is <b>not commutative</b>.</p>'),
thm('Theorem 9.1.3', '<p>For A, B, C of the same dimension: (i) A + B = B + A; (ii) (A + B) + C = A + (B + C); (iii) A + 0 = A.</p>'),
thm('Theorem 9.1.4', '<p>For suitable dimensions: (i) (AB)C = A(BC); (ii) A(B + C) = AB + AC; (iii) (B + C)A = BA + CA.</p>'),
def('Definition 9.1.5 (Identity Matrix)', '<p>I<sub>n</sub> is the n × n matrix with 1 on the main diagonal and 0 elsewhere.</p>'),
thm('Lemma 9.1.6', '<p>If A is m × n then AI<sub>n</sub> = A and I<sub>m</sub>A = A.</p>'),
def('Definition 9.1.7 (Power of a Matrix)', '<p>For square A: A<sup>0</sup> = I<sub>n</sub> and A<sup>k+1</sup> = A<sup>k</sup>A.</p>'),
thm('Theorem 9.1.8', '<p>A<sup>m</sup>A<sup>k</sup> = A<sup>m+k</sup> and (A<sup>m</sup>)<sup>k</sup> = A<sup>mk</sup> (proved by induction on k).</p>'),
W('Powers of a matrix', 'the Fibonacci matrix is a nice surprise', el => {
  const pre = { 'Fibonacci [[1,1],[1,0]]': [[1, 1], [1, 0]], 'rotation by 90°': [[0, -1], [1, 0]], '[[2,1],[0,1]]': [[2, 1], [0, 1]], 'I₂': [[1, 0], [0, 1]] };
  el.innerHTML = `<div class="row"><select class="t" id="pp">${Object.keys(pre).map(k => `<option>${k}</option>`).join('')}</select><label>k = <input type="range" id="pk" min="0" max="12" value="5"> <b id="pv"></b></label></div><div id="po" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"></div>`;
  const go = () => {
    const A = pre[$('#pp', el).value], k = +$('#pk', el).value; $('#pv', el).textContent = k;
    let P2 = [[1, 0], [0, 1]]; for (let i = 0; i < k; i++) P2 = mul(P2, A);
    $('#po', el).innerHTML = `<div class="m">A =</div>${mat(A)}<div class="m">A<sup>${k}</sup> =</div>${mat(P2)}<p style="flex:1 1 200px">${$('#pp', el).value.startsWith('Fib') ? `The entries are Fibonacci numbers f<sub>${k + 1}</sub>, f<sub>${k}</sub>, f<sub>${k - 1 < 0 ? '−1' : k - 1}</sub>.` : $('#pp', el).value.startsWith('rot') ? 'Four quarter turns bring you back: A⁴ = I₂.' : k === 0 ? 'A⁰ = I by definition.' : ''}</p>`;
  };
  el.addEventListener('input', go); el.addEventListener('change', go); go();
}),
def('Definition 9.1.9 (Matrix Transpose)', '<p>The transpose of an m × n matrix A is the n × m matrix A<sup>T</sup> with (A<sup>T</sup>)<sub>ij</sub> = a<sub>ji</sub>: rows become columns.</p>'),
def('Definition 9.1.10 (Symmetric Matrix)', '<p>A square matrix is <b>symmetric</b> iff A = A<sup>T</sup>: the main diagonal is a mirror.</p>'),
thm('Theorem 9.1.11', '<p>(i) (A<sup>T</sup>)<sup>T</sup> = A; (ii) (A + B)<sup>T</sup> = A<sup>T</sup> + B<sup>T</sup>; (iii) <span class="m">(AB)<sup>T</sup> = B<sup>T</sup>A<sup>T</sup></span> (note the order flips).</p>'),
W('Transpose', 'flip across the main diagonal', el => {
  let A = [[1, 2, 3], [4, 5, 6]];
  el.innerHTML = `<div class="row"><button class="btn" id="tr">Random 2×3</button><button class="btn" id="ts">Random symmetric 3×3</button></div><div id="to" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"></div>`;
  const hue = v => `background:hsl(${(v * 47) % 360} 70% 60% / .3)`;
  const go = () => { const B = T(A), sym = A.length === A[0].length && A.every((r, i) => r.every((v, j) => v === A[j][i])); $('#to', el).innerHTML = `<div class="m">A =</div>${mat(A, { cell: (i, j, v) => hue(v) })}<div class="m">A<sup>T</sup> =</div>${mat(B, { cell: (i, j, v) => hue(v) })}<p>${sym ? '<span class="ok">A = Aᵀ: symmetric.</span>' : A.length === A[0].length ? 'Square but not symmetric.' : `A is ${A.length}×${A[0].length}, Aᵀ is ${B.length}×${B[0].length}.`} Same colour, same number: entry (i, j) moved to (j, i).</p>`; };
  $('#tr', el).onclick = () => { A = rnd(2, 3, 0, 9); go(); };
  $('#ts', el).onclick = () => { const R = rnd(3, 3, 0, 9); A = R.map((r, i) => r.map((v, j) => j < i ? R[j][i] : v)); go(); };
  go();
})
],
quiz: [
{ q: 'If A is 2 × 3 and B is 3 × 4, then AB is', o: ['3 × 3', '2 × 4', '4 × 2', 'undefined'], a: 1, w: 'm × k times k × n gives m × n.' },
{ q: 'For A = [[1, 2], [3, 4]] and B = [[0, 1], [1, 0]], the (1,1) entry of AB is', o: ['0', '2', '1', '3'], a: 1, w: 'Row 1 of A times column 1 of B: 1·0 + 2·1 = 2.' },
{ q: '(AB)ᵀ equals', o: ['AᵀBᵀ', 'BᵀAᵀ', 'BA', 'AB'], a: 1, w: 'Theorem 9.1.11(iii): the order reverses.' },
{ q: 'Which is always true for square matrices of the same order?', o: ['AB = BA', 'A(BC) = (AB)C', 'A² = 2A', 'A + B = AB'], a: 1, w: 'Multiplication is associative (Theorem 9.1.4) but not commutative.' }
]});

/* ---------------- 9.2 ---------------- */
sec({ id: '9-2', title: 'Boolean Matrices',
lead: 'Matrices of 0s and 1s, where + becomes "or" and × becomes "and".',
body: [
def('Definition 9.2.1 (Boolean Matrix)', '<p>A <b>Boolean matrix</b> has every entry 0 or 1. The <b>meet</b> x ∧ y and <b>join</b> x ∨ y on {0, 1} are AND and OR (1 = T, 0 = F).</p><p>For m × n Boolean A, B: the <b>join</b> A ∨ B = [a<sub>ij</sub> ∨ b<sub>ij</sub>] and the <b>meet</b> A ∧ B = [a<sub>ij</sub> ∧ b<sub>ij</sub>], entry by entry.</p>'),
def('Definition 9.2.2 (Boolean Product)', '<p>For an m × k Boolean A and a k × n Boolean B, the <b>Boolean product</b> A ⊙ B is the m × n matrix with</p><p class="disp">(A ⊙ B)<sub>ij</sub> = (a<sub>i1</sub> ∧ b<sub>1j</sub>) ∨ (a<sub>i2</sub> ∧ b<sub>2j</sub>) ∨ ⋯ ∨ (a<sub>ik</sub> ∧ b<sub>kj</sub>)</p><p>Like the ordinary product with × → ∧ and + → ∨. The entry is 1 exactly when some k has a<sub>ik</sub> = 1 and b<sub>kj</sub> = 1.</p>'),
W('Boolean matrix calculator', 'click entries of A and B to flip them', el => {
  let A = [[1, 0, 1], [0, 1, 0], [1, 1, 0]], B = [[0, 1, 0], [1, 0, 1], [0, 0, 1]], op = '⊙', pick = [0, 0];
  el.innerHTML = `<div class="row">${['∨', '∧', '⊙'].map(o => `<button class="btn sym" data-o="${o}">${o}</button>`).join('')}<button class="btn sm" id="br">Random</button></div><div id="bo" style="display:flex;gap:14px;flex-wrap:wrap;align-items:center"></div><div class="out m" id="bt"></div>`;
  const draw = () => {
    $$('[data-o]', el).forEach(b => b.classList.toggle('on', b.dataset.o === op));
    const C = op === '⊙' ? bmul(A, B) : A.map((r, i) => r.map((v, j) => op === '∨' ? (v | B[i][j]) : (v & B[i][j])));
    const [i, j] = pick;
    const bc = (v, hl) => `${hl}background:${v ? 'var(--blue)' : 'var(--bg)'};color:${v ? 'var(--bg)' : 'var(--mute)'};cursor:pointer`;
    $('#bo', el).innerHTML = `<div><b>A</b>${mat(A, { attr: (r, c) => `data-m="A" data-r="${r}" data-c="${c}"`, cell: (r, c, v) => bc(v, op === '⊙' && r === i ? 'outline:2px solid var(--acc);outline-offset:-2px;' : op !== '⊙' && r === i && c === j ? 'outline:2px solid var(--acc);outline-offset:-2px;' : '') })}</div><b style="font-size:24px">${op}</b><div><b>B</b>${mat(B, { attr: (r, c) => `data-m="B" data-r="${r}" data-c="${c}"`, cell: (r, c, v) => bc(v, op === '⊙' && c === j ? 'outline:2px solid var(--acc);outline-offset:-2px;' : op !== '⊙' && r === i && c === j ? 'outline:2px solid var(--acc);outline-offset:-2px;' : '') })}</div><b style="font-size:24px">=</b><div><b>result</b>${mat(C, { attr: (r, c) => `data-m="C" data-r="${r}" data-c="${c}"`, cell: (r, c, v) => `background:${v ? 'var(--acc)' : 'var(--bg)'};color:${v ? '#fff' : 'var(--mute)'};cursor:pointer;${r === i && c === j ? 'outline:3px solid var(--ink);outline-offset:-3px' : ''}` })}</div>`;
    $('#bt', el).innerHTML = op === '⊙' ? `(A ⊙ B)<sub>${i + 1}${j + 1}</sub> = ${A[i].map((a, k) => `(${a} ∧ ${B[k][j]})`).join(' ∨ ')} = ${A[i].map((a, k) => a & B[k][j]).join(' ∨ ')} = <b>${C[i][j]}</b>` : `(A ${op} B)<sub>${i + 1}${j + 1}</sub> = ${A[i][j]} ${op} ${B[i][j]} = <b>${C[i][j]}</b>`;
  };
  on(el, 'click', '[data-m]', c => { const r = +c.dataset.r, k = +c.dataset.c; if (c.dataset.m === 'A') A[r][k] ^= 1; else if (c.dataset.m === 'B') B[r][k] ^= 1; pick = [r, k]; draw(); });
  on(el, 'click', '[data-o]', b => { op = b.dataset.o; draw(); });
  $('#br', el).onclick = () => { A = rnd(3, 3, 0, 1); B = rnd(3, 3, 0, 1); draw(); };
  draw();
}),
def('Definition 9.2.3 (Boolean Power)', '<p>For a square Boolean A: A<sup>[0]</sup> = I<sub>n</sub> and A<sup>[k+1]</sup> = A<sup>[k]</sup> ⊙ A.</p>')
],
quiz: [
{ q: '(1 ∧ 0) ∨ (1 ∧ 1) ∨ (0 ∧ 1) equals', o: ['0', '1', '2', '3'], a: 1, w: 'One of the meets is 1, so the join is 1. Boolean sums never exceed 1.' },
{ q: 'The join A ∨ B of two Boolean matrices is computed', o: ['row times column', 'entry by entry with OR', 'entry by entry with AND', 'by transposing'], a: 1, w: 'Join and meet are entrywise; only ⊙ is row-times-column.' },
{ q: '(A ⊙ B)<sub>ij</sub> = 1 exactly when', o: ['row i of A is all 1', 'some k has a<sub>ik</sub> = b<sub>kj</sub> = 1', 'a<sub>ij</sub> = b<sub>ij</sub>', 'column j of B is all 1'], a: 1, w: 'An OR of ANDs is 1 iff at least one AND is 1.' }
]});

/* ---------------- 9.3 ---------------- */
sec({ id: '9-3', title: 'Relations and Boolean Matrices',
lead: 'A relation on a finite set is a Boolean matrix, and composing relations is the Boolean product.',
body: [
P('<p>A relation R from A = {a<sub>1</sub>, …, a<sub>m</sub>} to B = {b<sub>1</sub>, …, b<sub>n</sub>} is represented by the m × n Boolean matrix M<sub>R</sub> with entry 1 in position (i, j) iff a<sub>i</sub> R b<sub>j</sub>. (You already used these in the Relation lab of 7.1.)</p>'),
def('Definition 9.3.1 (Composition of Relations)', '<p>For R ⊆ A × B and S ⊆ B × C, the composition <span class="m">S ∘ R = {(a, c) ∈ A × C | ∃b ∈ B (aRb ∧ bSc)}</span>: a reaches c through some middle element b.</p>'),
thm('Lemma 9.3.4', '<p><span class="m">M<sub>S∘R</sub> = M<sub>R</sub> ⊙ M<sub>S</sub></span> (note the order: R first).</p>'),
W('Composition as paths and as a product', 'click cells of M_R and M_S', el => {
  let R = [[1, 0, 1], [0, 1, 0], [0, 0, 1]], S = [[0, 1, 0], [1, 0, 0], [0, 1, 1]];
  const A = ['1', '2', '3'], B = ['a', 'b', 'c'], C = ['x', 'y', 'z'];
  el.innerHTML = `<div id="co" style="display:flex;gap:14px;flex-wrap:wrap;align-items:center"></div><div id="cp"></div>`;
  const draw = () => {
    const M = bmul(R, S), y = i => 40 + i * 70;
    let s = `<defs><marker id="cmh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--mute)"/></marker></defs>`;
    R.forEach((r, i) => r.forEach((v, j) => { if (v) s += `<line x1="62" y1="${y(i)}" x2="226" y2="${y(j)}" stroke="var(--blue)" stroke-width="2.5" marker-end="url(#cmh)"/>`; }));
    S.forEach((r, i) => r.forEach((v, j) => { if (v) s += `<line x1="262" y1="${y(i)}" x2="426" y2="${y(j)}" stroke="var(--acc)" stroke-width="2.5" marker-end="url(#cmh)"/>`; }));
    const nd = (x, yy, t) => `<circle cx="${x}" cy="${yy}" r="17" fill="var(--bg)" stroke="currentColor" stroke-width="2"/><text x="${x}" y="${yy + 6}" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor">${t}</text>`;
    A.forEach((t, i) => s += nd(45, y(i), t)); B.forEach((t, i) => s += nd(245, y(i), t)); C.forEach((t, i) => s += nd(445, y(i), t));
    const bc = v => `background:${v ? 'var(--blue)' : 'var(--bg)'};color:${v ? 'var(--bg)' : 'var(--mute)'};cursor:pointer`;
    $('#co', el).innerHTML = `<svg viewBox="0 0 490 210" style="flex:1 1 320px;max-width:480px">${s}</svg><div><b>M<sub>R</sub></b>${mat(R, { attr: (i, j) => `data-m="R" data-r="${i}" data-c="${j}"`, cell: (i, j, v) => bc(v) })}</div><b style="font-size:22px">⊙</b><div><b>M<sub>S</sub></b>${mat(S, { attr: (i, j) => `data-m="S" data-r="${i}" data-c="${j}"`, cell: (i, j, v) => bc(v).replace('var(--blue)', 'var(--acc)') })}</div><b style="font-size:22px">=</b><div><b>M<sub>S∘R</sub></b>${mat(M, { cell: (i, j, v) => `background:${v ? 'var(--good)' : 'var(--bg)'};color:${v ? '#fff' : 'var(--mute)'}` })}</div>`;
    const pairs = []; A.forEach((a, i) => C.forEach((c, k) => { const via = B.filter((_, j) => R[i][j] && S[j][k]); if (via.length) pairs.push(`(${a}, ${c}) via ${via.join(', ')}`); }));
    $('#cp', el).innerHTML = `<p>S ∘ R = {${pairs.map(p => p.split(' via ')[0]).join(', ')}}</p><p style="font-size:15px;color:var(--mute)">${pairs.join('; ') || 'No two-step paths.'}</p>`;
  };
  on(el, 'click', '[data-m]', c => { (c.dataset.m === 'R' ? R : S)[+c.dataset.r][+c.dataset.c] ^= 1; draw(); });
  draw();
}),
def('Definition 9.3.2 (Power of a Relation)', '<p>For R on A: R<sup>1</sup> = R and R<sup>n+1</sup> = R<sup>n</sup> ∘ R. So a R<sup>n</sup> b iff there is a path of length n from a to b in the digraph of R.</p>'),
thm('Corollary 9.3.5', '<p><span class="m">M<sub>R<sup>n</sup></sub> = M<sub>R</sub><sup>[n]</sup></span>, the n<sup>th</sup> Boolean power.</p>'),
thm('Theorem 9.3.3', '<p>A relation R on A is transitive if and only if <span class="m">R<sup>n</sup> ⊆ R</span> for every n ∈ ℤ⁺.</p>'),
W('Powers of a relation and transitivity', 'click M_R; new pairs in Rⁿ that are not in R break transitivity', el => {
  let R = [[0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [0, 0, 0, 0]];
  const L = ['1', '2', '3', '4'];
  el.innerHTML = `<div class="row"><button class="btn sm" data-p="chain">path 1→2→3→4</button><button class="btn sm" data-p="lt">&lt; on {1,…,4}</button><button class="btn sm" data-p="cyc">cycle</button><button class="btn sm" data-p="rnd">random</button><button class="btn sm" id="cl">Make transitive (add Rⁿ)</button></div><div id="po" style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start"></div><p id="pt"></p>`;
  const P0 = { chain: () => [[0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [0, 0, 0, 0]], lt: () => L.map((_, i) => L.map((_, j) => i < j ? 1 : 0)), cyc: () => [[0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [1, 0, 0, 0]], rnd: () => rnd(4, 4, 0, 1).map(r => r.map(v => Math.random() < .3 ? 1 : 0)) };
  const draw = () => {
    const pw = [R]; for (let k = 1; k < 4; k++) pw.push(bmul(pw[k - 1], R));
    const extra = pw.map(P2 => P2.map((r, i) => r.map((v, j) => v && !R[i][j])));
    const trans = extra.every(E => E.every(r => r.every(v => !v)));
    $('#po', el).innerHTML = `<div>${D.digraph(R, L, { id: 'pow' })}</div>` + pw.map((P2, k) => `<div><b>M<sub>R</sub><sup>[${k + 1}]</sup></b>${mat(P2, { attr: (i, j) => k === 0 ? `data-r="${i}" data-c="${j}"` : '', cell: (i, j, v) => `background:${!v ? 'var(--bg)' : extra[k][i][j] ? 'var(--bad)' : 'var(--blue)'};color:${v ? '#fff' : 'var(--mute)'};${k === 0 ? 'cursor:pointer' : ''}` })}</div>`).join('');
    $('#pt', el).innerHTML = trans ? '<span class="ok">Every Rⁿ ⊆ R, so R is transitive (Theorem 9.3.3).</span>' : `<span class="no">Red entries are pairs reachable by a longer path but missing from R, so R is not transitive.</span> For a 4-element set the powers up to R⁴ are enough to see this.`;
  };
  on(el, 'click', '[data-r]', c => { R[+c.dataset.r][+c.dataset.c] ^= 1; draw(); });
  on(el, 'click', '[data-p]', b => { R = P0[b.dataset.p](); draw(); });
  $('#cl', el).onclick = () => { let P2 = R; for (let k = 1; k < 4; k++) { P2 = bmul(P2, R); R = R.map((r, i) => r.map((v, j) => v | P2[i][j])); } draw(); };
  draw();
}),
note('<span class="lab">Course complete</span><p>That is the last section of the notes. Go back to the <a href="#home">course map</a> to see which lessons still have an empty dot, and use the search box to jump to any definition or theorem by its number.</p>')
],
quiz: [
{ q: 'If M<sub>R</sub> and M<sub>S</sub> represent R ⊆ A × B and S ⊆ B × C, then M<sub>S∘R</sub> is', o: ['M<sub>S</sub> ⊙ M<sub>R</sub>', 'M<sub>R</sub> ⊙ M<sub>S</sub>', 'M<sub>R</sub> ∨ M<sub>S</sub>', 'M<sub>R</sub> ∧ M<sub>S</sub>'], a: 1, w: 'Lemma 9.3.4: R comes first, matching the order of the path a → b → c.' },
{ q: 'a R² b means', o: ['aRb twice', 'there is c with aRc and cRb', 'bRa', 'a = b'], a: 1, w: 'R² = R ∘ R: a path of length 2.' },
{ q: 'R is transitive if and only if', o: ['R² = ∅', 'Rⁿ ⊆ R for every n ≥ 1', 'R is symmetric', 'M_R is symmetric'], a: 1, w: 'Theorem 9.3.3.' }
]});
}
