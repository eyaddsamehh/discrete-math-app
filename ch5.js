{
const { sec, def, thm, ex, note, H, P, W, $, $$, esc, on, TF, gcd, isPrime, factor, mod } = D;
const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
const pf = n => { const f = factor(n), c = {}; f.forEach(p => c[p] = (c[p] || 0) + 1); return Object.entries(c).map(([p, e]) => p + (e > 1 ? sup(e) : '')).join(' · '); };
const clampInt = (v, lo, hi, d) => { v = Math.round(+v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };

/* ---------------- 5.1 ---------------- */
sec({ id: '5-1', title: 'Divisibility',
lead: 'Number theory starts with one question: does one integer go into another evenly?',
body: [
def('Definition 5.1.1 (Divisibility)', '<p>For integers m ≠ 0 and n, <b>m divides n</b>, written <span class="m">m | n</span>, iff there is an integer k with <span class="m">n = km</span>. Then m is a <b>divisor</b> (factor) of n and n is a <b>multiple</b> of m. Picture it as jumping from 0 in steps of size m and landing exactly on n.</p>'),
W('Jumping along the number line', 'does m | n?', el => {
  el.innerHTML = `<div class="row"><label class="m">m = <input class="t" type="number" id="dm" value="4" min="1" max="20" style="width:5em"></label><label class="m">n = <input class="t" type="number" id="dn" value="28" min="0" max="60" style="width:5em"></label></div><svg class="cv" id="ds"></svg><p id="dt"></p>`;
  const go = () => {
    const m = clampInt($('#dm', el).value, 1, 20, 4), n = clampInt($('#dn', el).value, 0, 60, 28), svg = $('#ds', el), w = svg.clientWidth || 600, top = Math.max(n, m) + 2, X = v => 16 + v * (w - 32) / top;
    svg.setAttribute('viewBox', `0 0 ${w} 110`); svg.setAttribute('height', 110);
    let s = `<line x1="10" x2="${w - 6}" y1="80" y2="80" stroke="currentColor" stroke-width="2"/>`;
    for (let v = 0; v <= top; v++) s += `<line x1="${X(v)}" x2="${X(v)}" y1="${v % 5 ? 76 : 72}" y2="${v % 5 ? 84 : 88}" stroke="currentColor"/>${v % 5 === 0 ? `<text x="${X(v)}" y="104" text-anchor="middle" font-size="12" fill="var(--mute)">${v}</text>` : ''}`;
    for (let k = 0; (k + 1) * m <= top; k++) s += `<path d="M${X(k * m)} 78 Q ${X(k * m + m / 2)} ${78 - Math.min(60, 12 + m * 3)} ${X((k + 1) * m)} 78" fill="none" stroke="${(k + 1) * m <= n ? 'var(--blue)' : 'var(--line)'}" stroke-width="2.5"/>`;
    s += `<circle cx="${X(n)}" cy="80" r="7" fill="var(--acc)"/><text x="${X(n)}" y="62" text-anchor="middle" font-size="14" font-weight="700" fill="var(--acc)">n</text>`;
    svg.innerHTML = s;
    const q = Math.floor(n / m), r = n % m;
    $('#dt', el).innerHTML = r === 0 ? `<span class="ok">${m} | ${n}</span>: ${q} jumps of ${m} land exactly on ${n}, so ${n} = ${q} · ${m}.` : `<span class="no">${m} ∤ ${n}</span>: ${q} jumps reach ${q * m} and the next overshoots to ${(q + 1) * m}. The leftover is ${r}.`;
  };
  el.addEventListener('input', go); go(); new ResizeObserver(go).observe($('#ds', el));
}),
thm('Lemma 5.1.2', '<p>If m and n are positive integers and m | n, then m ≤ n.</p>'),
thm('Theorem 5.1.3', '<p>For integers a, b, c: (i) if a | b and a | c then a | (b + c); (ii) if a | b then a | bc; (iii) if a | b and b | c then a | c.</p>', '<p>(i) b = ka, c = la, so b + c = (k + l)a. (ii) b = ka, so bc = (kc)a. (iii) b = ka, c = lb = (lk)a. ∎</p>'),
thm('Corollary 5.1.4', '<p>If a | m and a | n, then <span class="m">a | (km + ln)</span> for any integers k, l: a divides every linear combination of m and n.</p>'),
thm('Theorem 5.1.5', '<p>For every positive integer n, <span class="m">3 | (n³ − n)</span>.</p>', '<p>By induction. Base n = 1: 0 = 0·3. Step: (n + 1)³ − (n + 1) = (n³ − n) + 3(n² + n). The first part is divisible by 3 by hypothesis and the second obviously, so by Theorem 5.1.3(i) the sum is too. ∎</p>'),
thm('Theorem 5.1.6 (Division Algorithm)', '<p>Let n ∈ ℤ and m ∈ ℤ⁺. There are <b>unique</b> integers q and r with</p><p class="disp">n = qm + r, &nbsp; 0 ≤ r < m.</p><p>q = n div m is the <b>quotient</b> and r = n mod m the <b>remainder</b>. Note: r is never negative, so −11 div 4 = −3 and −11 mod 4 = 1, since −11 = (−3)·4 + 1.</p>'),
W('Division algorithm', 'n split into q full blocks of size m plus a remainder', el => {
  el.innerHTML = `<div class="row"><label class="m">n = <input class="t" type="number" id="an" value="38" style="width:6em"></label><label class="m">m = <input class="t" type="number" id="am" value="7" min="1" style="width:5em"></label><button class="btn sm" data-p="38,7">38, 7</button><button class="btn sm" data-p="-11,4">−11, 4</button><button class="btn sm" data-p="101,11">101, 11</button></div><div id="ab" style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0"></div><div class="out m" id="at"></div>`;
  on(el, 'click', '[data-p]', b => { const [x, y] = b.dataset.p.split(','); $('#an', el).value = x; $('#am', el).value = y; go(); });
  const go = () => {
    const n = clampInt($('#an', el).value, -200, 400, 38), m = clampInt($('#am', el).value, 1, 50, 7), q = Math.floor(n / m), r = mod(n, m);
    const blocks = Math.abs(q) <= 30 ? [...Array(Math.abs(q))].map((_, i) => `<span style="display:inline-flex;align-items:center;justify-content:center;height:30px;width:${Math.max(26, m * 6)}px;border-radius:5px;background:${q < 0 ? 'var(--bad-soft)' : 'var(--blue)'};color:${q < 0 ? 'var(--bad)' : 'var(--bg)'};font-size:13px;font-weight:600">${q < 0 ? '−' : ''}${m}</span>`).join('') : `<span>${q} blocks</span>`;
    $('#ab', el).innerHTML = blocks + (r ? `<span style="display:inline-flex;align-items:center;justify-content:center;height:30px;width:${Math.max(26, r * 6)}px;border-radius:5px;background:var(--acc);color:#fff;font-size:13px;font-weight:700">${r}</span>` : '');
    $('#at', el).innerHTML = `${n} = (${q}) · ${m} + ${r}, &nbsp; 0 ≤ ${r} < ${m}<br>${n} div ${m} = ${q}, &nbsp; ${n} mod ${m} = ${r}${n < 0 ? '<br><span style="font-family:inherit;font-size:15px">For negative n the quotient rounds down, so that the remainder stays between 0 and m − 1.</span>' : ''}`;
  };
  el.addEventListener('input', go); go();
})
],
quiz: [
{ q: 'Which is true?', o: ['3 | 10', '7 | 0', '0 | 7', '5 | 12'], a: 1, w: '0 = 0·7, so 7 | 0. Divisibility by 0 is not defined (m ≠ 0).' },
{ q: '−17 mod 5 equals', o: ['−2', '2', '3', '−3'], a: 2, w: '−17 = (−4)·5 + 3 with 0 ≤ 3 < 5.' },
{ q: 'If a | b and a | c, then a divides', o: ['b/c', '2b − 3c', 'b + 1', 'bc + 1'], a: 1, w: 'Corollary 5.1.4: a divides every linear combination kb + lc.' },
{ q: '101 div 11 and 101 mod 11 are', o: ['9 and 2', '10 and 1', '9 and 1', '11 and 0'], a: 0, w: '101 = 9·11 + 2.' }
]});

/* ---------------- 5.2 ---------------- */
sec({ id: '5-2', title: 'Congruence',
lead: 'Arithmetic on a clock: numbers that leave the same remainder are treated as the same.',
body: [
def('Definition 5.2.1 (Congruence)', '<p>For m ∈ ℤ⁺, a is <b>congruent to b modulo m</b>, <span class="m">a ≡ b (mod m)</span>, iff <span class="m">m | (a − b)</span>.</p>'),
thm('Theorem 5.2.2', '<p><span class="m">a ≡ b (mod m)</span> if and only if <span class="m">a mod m = b mod m</span>.</p>'),
W('The mod-m clock', 'numbers wrap around; congruent numbers land on the same spot', el => {
  el.innerHTML = `<div class="row"><label>m = <input type="range" id="cm" min="2" max="16" value="12"> <b id="cmv"></b></label><label class="m">a = <input class="t" type="number" id="ca" value="38" style="width:6em"></label><label class="m">b = <input class="t" type="number" id="cb" value="14" style="width:6em"></label></div><div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center"><svg id="cs" viewBox="0 0 260 260" style="width:100%;max-width:280px"></svg><div id="ct" style="flex:1 1 220px"></div></div>`;
  const go = () => {
    const m = +$('#cm', el).value, a = clampInt($('#ca', el).value, -999, 9999, 0), b = clampInt($('#cb', el).value, -999, 9999, 0); $('#cmv', el).textContent = m;
    const ra = mod(a, m), rb = mod(b, m), P2 = k => [130 + 100 * Math.sin(2 * Math.PI * k / m), 130 - 100 * Math.cos(2 * Math.PI * k / m)];
    let s = `<circle cx="130" cy="130" r="100" fill="var(--panel)" stroke="var(--line)" stroke-width="3"/>`;
    for (let k = 0; k < m; k++) { const [x, y] = P2(k); s += `<circle cx="${x}" cy="${y}" r="15" fill="${k === ra && k === rb ? 'var(--good)' : k === ra ? 'var(--blue)' : k === rb ? 'var(--acc)' : 'var(--bg)'}" stroke="currentColor" stroke-width="1.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" fill="${k === ra || k === rb ? '#fff' : 'currentColor'}" font-weight="600">${k}</text>`; }
    const [ax, ay] = P2(ra); s += `<line x1="130" y1="130" x2="${130 + (ax - 130) * .72}" y2="${130 + (ay - 130) * .72}" stroke="var(--blue)" stroke-width="4" stroke-linecap="round"/>`;
    $('#cs', el).innerHTML = s;
    const cong = ra === rb;
    $('#ct', el).innerHTML = `<p class="m">${a} mod ${m} = <b style="color:var(--blue)">${ra}</b><br>${b} mod ${m} = <b style="color:var(--acc)">${rb}</b></p><p>${cong ? `<span class="ok">${a} ≡ ${b} (mod ${m})</span>: both land on ${ra}, and ${m} | ${a} − ${b} = ${a - b}.` : `<span class="no">${a} ≢ ${b} (mod ${m})</span>: they land on different spots, and ${m} ∤ ${a - b}.`}</p>`;
  };
  el.addEventListener('input', go); go();
}),
thm('Lemma 5.2.3', '<p>If <span class="m">a ≡ b</span> and <span class="m">c ≡ d (mod m)</span>, then (i) <span class="m">a + c ≡ b + d</span> and (ii) <span class="m">ac ≡ bd (mod m)</span>.</p>'),
thm('Lemma 5.2.4', '<p><span class="m">(a + b) mod m = ((a mod m) + (b mod m)) mod m</span> and <span class="m">ab mod m = ((a mod m)(b mod m)) mod m</span>. So you may reduce early: 1234 · 5678 mod 10 = (4 · 8) mod 10 = 2.</p>'),
def('ℤ<sub>m</sub> and its arithmetic', '<p><span class="m">ℤ<sub>m</sub> = {0, 1, …, m − 1}</span> with <span class="m">a +<sub>m</sub> b = (a + b) mod m</span> and <span class="m">a ·<sub>m</sub> b = (ab) mod m</span>.</p>'),
thm('Theorem 5.2.5', '<p>In ℤ<sub>m</sub>: closure, commutativity and associativity of +<sub>m</sub> and ·<sub>m</sub>, identities 0 and 1, additive inverses (m − a is the inverse of a ≠ 0), and distributivity all hold.</p>'),
W('Operation tables of ℤ<sub>m</sub>', 'hover a cell; same colour, same value', el => {
  el.innerHTML = `<div class="row"><label>m = <input type="range" id="zm" min="2" max="12" value="6"> <b id="zv"></b></label><button class="btn on" data-o="+">+<sub>m</sub></button><button class="btn" data-o="·">·<sub>m</sub></button></div><div class="scroll" id="zt"></div><p id="zn" style="color:var(--mute);font-size:15px"></p>`;
  let op = '+';
  const go = () => {
    const m = +$('#zm', el).value; $('#zv', el).textContent = m; $$('[data-o]', el).forEach(b => b.classList.toggle('on', b.dataset.o === op));
    const f = (a, b) => op === '+' ? (a + b) % m : (a * b) % m;
    $('#zt', el).innerHTML = `<table class="tt"><tr><th>${op}<sub>${m}</sub></th>${[...Array(m).keys()].map(b => `<th>${b}</th>`).join('')}</tr>${[...Array(m).keys()].map(a => `<tr><th>${a}</th>${[...Array(m).keys()].map(b => { const v = f(a, b); return `<td style="background:hsl(${(v * 360 / m) | 0} 70% 60% / .3)">${v}</td>`; }).join('')}</tr>`).join('')}</table>`;
    const zeroDiv = []; if (op === '·') for (let a = 1; a < m; a++) for (let b = a; b < m; b++) if (a * b % m === 0) zeroDiv.push(`${a}·${b}`);
    $('#zn', el).textContent = op === '+' ? 'Every row is a shift of 0, 1, …, m − 1: each element has an additive inverse (a 0 appears in every row).' : zeroDiv.length ? `Nonzero elements can multiply to 0 here: ${zeroDiv.slice(0, 5).join(', ')}. This never happens when m is prime.` : `m = ${m} is prime: no two nonzero elements multiply to 0, and every nonzero row contains a 1.`;
  };
  on(el, 'click', '[data-o]', b => { op = b.dataset.o; go(); }); el.addEventListener('input', go); go();
})
],
quiz: [
{ q: 'Is <span class="m">17 ≡ 5 (mod 6)</span>?', o: ['Yes, since 6 | 12', 'No, since 17 > 5', 'No, since 6 ∤ 22', 'Only mod 12'], a: 0, w: '17 − 5 = 12 = 2·6.' },
{ q: 'What is (1234 · 5678) mod 10?', o: ['2', '4', '8', '0'], a: 0, w: 'Lemma 5.2.4: reduce first, 4 · 8 = 32, and 32 mod 10 = 2.' },
{ q: 'In ℤ₇, 5 +₇ 4 equals', o: ['9', '2', '1', '20'], a: 1, w: '(5 + 4) mod 7 = 2.' },
{ q: 'Which statement is equivalent to a ≡ b (mod m)?', o: ['a = b', 'a mod m = b mod m', 'a | b', 'm | a + b'], a: 1, w: 'Theorem 5.2.2.' }
]});

/* ---------------- 5.3 ---------------- */
sec({ id: '5-3', title: 'Prime Numbers',
lead: 'Primes are the atoms of the integers: everything else is built from them.',
body: [
def('Definition 5.3.1 (Prime Numbers)', '<p>An integer p > 1 is <b>prime</b> iff its only positive divisors are 1 and p. An integer n > 1 that is not prime is <b>composite</b>. 1 is neither.</p>'),
thm('Lemma 5.3.2', '<p>For n > 1 the following are equivalent: (1) n is composite; (2) some k with 1 < k < n divides n; (3) n = kl for some 1 < k, l < n.</p>'),
thm('Theorem 5.3.3 (Fundamental Theorem of Arithmetic)', '<p>Every integer greater than 1 can be written uniquely as a prime or a product of primes (up to order). Proved in 5.5.</p>'),
thm('Corollary 5.3.4', '<p>Every integer greater than 1 has a prime divisor.</p>'),
thm('Lemma 5.3.5', '<p>If n is composite, then n has a prime divisor <span class="m">p ≤ √n</span>.</p>', '<p>Write n = kl with 1 < k, l < n. If both k, l > √n then kl > n, impossible. So one of them, say k, is ≤ √n, and any prime divisor of k (Corollary 5.3.4) divides n and is ≤ √n. ∎</p>'),
thm('Corollary 5.3.6', '<p>If no prime p ≤ √n divides n (n > 1), then n is prime. Example 5.10: 107 is prime, since √107 ≈ 10.3 and none of 2, 3, 5, 7 divides 107.</p>'),
W('Primality by trial division', 'only primes up to √n need checking', el => {
  el.innerHTML = `<div class="row"><label class="m">n = <input class="t" type="number" id="pn" value="107" min="2" max="1000000" style="width:9em"></label><button class="btn sm" data-n="107">107</button><button class="btn sm" data-n="221">221</button><button class="btn sm" data-n="997">997</button><button class="btn sm" data-n="2047">2047</button></div><div id="po"></div>`;
  on(el, 'click', '[data-n]', b => { $('#pn', el).value = b.dataset.n; go(); });
  const go = () => {
    const n = clampInt($('#pn', el).value, 2, 1e6, 107), r = Math.sqrt(n), ps = []; for (let p = 2; p <= r; p++) if (isPrime(p)) ps.push(p);
    let hit = null; const ch = ps.map(p => { if (hit) return `<span class="chip" style="opacity:.4">${p}</span>`; const d = n % p === 0; if (d) hit = p; return `<span class="chip ${d ? 'n' : 'y'}">${p} ${d ? '| n' : '∤ n'}</span>`; });
    $('#po', el).innerHTML = `<p>√${n} ≈ ${r.toFixed(2)}, so test the ${ps.length} prime${ps.length === 1 ? '' : 's'} up to ${Math.floor(r)}:</p><div class="chips">${ch.join('')}</div><p>${hit ? `<span class="no">${n} is composite</span>: ${hit} | ${n}, and ${n} = ${pf(n)}.` : `<span class="ok">${n} is prime</span> by Corollary 5.3.6.`}</p>`;
  };
  el.addEventListener('input', go); go();
}),
W('Sieve of Eratosthenes', 'cross out the multiples of each prime in turn', el => {
  const N = 120; let crossed = new Map(), step = 0; const primes = [2, 3, 5, 7];
  el.innerHTML = `<div class="row"><button class="btn pri" id="sn">Next prime</button><button class="btn" id="sr">Reset</button><span id="st"></span></div><div id="sg" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:4px;margin-top:8px"></div>`;
  const cols = ['var(--blue)', 'var(--acc)', 'var(--good)', '#9a5bd6'];
  const draw = () => {
    $('#sg', el).innerHTML = [...Array(N - 1)].map((_, i) => { const n = i + 2, c = crossed.get(n), isP = step >= 4 ? !crossed.has(n) : primes.slice(0, step).includes(n); return `<div style="height:36px;display:flex;align-items:center;justify-content:center;border-radius:6px;font-size:14px;font-weight:${isP ? 700 : 400};background:${isP ? 'var(--hi)' : c !== undefined ? 'var(--panel)' : 'var(--bg)'};border:1.5px solid ${c !== undefined ? cols[c] : 'var(--line)'};${c !== undefined ? `color:var(--mute);text-decoration:line-through;text-decoration-color:${cols[c]}` : ''}">${n}</div>`; }).join('');
    $('#st', el).innerHTML = step === 0 ? 'Start with 2.' : step < 4 ? `Crossed out the multiples of ${primes.slice(0, step).join(', ')}.` : `Done: √${N} < 11, so every number left (highlighted) is prime. There are ${N - 1 - crossed.size}.`;
  };
  $('#sn', el).onclick = () => { if (step >= 4) return; const p = primes[step]; for (let k = p * p; k <= N; k += p) if (!crossed.has(k)) crossed.set(k, step); step++; draw(); };
  $('#sr', el).onclick = () => { crossed = new Map(); step = 0; draw(); };
  draw();
}),
thm('Theorem 5.3.7', '<p>There are infinitely many primes.</p>', '<p>Suppose there are only finitely many, p<sub>1</sub>, …, p<sub>n</sub>. Let N = p<sub>1</sub>p<sub>2</sub>⋯p<sub>n</sub> + 1. By Corollary 5.3.4 some p<sub>i</sub> | N. Also p<sub>i</sub> | p<sub>1</sub>⋯p<sub>n</sub>, so p<sub>i</sub> | N − p<sub>1</sub>⋯p<sub>n</sub> = 1. Impossible. ∎</p>'),
W('Euclid\'s construction', 'multiply the first primes and add 1', el => {
  const P = [2, 3, 5, 7, 11, 13, 17]; let R = '';
  for (let k = 1; k <= P.length; k++) { const N = P.slice(0, k).reduce((a, b) => a * b, 1) + 1; R += `<tr><td>${P.slice(0, k).join('·')} + 1</td><td>${N}</td><td>${isPrime(N) ? '<span class="tag y">prime</span>' : pf(N)}</td></tr>`; }
  el.innerHTML = `<div class="scroll"><table class="tt" style="font-family:inherit"><tr><th>N</th><th>value</th><th>factorisation</th></tr>${R}</table></div><p>N is not always prime (30031 = 59 · 509), but its prime factors are always new: none of the listed primes divides N.</p>`;
}),
def('Definition 5.3.8 (Mersenne Prime)', '<p>A Mersenne prime is a prime of the form <span class="m">2<sup>p</sup> − 1</span> with p prime, e.g. 3, 7, 31, 127. Not every such number is prime: 2<sup>11</sup> − 1 = 2047 = 23 · 89.</p>'),
thm('Conjecture 5.3.9 (Twin Prime Conjecture)', '<p>There are infinitely many twin primes (primes p with p + 2 also prime, like 11 and 13). Zhang (2013) proved infinitely many prime pairs differ by less than 70 million; the bound is now 246. It is still open.</p>')
],
quiz: [
{ q: 'To test whether 221 is prime, which primes must you try?', o: ['all primes below 221', 'primes up to 14: 2, 3, 5, 7, 11, 13', 'only 2 and 3', 'primes up to 110'], a: 1, w: '√221 ≈ 14.9. And 13 | 221 = 13·17.' },
{ q: 'Is 1 prime?', o: ['Yes', 'No, primes must be greater than 1', 'Only modulo 2', 'It is composite'], a: 1, w: 'Definition 5.3.1 requires p > 1. 1 is neither prime nor composite.' },
{ q: 'In Euclid\'s proof, N = p₁⋯pₙ + 1 leads to a contradiction because', o: ['N is prime', 'some pᵢ would divide 1', 'N is even', 'N < pₙ'], a: 1, w: 'pᵢ | N and pᵢ | p₁⋯pₙ imply pᵢ | 1.' },
{ q: 'Which is a Mersenne prime?', o: ['15', '31', '63', '2047'], a: 1, w: '31 = 2⁵ − 1 with 5 prime, and 31 is prime. 2047 = 2¹¹ − 1 is composite.' }
]});

/* ---------------- 5.4 ---------------- */
sec({ id: '5-4', title: 'Greatest Common Divisor',
lead: 'Two ways to find gcd(m, n): compare prime factorisations, or run the Euclidean Algorithm.',
body: [
def('Definition 5.4.1 (Greatest Common divisor)', '<p>For integers m, n not both zero, <span class="m">gcd(m, n)</span> is the largest integer d with d | m and d | n.</p>'),
def('Definition 5.4.2 (Coprime Integers)', '<p>m and n are <b>coprime</b> (relatively prime) iff gcd(m, n) = 1.</p>'),
def('Definition 5.4.3 (Least Common Multiple)', '<p>For positive m, n, <span class="m">lcm(m, n)</span> is the smallest positive integer divisible by both.</p>'),
thm('Lemma 5.4.4', '<p>(i) gcd(m, n) ≤ min(m, n). (ii) lcm(m, n) ≤ mn. (iii) If m | n then gcd(m, n) = m. (iv) If m | n then lcm(m, n) = n.</p>'),
thm('Theorem 5.4.5', '<p>If <span class="m">m = p<sub>1</sub><sup>m<sub>1</sub></sup>⋯p<sub>k</sub><sup>m<sub>k</sub></sup></span> and <span class="m">n = p<sub>1</sub><sup>n<sub>1</sub></sup>⋯p<sub>k</sub><sup>n<sub>k</sub></sup></span> (exponents may be 0), then gcd(m, n) = ∏ p<sub>i</sub><sup>min(m<sub>i</sub>, n<sub>i</sub>)</sup> and lcm(m, n) = ∏ p<sub>i</sub><sup>max(m<sub>i</sub>, n<sub>i</sub>)</sup>.</p>'),
thm('Corollary 5.4.6', '<p><span class="m">m · n = gcd(m, n) · lcm(m, n)</span>, because min(a, b) + max(a, b) = a + b.</p>'),
W('gcd and lcm from prime exponents', 'Example 5.14 uses 120 and 500', el => {
  el.innerHTML = `<div class="row"><label class="m">m = <input class="t" type="number" id="gm" value="120" style="width:7em"></label><label class="m">n = <input class="t" type="number" id="gn" value="500" style="width:7em"></label></div><div class="scroll" id="go"></div>`;
  const go = () => {
    const m = clampInt($('#gm', el).value, 1, 1e7, 120), n = clampInt($('#gn', el).value, 1, 1e7, 500);
    const cm = {}, cn = {}; factor(m).forEach(p => cm[p] = (cm[p] || 0) + 1); factor(n).forEach(p => cn[p] = (cn[p] || 0) + 1);
    const ps = [...new Set([...Object.keys(cm), ...Object.keys(cn)])].map(Number).sort((a, b) => a - b);
    let g = 1, l = 1; ps.forEach(p => { g *= p ** Math.min(cm[p] || 0, cn[p] || 0); l *= p ** Math.max(cm[p] || 0, cn[p] || 0); });
    $('#go', el).innerHTML = `<table class="tt"><tr><th>prime</th>${ps.map(p => `<th>${p}</th>`).join('')}</tr><tr><th>exp. in ${m}</th>${ps.map(p => `<td>${cm[p] || 0}</td>`).join('')}</tr><tr><th>exp. in ${n}</th>${ps.map(p => `<td>${cn[p] || 0}</td>`).join('')}</tr><tr><th style="color:var(--blue)">min → gcd</th>${ps.map(p => `<td style="background:var(--blue-soft)">${Math.min(cm[p] || 0, cn[p] || 0)}</td>`).join('')}</tr><tr><th style="color:var(--acc)">max → lcm</th>${ps.map(p => `<td style="background:var(--acc-soft)">${Math.max(cm[p] || 0, cn[p] || 0)}</td>`).join('')}</tr></table><p class="m">${m} = ${m > 1 ? pf(m) : '1'}, &nbsp; ${n} = ${n > 1 ? pf(n) : '1'}<br>gcd = <b>${g}</b>, &nbsp; lcm = <b>${l}</b>, &nbsp; gcd · lcm = ${g * l} = ${m} · ${n} ✓</p>`;
  };
  el.addEventListener('input', go); go();
}),
thm('Lemma 5.4.7', '<p>If <span class="m">n = qm + r</span>, then <span class="m">gcd(n, m) = gcd(m, r)</span>: any common divisor of n and m divides r = n − qm, and any common divisor of m and r divides n = qm + r.</p>'),
P('<p><b>Euclidean Algorithm.</b> To find gcd(a, b): divide, keep the divisor and the remainder, repeat until the remainder is 0. The last nonzero remainder is the gcd (by Lemma 5.4.7, each step keeps the gcd the same).</p>'),
W('Euclidean Algorithm, step by step', 'each step cuts the largest possible squares from a rectangle', el => {
  el.innerHTML = `<div class="row"><label class="m">a = <input class="t" type="number" id="ea" value="252" style="width:7em"></label><label class="m">b = <input class="t" type="number" id="eb" value="198" style="width:7em"></label><button class="btn sm" data-p="665,287">Example 5.15</button><button class="btn sm" data-p="252,198">Example 5.16</button><button class="btn sm" data-p="89,55">Fibonacci pair</button></div><div style="display:flex;gap:18px;flex-wrap:wrap"><div style="flex:1 1 260px" id="et"></div><svg id="es" style="flex:1 1 260px;max-width:360px"></svg></div><div class="out" id="eb2"></div>`;
  on(el, 'click', '[data-p]', b => { const [x, y] = b.dataset.p.split(','); $('#ea', el).value = x; $('#eb', el).value = y; go(); });
  const go = () => {
    let a = clampInt($('#ea', el).value, 1, 1e7, 252), b = clampInt($('#eb', el).value, 1, 1e7, 198); if (b > a) [a, b] = [b, a];
    const steps = []; let x = a, y = b; while (y) { steps.push([x, Math.floor(x / y), y, x % y]); [x, y] = [y, x % y]; }
    const g = x;
    $('#et', el).innerHTML = steps.map(([n, q, m, r], i) => `<div class="step ${r === 0 ? '' : ''}"><span class="m">${n} = ${q} · ${m} + <b style="color:${r ? 'var(--acc)' : 'var(--mute)'}">${r}</b></span></div>`).join('') + `<p><b>gcd(${a}, ${b}) = ${g}</b> after ${steps.length} division${steps.length > 1 ? 's' : ''}.</p>`;
    // rectangle tiling
    const svg = $('#es', el), S = 340 / a, H = b * S; svg.setAttribute('viewBox', `0 0 ${a * S + 4} ${H + 4}`);
    let s = '', X = 0, Y = 0, w = a, h = b, horiz = true, k = 0; const cols = ['var(--blue)', 'var(--acc)', 'var(--good)', '#9a5bd6', '#d69a1b'];
    while (w && h && k < 60) {
      const side = Math.min(w, h), cnt = Math.floor(Math.max(w, h) / side);
      for (let i = 0; i < cnt; i++) s += `<rect x="${(X + (w >= h ? i * side : 0)) * S + 2}" y="${(Y + (w >= h ? 0 : i * side)) * S + 2}" width="${side * S}" height="${side * S}" fill="${cols[k % 5]}" opacity=".55" stroke="var(--bg)" stroke-width="1"/>`;
      if (w >= h) { X += cnt * side; w -= cnt * side; } else { Y += cnt * side; h -= cnt * side; } k++;
    }
    svg.innerHTML = s;
    $('#eb2', el).innerHTML = `The ${a} × ${b} rectangle is tiled by squares; the smallest squares have side <b>${g}</b>, and they tile the whole rectangle. That is the gcd.`;
  };
  el.addEventListener('input', go); go();
}),
thm('Theorem 5.4.8 (Bezout\'s Theorem)', '<p>If m and n are nonzero integers, there are s, t ∈ ℤ with <span class="m">gcd(m, n) = sm + tn</span>.</p>', '<p>Let l be the least positive integer of the form sm + tn. Divide m by l: m = ql + r, 0 ≤ r < l. Then r = m − q(sm + tn) is again a linear combination, so r = 0 by minimality; thus l | m, and likewise l | n. Any common divisor of m, n divides l (Corollary 5.1.4), so l = gcd(m, n). ∎</p>'),
W('Bezout coefficients by working backwards', 'the extended Euclidean Algorithm', el => {
  el.innerHTML = `<div class="row"><label class="m">m = <input class="t" type="number" id="ba" value="252" style="width:7em"></label><label class="m">n = <input class="t" type="number" id="bb" value="198" style="width:7em"></label></div><div class="scroll" id="bo"></div>`;
  const go = () => {
    const m = clampInt($('#ba', el).value, 1, 1e7, 252), n = clampInt($('#bb', el).value, 1, 1e7, 198);
    let [r0, r1, s0, s1, t0, t1] = [m, n, 1, 0, 0, 1]; const R = [[r0, s0, t0, ''], [r1, s1, t1, '']];
    while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; [t0, t1] = [t1, t0 - q * t1]; R.push([r1, s1, t1, q]); }
    $('#bo', el).innerHTML = `<table class="tt"><tr><th>remainder r</th><th>= s·${m} + t·${n}</th><th>q</th></tr>${R.slice(0, -1).map(([r, s, t, q], i) => `<tr class="${i === R.length - 2 ? 'good' : ''}"><td>${r}</td><td>${s}·${m} + (${t})·${n}</td><td>${q}</td></tr>`).join('')}</table><p class="m">gcd(${m}, ${n}) = ${r0} = (${s0})·${m} + (${t0})·${n}</p><p style="color:var(--mute);font-size:15px">Each row = row two above − q · row above, so every remainder stays a linear combination of m and n.</p>`;
  };
  el.addEventListener('input', go); go();
})
],
quiz: [
{ q: 'gcd(120, 500) is', o: ['10', '20', '40', '60'], a: 1, w: '120 = 2³·3·5, 500 = 2²·5³; min exponents give 2²·5 = 20.' },
{ q: 'If gcd(m, n) = 6 and mn = 720, then lcm(m, n) is', o: ['120', '60', '4320', '114'], a: 0, w: 'Corollary 5.4.6: lcm = mn / gcd = 720 / 6 = 120.' },
{ q: 'The Euclidean Algorithm relies on', o: ['gcd(n, m) = gcd(m, n mod m)', 'gcd(n, m) = n − m', 'Fermat\'s Last Theorem', 'gcd(n, m) = lcm(n, m)'], a: 0, w: 'Lemma 5.4.7 with r = n mod m.' },
{ q: 'Bezout says gcd(m, n) can always be written as', o: ['m + n', 'sm + tn for some integers s, t', 'mn', 'm mod n'], a: 1, w: 'Theorem 5.4.8. For example 18 = 4·252 − 5·198.' }
]});

/* ---------------- 5.5 ---------------- */
sec({ id: '5-5', title: 'Fundamental Theorem of Arithmetic',
lead: 'Every integer above 1 factors into primes, and in only one way.',
body: [
thm('Lemma 5.5.1 (Euclid\'s Lemma)', '<p>If p is prime and <span class="m">p | ab</span>, then <span class="m">p | a</span> or <span class="m">p | b</span>.</p>', '<p>Suppose p ∤ a. Then gcd(p, a) = 1, so by Bezout 1 = sp + ta. Multiply by b: b = spb + tab. p divides both terms (p | ab), so p | b. ∎</p>'),
W('Euclid\'s Lemma needs a prime', 'try a composite divisor', el => {
  el.innerHTML = `<div class="row"><label class="m">d = <input class="t" type="number" id="ed" value="6" style="width:5em"></label><label class="m">a = <input class="t" type="number" id="ea" value="4" style="width:5em"></label><label class="m">b = <input class="t" type="number" id="eb" value="9" style="width:5em"></label></div><div class="out" id="eo"></div>`;
  const go = () => {
    const d = clampInt($('#ed', el).value, 2, 1000, 6), a = clampInt($('#ea', el).value, 1, 10000, 4), b = clampInt($('#eb', el).value, 1, 10000, 9);
    const dab = (a * b) % d === 0, da = a % d === 0, db = b % d === 0;
    $('#eo', el).innerHTML = `<span class="m">${d} ${dab ? '|' : '∤'} ${a}·${b} = ${a * b}</span>, &nbsp; <span class="m">${d} ${da ? '|' : '∤'} ${a}</span>, &nbsp; <span class="m">${d} ${db ? '|' : '∤'} ${b}</span><br>${!dab ? 'The hypothesis fails, so the lemma says nothing here.' : da || db ? '<span class="ok">Consistent with the lemma.</span>' : isPrime(d) ? 'impossible' : `<span class="no">${d} divides the product but neither factor.</span> That is only possible because ${d} = ${pf(d)} is not prime: its prime factors split between a and b.`}`;
  };
  el.addEventListener('input', go); go();
}),
thm('Lemma 5.5.2', '<p>If p is prime and <span class="m">p | a<sub>1</sub>a<sub>2</sub>⋯a<sub>n</sub></span>, then p | a<sub>i</sub> for some i (induction on n).</p>'),
thm('Lemma 5.5.3', '<p>If p is prime, then √p is irrational.</p>', '<p>Suppose √p = m/n with gcd(m, n) = 1. Then m² = pn², so p | m², hence p | m by Euclid\'s Lemma: m = pk. Then p²k² = pn², so n² = pk² and p | n. So p divides both m and n, contradicting gcd(m, n) = 1. ∎</p>'),
thm('Theorem 5.5.4 (Fundamental Theorem of Arithmetic)', '<p>Any integer n ≥ 2 can be written uniquely as a prime or a product of primes.</p>', '<p><b>Existence</b> by strong induction: 2 is prime. If n + 1 is prime we are done; otherwise n + 1 = ab with 2 ≤ a, b ≤ n, and by the hypothesis both a and b are products of primes, so n + 1 is too. <b>Uniqueness</b>: if p<sub>1</sub>⋯p<sub>s</sub> = q<sub>1</sub>⋯q<sub>t</sub>, then p<sub>1</sub> divides the right side, so by Lemma 5.5.2 p<sub>1</sub> = q<sub>j</sub> for some j. Cancel and repeat. ∎</p>'),
W('Factor tree', 'split any composite into two factors until only primes remain', el => {
  el.innerHTML = `<div class="row"><label class="m">n = <input class="t" type="number" id="fn" value="360" min="2" max="1000000" style="width:9em"></label><button class="btn sm" id="fr">Split differently</button></div><svg class="cv" id="fs"></svg><p class="m" id="ft"></p>`;
  let rnd = 0;
  const tree = (n, d) => { if (isPrime(n) || d > 8) return { n }; const ds = []; for (let k = 2; k * k <= n; k++) if (n % k === 0) ds.push(k); const k = ds[(rnd + d) % ds.length]; return { n, l: tree(k, d + 1), r: tree(n / k, d + 1) }; };
  const go = () => {
    const n = clampInt($('#fn', el).value, 2, 1e6, 360), t = tree(n, 0), svg = $('#fs', el), w = svg.clientWidth || 520;
    const leaves = x => x.l ? leaves(x.l) + leaves(x.r) : 1, depth = x => x.l ? 1 + Math.max(depth(x.l), depth(x.r)) : 1;
    const L = leaves(t), H = depth(t) * 62 + 10; svg.setAttribute('viewBox', `0 0 ${w} ${H}`); svg.setAttribute('height', H);
    let s = '', i = 0;
    const place = (x, d) => { if (!x.l) { x.x = (i++ + .5) * w / L; } else { place(x.l, d + 1); place(x.r, d + 1); x.x = (x.l.x + x.r.x) / 2; } x.y = 30 + d * 62; };
    place(t, 0);
    const draw = x => { if (x.l) { s += `<line x1="${x.x}" y1="${x.y}" x2="${x.l.x}" y2="${x.l.y}" stroke="var(--line)" stroke-width="2"/><line x1="${x.x}" y1="${x.y}" x2="${x.r.x}" y2="${x.r.y}" stroke="var(--line)" stroke-width="2"/>`; draw(x.l); draw(x.r); } };
    const node = x => { const p = !x.l; s += `<rect x="${x.x - 26}" y="${x.y - 16}" width="52" height="32" rx="${p ? 16 : 6}" fill="${p ? 'var(--acc)' : 'var(--blue-soft)'}" stroke="${p ? 'var(--acc)' : 'var(--blue)'}"/><text x="${x.x}" y="${x.y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="${p ? '#fff' : 'currentColor'}">${x.n}</text>`; if (x.l) { node(x.l); node(x.r); } };
    draw(t); node(t); svg.innerHTML = s;
    $('#ft', el).innerHTML = `${n} = ${pf(n)}<br><span style="font-family:inherit;font-size:15px;color:var(--mute)">Press "Split differently": the tree changes, the primes at the leaves never do. That is uniqueness.</span>`;
  };
  $('#fr', el).onclick = () => { rnd++; go(); };
  el.addEventListener('input', go); go(); new ResizeObserver(go).observe($('#fs', el));
})
],
quiz: [
{ q: 'The prime factorisation of 360 is', o: ['2³ · 3² · 5', '2² · 3³ · 5', '2³ · 45', '6² · 10'], a: 0, w: '360 = 8 · 9 · 5. The other options are not products of primes or have wrong exponents.' },
{ q: 'Euclid\'s Lemma fails for which divisor?', o: ['7', '13', '4', '2'], a: 2, w: '4 | 2·6 = 12 but 4 ∤ 2 and 4 ∤ 6. It holds for primes.' },
{ q: 'Existence in the FTA is proved by', o: ['strong induction', 'the diagonal argument', 'contraposition only', 'the pigeonhole principle'], a: 0, w: 'n + 1 = ab with smaller a, b needs the hypothesis for all smaller numbers.' },
{ q: 'Why is √7 irrational?', o: ['7 is odd', '7 is prime, by Lemma 5.5.3', '7 > 4', 'It is not irrational'], a: 1, w: 'For any prime p, √p is irrational.' }
]});
}
