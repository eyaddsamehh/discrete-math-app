{
const { sec, def, thm, ex, note, H, P, W, $, $$, esc, on } = D;

function plot(svg, pts, opt = {}) {
  const w = svg.clientWidth || 600, h = opt.h || 220, pad = 34;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('height', h);
  const all = pts.flatMap(s => s.v).filter(Number.isFinite);
  let lo = Math.min(0, ...all), hi = Math.max(0, ...all); if (hi === lo) hi = lo + 1;
  const n = Math.max(...pts.map(s => s.v.length)), X = i => pad + (i + .5) * (w - pad - 10) / n, Y = v => h - 22 - (v - lo) / (hi - lo) * (h - 40);
  let g = `<line x1="${pad}" x2="${w - 6}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)" stroke-width="1.5"/>`;
  g += `<text x="${pad - 6}" y="${Y(hi) + 4}" text-anchor="end" font-size="12" fill="var(--mute)">${+hi.toPrecision(4)}</text><text x="${pad - 6}" y="${Y(lo) + 4}" text-anchor="end" font-size="12" fill="var(--mute)">${+lo.toPrecision(4)}</text>`;
  pts.forEach((s, si) => {
    const bw = Math.max(3, (w - pad) / n * (si ? .25 : .55));
    s.v.forEach((v, i) => {
      if (!Number.isFinite(v)) return;
      if (s.line) g += `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${s.c}"/>`;
      else g += `<rect x="${X(i) - bw / 2}" y="${Math.min(Y(v), Y(0))}" width="${bw}" height="${Math.max(1, Math.abs(Y(v) - Y(0)))}" fill="${s.c}" rx="2"/>`;
    });
    if (s.line) g += `<polyline points="${s.v.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}" fill="none" stroke="${s.c}" stroke-width="2"/>`;
  });
  if (opt.labels) opt.labels.forEach((t, i) => { if (n <= 20 || i % 2 === 0) g += `<text x="${X(i)}" y="${h - 6}" text-anchor="middle" font-size="12" fill="var(--mute)">${t}</text>`; });
  svg.innerHTML = g;
}

/* ---------------- 3.1 ---------------- */
const SEQ = {
  'Arithmetic a + nd': { p: ['a', 'd'], d: [2, 3], f: (a, d) => n => a + n * d, s: 0 },
  'Geometric a·rⁿ': { p: ['a', 'r'], d: [1, 2], f: (a, r) => n => a * r ** n, s: 0 },
  'aₙ = n² + 1 (Ex 3.2)': { p: [], f: () => n => n * n + 1, s: 1 },
  'aₙ = aₙ₋₁ + 3, a₀ = 2 (Ex 3.6)': { p: [], rec: [[2], a => a[a.length - 1] + 3], s: 0 },
  'bₙ = bₙ₋₁ − bₙ₋₂ (Ex 3.7)': { p: [], rec: [[3, 5], a => a[a.length - 1] - a[a.length - 2]], s: 0 },
  'Fibonacci (Ex 3.8)': { p: [], rec: [[0, 1], a => a[a.length - 1] + a[a.length - 2]], s: 0 },
  'aₙ = n·aₙ₋₁ (Ex 3.9)': { p: [], rec: [[1], a => (a.length + 1) * a[a.length - 1]], s: 1 },
  'cₙ = (−1)ⁿ (Ex 3.10)': { p: [], f: () => n => (-1) ** n, s: 0 }
};
sec({ id: '3-1', title: 'Sequences and Summations',
lead: 'A sequence is just a function on the natural numbers. Adding up its terms gives a summation.',
body: [
def('Definition 3.1.1 (Sequences)', '<ul><li>A <b>finite sequence</b> of length n is a function f with domain {1, 2, …, n}; we write f(k) = a<sub>k</sub> and list it as (a<sub>1</sub>, …, a<sub>n</sub>).</li><li>An <b>infinite sequence</b> is a function f with domain ℤ<sup>+</sup> (or ℕ), written (a<sub>k</sub>) or (a<sub>1</sub>, a<sub>2</sub>, …). a<sub>k</sub> is the k<sup>th</sup> term.</li></ul>'),
def('Definition 3.1.2 (Arithmetic Progression)', '<p><span class="m">(a, a + d, a + 2d, …)</span>: initial term a, common difference d. As a function f(n) = a + nd.</p>'),
def('Definition 3.1.3 (Geometric Progression)', '<p><span class="m">(a, ar, ar², …)</span>: initial term a, common ratio r. As a function f(n) = arⁿ.</p>'),
P('<p>A sequence can also be defined <b>recursively</b>: initial conditions plus a recurrence relation giving a<sub>n</sub> from earlier terms.</p>'),
W('Sequence explorer', 'blue bars are terms, the red line is the running sum', el => {
  el.innerHTML = `<div class="row"><select class="t" id="sk">${Object.keys(SEQ).map(k => `<option>${k}</option>`).join('')}</select><span id="sp"></span><label>terms <input type="range" id="sn" min="4" max="20" value="10"></label></div><div class="chips" id="sc"></div><svg class="cv" id="sg" style="margin-top:8px"></svg><p id="sf" style="color:var(--mute);font-size:15px"></p>`;
  const sel = $('#sk', el), svg = $('#sg', el);
  const params = () => { const S = SEQ[sel.value]; $('#sp', el).innerHTML = S.p.map((p, i) => `<label class="m">${p} = <input class="t" type="number" step="any" data-p="${i}" value="${S.d[i]}" style="width:5em"></label>`).join(' '); };
  const go = () => {
    const S = SEQ[sel.value], n = +$('#sn', el).value; let v = [];
    if (S.rec) { v = S.rec[0].slice(); while (v.length < n) v.push(S.rec[1](v)); v = v.slice(0, n); }
    else { const ps = $$('[data-p]', el).map(i => +i.value); const f = S.f(...ps); for (let i = 0; i < n; i++) v.push(f(i + S.s)); }
    const sums = v.reduce((a, x) => (a.push((a.length ? a[a.length - 1] : 0) + x), a), []);
    $('#sc', el).innerHTML = v.map((x, i) => `<span class="chip">a<sub>${i + S.s}</sub> = ${+x.toPrecision(8)}</span>`).join('');
    plot(svg, [{ v, c: 'var(--blue)' }, { v: sums, c: 'var(--acc)', line: 1 }], { labels: v.map((_, i) => i + S.s) });
    $('#sf', el).textContent = `Sum of the ${n} terms shown: ${+sums[sums.length - 1].toPrecision(10)}`;
  };
  sel.onchange = () => { params(); go(); }; el.addEventListener('input', go);
  params(); go(); new ResizeObserver(go).observe(svg);
}),
P('<p>The sum <span class="m">a<sub>m</sub> + … + a<sub>n</sub></span> is written <span class="m">∑<sub>k=m</sub><sup>n</sup> a<sub>k</sub></span>: k is the index, m the lower limit and n the upper limit.</p>'),
thm('Lemma 3.1.4', '<p>(i) <span class="m">∑(a<sub>k</sub> + b<sub>k</sub>) = ∑a<sub>k</sub> + ∑b<sub>k</sub></span> &nbsp; (ii) <span class="m">∑c·a<sub>k</sub> = c·∑a<sub>k</sub></span> (sums from k = 1 to n).</p>'),
thm('Theorem 3.1.5', '<p class="disp">∑<sub>k=1</sub><sup>n</sup> k = 1 + 2 + … + n = n(n + 1)/2</p>', '<p>Write S = 1 + 2 + … + n and also S = n + (n − 1) + … + 1. Adding term by term, each of the n pairs sums to n + 1, so 2S = n(n + 1). The picture below is this proof.</p>'),
W('Gauss\' pairing picture', 'two staircases make an n × (n + 1) rectangle', el => {
  el.innerHTML = `<div class="row"><label>n = <input type="range" id="gn" min="2" max="14" value="6"> <b id="gv"></b></label><button class="btn" id="gm">Add the mirrored copy</button></div><svg class="cv" id="gs"></svg><p id="gt"></p>`;
  let mir = false;
  const draw = () => {
    const n = +$('#gn', el).value, svg = $('#gs', el), w = svg.clientWidth || 500, c = Math.min(30, (w - 20) / (n + 1)), h = n * c + 10;
    $('#gv', el).textContent = n; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('height', h);
    let g = '';
    for (let r = 0; r < n; r++) {
      for (let k = 0; k <= r; k++) g += `<rect x="${5 + k * c}" y="${5 + r * c}" width="${c - 2}" height="${c - 2}" rx="3" fill="var(--blue)"/>`;
      if (mir) for (let k = r + 1; k <= n; k++) g += `<rect x="${5 + k * c}" y="${5 + r * c}" width="${c - 2}" height="${c - 2}" rx="3" fill="var(--acc)"/>`;
    }
    svg.innerHTML = g;
    $('#gt', el).innerHTML = mir ? `Two copies fill ${n} rows of ${n + 1} squares: 2S = ${n}·${n + 1} = ${n * (n + 1)}, so S = ${n * (n + 1) / 2}.` : `Row k has k squares, so the blue staircase has 1 + 2 + … + ${n} squares.`;
    $('#gm', el).textContent = mir ? 'Remove the copy' : 'Add the mirrored copy';
  };
  $('#gm', el).onclick = () => { mir = !mir; draw(); }; el.addEventListener('input', draw); draw(); new ResizeObserver(draw).observe($('#gs', el));
}),
thm('Theorem 3.1.6', '<p>For r ≠ 1: <span class="m">∑<sub>k=0</sub><sup>n</sup> ar<sup>k</sup> = a(r<sup>n+1</sup> − 1)/(r − 1)</span>.</p>', '<p>Let S = ∑ar<sup>k</sup>. Then rS = ∑ar<sup>k+1</sup>, and rS − S = ar<sup>n+1</sup> − a (everything else cancels). Divide by r − 1. ∎</p>'),
thm('Lemma 3.1.7 (Summation Formulas)', '<p class="m">(i) ∑k = n(n + 1)/2 &nbsp;&nbsp; (ii) ∑k² = n(n + 1)(2n + 1)/6 &nbsp;&nbsp; (iii) ∑k³ = n²(n + 1)²/4 &nbsp;&nbsp; (iv) ∑<sub>k=0</sub><sup>n</sup> ar<sup>k</sup> = a(r<sup>n+1</sup> − 1)/(r − 1)</p>'),
W('Formula checker', 'add the terms one by one and compare with the closed form', el => {
  const F = [['∑ k', k => k, n => n * (n + 1) / 2, 'n(n+1)/2'], ['∑ k²', k => k * k, n => n * (n + 1) * (2 * n + 1) / 6, 'n(n+1)(2n+1)/6'], ['∑ k³', k => k ** 3, n => (n * (n + 1) / 2) ** 2, 'n²(n+1)²/4'], ['∑ 2ᵏ (k=0..n)', k => 2 ** k, n => 2 ** (n + 1) - 1, '2ⁿ⁺¹ − 1', 0], ['∑ (2k − 1)', k => 2 * k - 1, n => n * n, 'n²']];
  el.innerHTML = `<div class="row"><label>n = <input type="range" id="fn" min="1" max="25" value="10"> <b id="fv"></b></label></div><div class="scroll" id="fo"></div>`;
  const go = () => {
    const n = +$('#fn', el).value; $('#fv', el).textContent = n;
    $('#fo', el).innerHTML = `<table class="tt" style="font-family:inherit"><tr><th>sum</th><th>adding terms</th><th>formula</th><th>value</th><th></th></tr>${F.map(([l, t, f, fs, lo = 1]) => { let s = 0, terms = []; for (let k = lo; k <= n; k++) { s += t(k); terms.push(t(k)); } return `<tr><td class="m">${l}</td><td style="max-width:260px;overflow:hidden;text-overflow:ellipsis">${terms.slice(0, 6).join(' + ')}${terms.length > 6 ? ' + …' : ''} = ${s}</td><td class="m">${fs}</td><td>${f(n)}</td><td>${s === f(n) ? '<span class="tag y">match</span>' : '<span class="tag n">differ</span>'}</td></tr>`; }).join('')}</table>`;
  };
  el.addEventListener('input', go); go();
})
],
quiz: [
{ q: 'The 10th term a₁₀ of the arithmetic progression with a = 2 and d = 3 (a₀ = 2) is', o: ['29', '32', '30', '35'], a: 1, w: 'aₙ = a + nd = 2 + 10·3 = 32.' },
{ q: '1 + 2 + … + 100 equals', o: ['5000', '5050', '10100', '4950'], a: 1, w: 'n(n+1)/2 = 100·101/2 = 5050.' },
{ q: 'The Fibonacci term f₇ (with f₀ = 0, f₁ = 1) is', o: ['8', '13', '21', '11'], a: 1, w: '0, 1, 1, 2, 3, 5, 8, 13: f₇ = 13.' },
{ q: '∑<sub>k=0</sub><sup>4</sup> 3·2<sup>k</sup> equals', o: ['93', '48', '96', '45'], a: 0, w: 'a(rⁿ⁺¹ − 1)/(r − 1) = 3(2⁵ − 1)/1 = 93.' }
]});

/* ---------------- 3.2 ---------------- */
sec({ id: '3-2', title: 'Mathematical Induction',
lead: 'To climb an infinite ladder: get on the first rung, and know that from any rung you can reach the next.',
body: [
thm('Theorem 3.2.1 (Principle of Mathematical Induction)', '<p>To show every natural number has property P, i.e. <span class="m">∀n P(n)</span>:</p><ol><li><b>Base Case:</b> show P(0) is true.</li><li><b>Induction Step:</b> show <span class="m">∀n ∈ ℕ (P(n) → P(n + 1))</span>. Assume P(n) (the <b>induction hypothesis</b>) for an arbitrary n and prove P(n + 1).</li></ol><p>If the claim starts at some b, the base case is P(b).</p>'),
W('Dominoes', 'both steps are needed; remove one and see what fails', el => {
  let base = true, gap = -1, t = 0, timer = null;
  el.innerHTML = `<div class="row"><button class="btn" id="db">Base case</button><button class="btn" id="dg">Induction step</button><button class="btn pri" id="dp">Push</button></div><svg class="cv" id="ds" viewBox="0 0 720 150"></svg><p id="dt"></p>`;
  const N = 14;
  const draw = () => {
    $('#db', el).textContent = base ? 'Base case: P(0) holds' : 'Base case: missing'; $('#db', el).className = 'btn ' + (base ? 'on' : '');
    $('#dg', el).textContent = gap < 0 ? 'Induction step: holds for all n' : `Induction step: fails at n = ${gap}`; $('#dg', el).className = 'btn ' + (gap < 0 ? 'on' : '');
    let g = '<line x1="0" x2="720" y1="120" y2="120" stroke="var(--line)" stroke-width="3"/>';
    for (let i = 0; i < N; i++) {
      const x = 30 + i * 49, fallen = base && i < t && (gap < 0 || i <= gap);
      const rot = fallen ? 62 : 0, wide = gap === i - 1 ? 38 : 0;
      g += `<g transform="translate(${x + wide},120) rotate(${rot})"><rect x="-6" y="-80" width="12" height="80" rx="3" fill="${fallen ? 'var(--acc)' : 'var(--blue)'}"/></g><text x="${x + wide}" y="142" text-anchor="middle" font-size="13" fill="var(--mute)">${i}</text>`;
    }
    $('#ds', el).innerHTML = g;
    const all = base && gap < 0;
    $('#dt', el).innerHTML = t === 0 ? 'Domino n falls means P(n) is proved.' : !base ? '<span class="no">Without the base case nothing starts falling, even though every domino would knock over the next.</span>' : gap >= 0 ? `<span class="no">P(0), …, P(${gap}) fall, but the chain breaks after ${gap}: the step P(${gap}) → P(${gap + 1}) was not proved.</span>` : (t >= N ? '<span class="ok">Every domino falls: ∀n P(n).</span>' : '');
  };
  const run = () => { clearInterval(timer); t = 0; timer = setInterval(() => { t++; draw(); if (t > N) clearInterval(timer); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 140); };
  $('#db', el).onclick = () => { base = !base; t = 0; draw(); };
  $('#dg', el).onclick = () => { gap = gap < 0 ? 5 : -1; t = 0; draw(); };
  $('#dp', el).onclick = run; draw();
}),
thm('Theorem 3.2.2', '<p>For every natural number n, <span class="m">∑<sub>k=0</sub><sup>n</sup> 2<sup>k</sup> = 2<sup>n+1</sup> − 1</span>.</p>', '<p><b>Base case</b> n = 0: 2⁰ = 1 = 2¹ − 1. <b>Induction step</b>: assume ∑<sub>k=0</sub><sup>n</sup> 2<sup>k</sup> = 2<sup>n+1</sup> − 1. Then ∑<sub>k=0</sub><sup>n+1</sup> 2<sup>k</sup> = (2<sup>n+1</sup> − 1) + 2<sup>n+1</sup> = 2·2<sup>n+1</sup> − 1 = 2<sup>n+2</sup> − 1, which is P(n + 1). ∎</p>'),
thm('Theorem 3.2.3', '<p><span class="m">∑<sub>k=1</sub><sup>n</sup> k = n(n + 1)/2</span> for every positive integer n.</p>', '<p>Base n = 1: 1 = 1·2/2. Step: n(n+1)/2 + (n + 1) = (n + 1)(n + 2)/2. ∎</p>'),
thm('Theorem 3.2.4', '<p><span class="m">∑<sub>k=1</sub><sup>n</sup> (2k − 1) = n²</span>: the sum of the first n odd numbers is a perfect square.</p>', '<p>Base n = 1: 1 = 1². Step: assume 1 + 3 + … + (2n − 1) = n². Adding the next odd number 2(n + 1) − 1 = 2n + 1 gives n² + 2n + 1 = (n + 1)². ∎</p>'),
W('Induction step, seen', 'Theorem 3.2.4: each new odd number is an L that grows n² into (n + 1)²', el => {
  el.innerHTML = `<div class="row"><button class="btn" id="om">−</button><b id="ov" style="min-width:5em;text-align:center"></b><button class="btn pri" id="op">Add the next odd number</button></div><svg class="cv" id="os"></svg><p id="ot" class="m"></p>`;
  let n = 3;
  const draw = () => {
    const svg = $('#os', el), w = Math.min(svg.clientWidth || 400, 420), c = Math.min(34, (w - 10) / n);
    svg.setAttribute('viewBox', `0 0 ${w} ${n * c + 10}`); svg.setAttribute('height', n * c + 10);
    let g = ''; const col = ['var(--blue)', 'var(--acc)'];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const layer = Math.max(i, j); g += `<rect x="${5 + j * c}" y="${5 + i * c}" width="${c - 2}" height="${c - 2}" rx="3" fill="${layer === n - 1 ? col[1] : col[0]}" opacity="${layer === n - 1 ? 1 : .35 + .65 * (layer + 1) / n}"/>`; }
    svg.innerHTML = g; $('#ov', el).textContent = `n = ${n}`;
    $('#ot', el).innerHTML = [...Array(n)].map((_, k) => 2 * k + 1).join(' + ') + ` = ${n * n} = ${n}²<br><span style="font-family:inherit;font-size:15px">The red L has ${2 * n - 1} = 2·${n} − 1 squares: P(${n - 1}) plus one more odd number gives P(${n}).</span>`;
  };
  $('#op', el).onclick = () => { n = Math.min(12, n + 1); draw(); }; $('#om', el).onclick = () => { n = Math.max(1, n - 1); draw(); }; draw();
}),
thm('Theorem 3.2.5', '<p>For r ≠ 1 and all n ∈ ℕ, <span class="m">∑<sub>k=0</sub><sup>n</sup> ar<sup>k</sup> = a(r<sup>n+1</sup> − 1)/(r − 1)</span> (proved again, by induction).</p>'),
thm('Theorem 3.2.6', '<p>For every integer n ≥ 4, <span class="m">2<sup>n</sup> < n!</span>.</p>', '<p>Base n = 4: 16 < 24. Step: assume 2<sup>n</sup> < n! with n ≥ 4. Then 2<sup>n+1</sup> = 2·2<sup>n</sup> < 2·n! < (n + 1)·n! = (n + 1)!, since 2 < n + 1. ∎</p>'),
W('Where does 2ⁿ < n! start?', 'the base case matters', el => {
  el.innerHTML = `<div class="bars" id="fb"></div><p style="font-size:15px;color:var(--mute)">Bar lengths are on a log scale. Red is n!, blue is 2ⁿ.</p>`;
  const R = []; for (let n = 0; n <= 10; n++) { const a = 2 ** n, b = Number(D.fact(n)); R.push(`<div class="r" style="grid-template-columns:2.5em minmax(0,1fr) 9em"><span>n=${n}</span><span><i style="width:${(Math.log(a + 1) / Math.log(4e6)) * 100}%"></i><i class="a" style="width:${(Math.log(b + 1) / Math.log(4e6)) * 100}%;margin-top:2px"></i></span><span>${a} ${a < b ? '<' : '≥'} ${b} ${a < b ? '<span class="tag y">✓</span>' : ''}</span></div>`); }
  $('#fb', el).innerHTML = R.join('');
}),
thm('Theorem 3.2.7', '<p>For all n ∈ ℕ, <span class="m">1/1 + 1/2 + 1/3 + … + 1/2<sup>n</sup> ≥ 1 + n/2</span>. (The harmonic series grows without bound.)</p>'),
thm('Theorem 3.2.8', '<p class="disp">(P(0) ∧ ∀n (P(n) → P(n + 1))) ⟺ ∀n P(n)</p><p>Why induction works: if some n failed, the set {n ∈ ℕ | ¬P(n)} would be nonempty and by the <b>well-ordering axiom</b> have a least element m. Then m ≠ 0 and P(m − 1) holds, so P(m) holds: contradiction.</p>'),
note('<span class="lab">Template for an induction proof</span><ol><li>Let P(n) be the statement "…".</li><li><b>Base Case:</b> verify P(b) by direct computation.</li><li><b>Induction Step:</b> choose an arbitrary n ≥ b and assume P(n). Write out P(n + 1). Rewrite its left side so that the expression of P(n) appears, use the hypothesis, and simplify to the right side of P(n + 1).</li><li>By induction, P(n) holds for all n ≥ b.</li></ol>')
],
quiz: [
{ q: 'In the induction step you assume', o: ['P(n + 1) and prove P(n)', 'P(n) and prove P(n + 1)', '∀n P(n)', 'P(0) only'], a: 1, w: 'The induction hypothesis is P(n) for an arbitrary n; the goal is P(n + 1).' },
{ q: 'What is the correct base case for Theorem 3.2.6 (2ⁿ < n!)?', o: ['n = 0', 'n = 1', 'n = 4', 'n = 3'], a: 2, w: 'The inequality is false for n = 0, 1, 2, 3 and first holds at n = 4.' },
{ q: 'Induction is justified by', o: ['the well-ordering axiom', 'Modus Tollens alone', 'Fermat\'s Last Theorem', 'De Morgan\'s laws'], a: 0, w: 'Theorem 3.2.8 uses that every nonempty subset of ℕ has a least element.' },
{ q: 'If you prove P(n) → P(n + 1) for all n but never check a base case, you have proved', o: ['∀n P(n)', 'nothing about any specific n', 'P(0)', '∃n P(n)'], a: 1, w: 'With no starting domino nothing falls. Example: "n = n + 1" satisfies the step vacuously.' }
]});

/* ---------------- 3.3 ---------------- */
sec({ id: '3-3', title: 'Strong Induction',
lead: 'Sometimes P(n + 1) needs more than the step just before it. Strong induction lets you assume all of them.',
body: [
thm('Strong Induction', '<ol><li><b>Base Case:</b> show P(0).</li><li><b>Induction Step:</b> show <span class="m">∀n ∈ ℕ ((P(0) ∧ P(1) ∧ … ∧ P(n)) → P(n + 1))</span>.</li></ol><p>Every ordinary induction proof is also a strong induction proof, since the hypothesis P(n) is included.</p>'),
thm('Theorem 3.3.1', '<p>Let a<sub>0</sub> = 1, a<sub>1</sub> = 3 and <span class="m">a<sub>n</sub> = 2a<sub>n−1</sub> + a<sub>n−2</sub></span> for n ≥ 2. Then a<sub>n</sub> is odd for every n ∈ ℕ.</p>', '<p>P(n): "a<sub>n</sub> is odd". Base cases: a<sub>0</sub> = 1 and a<sub>1</sub> = 3 are odd (two are needed, because the recurrence reaches back two steps). Step: let n ≥ 1 and assume a<sub>0</sub>, …, a<sub>n</sub> are odd. Then a<sub>n+1</sub> = 2a<sub>n</sub> + a<sub>n−1</sub> is even + odd, which is odd. ∎</p>'),
W('Recurrence and parity', 'each term reaches back two steps', el => {
  const a = [1n, 3n]; while (a.length < 14) a.push(2n * a[a.length - 1] + a[a.length - 2]);
  el.innerHTML = `<div class="scroll"><table class="tt" style="font-family:inherit"><tr><th>n</th>${a.map((_, i) => `<td>${i}</td>`).join('')}</tr><tr><th>aₙ</th>${a.map(x => `<td>${x}</td>`).join('')}</tr><tr><th>parity</th>${a.map(x => `<td style="background:var(--acc-soft)">odd</td>`).join('')}</tr></table></div><p>2·(anything) is even; adding the odd a<sub>n−2</sub> keeps the result odd. That needs P(n − 1), not just P(n).</p>`;
}),
thm('Theorem 3.3.2', '<p>For any n ≥ 12 there are a, b ∈ ℕ with <span class="m">n = 4a + 5b</span>. (Every amount from 12 up can be paid with stamps worth 4 and 5.)</p>', '<p>P(n): "∃a ∃b (n = 4a + 5b)". Base cases: 12 = 4·3, 13 = 4·2 + 5·1, 14 = 4·1 + 5·2, 15 = 5·3. Step: let n ≥ 15 and assume P(12), …, P(n). Then n + 1 − 4 = n − 3 ≥ 12, so by hypothesis n − 3 = 4a + 5b, and n + 1 = 4(a + 1) + 5b. ∎</p>'),
W('Stamps of 4 and 5', 'strong induction reaches back four steps', el => {
  el.innerHTML = `<div class="row"><label>up to n = <input type="range" id="sn" min="16" max="40" value="26"></label></div><div id="so"></div>`;
  const rep = n => { for (let b = 0; 5 * b <= n; b++) if ((n - 5 * b) % 4 === 0) return [(n - 5 * b) / 4, b]; return null; };
  const go = () => {
    const N = +$('#sn', el).value; let h = '';
    for (let n = 8; n <= N; n++) {
      const r = rep(n), isBase = n >= 12 && n <= 15;
      h += `<div class="r" style="display:grid;grid-template-columns:3em minmax(0,1fr) 12em;gap:8px;align-items:center;margin:3px 0"><b>${n}</b><span style="display:flex;gap:3px;flex-wrap:wrap">${r ? '<span class="chip" style="background:var(--blue-soft)">4</span>'.repeat(r[0]) + '<span class="chip" style="background:var(--acc-soft)">5</span>'.repeat(r[1]) : '<span style="color:var(--bad)">impossible</span>'}</span><span style="font-size:14px;color:var(--mute)">${n < 12 ? (r ? 'works, but not part of the claim' : 'fails: why we start at 12') : isBase ? 'base case' : `from ${n - 4} plus one 4`}</span></div>`;
    }
    $('#so', el).innerHTML = h;
  };
  el.addEventListener('input', go); go();
})
],
quiz: [
{ q: 'Strong induction differs from ordinary induction in that the hypothesis is', o: ['P(n + 1)', 'P(0) ∧ P(1) ∧ … ∧ P(n)', 'only P(0)', '∃n P(n)'], a: 1, w: 'You may assume every earlier case, not just the one before.' },
{ q: 'Why does Theorem 3.3.2 need four base cases (12, 13, 14, 15)?', o: ['Because 4 + 5 = 9', 'The step uses P(n − 3), which reaches back four from n + 1', 'Because 11 cannot be written', 'It does not need them'], a: 1, w: 'The step builds n + 1 from (n + 1) − 4, so the first four values must be checked directly.' },
{ q: 'Which amount cannot be made with 4s and 5s?', o: ['13', '11', '20', '17'], a: 1, w: '11 is not 4a + 5b for natural a, b; 13 = 4 + 4 + 5, 17 = 4 + 4 + 4 + 5.' }
]});
}
