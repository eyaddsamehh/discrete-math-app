{
const { sec, def, thm, ex, note, H, P, W, $, $$, esc, on, fact } = D;
const big = n => BigInt(n).toLocaleString('en-US');
const nPk = (n, k) => k > n ? 0n : fact(n) / fact(n - k);
const nCk = (n, k) => k > n ? 0n : fact(n) / (fact(n - k) * fact(k));

/* ---------------- 6.1 ---------------- */
sec({ id: '6-1', title: 'Basics of Counting',
lead: 'Count by breaking a job into tasks (multiply) or into separate cases (add).',
body: [
thm('Product Rule', '<p>If a mission breaks into a sequence of two tasks, with m ways to do the first and n ways to do the second (whatever the first choice was), then there are <span class="m">m × n</span> ways to do the mission. It extends to any number of tasks.</p>'),
W('Product Rule as a tree', 'Example 6.1: assign different offices to Radwa and Mourid', el => {
  el.innerHTML = `<div class="row"><label>offices = <input type="range" id="to" min="2" max="6" value="4"> <b id="tv"></b></label></div><svg class="cv" id="ts"></svg><p id="tt"></p>`;
  const go = () => {
    const n = +$('#to', el).value, svg = $('#ts', el), w = svg.clientWidth || 600, leaves = n * (n - 1), H = 200;
    $('#tv', el).textContent = n; svg.setAttribute('viewBox', `0 0 ${w} ${H}`); svg.setAttribute('height', H);
    let s = `<circle cx="${w / 2}" cy="18" r="8" fill="currentColor"/><text x="10" y="80" font-size="13" fill="var(--blue)" font-weight="700">Radwa</text><text x="10" y="170" font-size="13" fill="var(--acc)" font-weight="700">Mourid</text>`;
    let li = 0;
    for (let a = 0; a < n; a++) {
      const xs = [];
      for (let b = 0; b < n; b++) if (b !== a) xs.push([b, 30 + (li++ + .5) * (w - 40) / leaves]);
      const xa = xs.reduce((t, x) => t + x[1], 0) / xs.length;
      s += `<line x1="${w / 2}" y1="18" x2="${xa}" y2="70" stroke="var(--blue)" stroke-width="2"/>`;
      xs.forEach(([b, x]) => s += `<line x1="${xa}" y1="80" x2="${x}" y2="150" stroke="var(--acc)" stroke-width="1.5"/>${leaves <= 30 ? `<text x="${x}" y="172" text-anchor="middle" font-size="12" fill="currentColor">${b + 1}</text>` : `<circle cx="${x}" cy="156" r="3" fill="var(--acc)"/>`}`);
      s += `<circle cx="${xa}" cy="76" r="12" fill="var(--blue)"/><text x="${xa}" y="81" text-anchor="middle" font-size="13" fill="var(--bg)" font-weight="700">${a + 1}</text>`;
    }
    svg.innerHTML = s;
    $('#tt', el).innerHTML = `${n} choices for Radwa, then ${n - 1} for Mourid under each: <b>${n} × ${n - 1} = ${leaves}</b> leaves. With 12 offices: 12 × 11 = 132.`;
  };
  el.addEventListener('input', go); go(); new ResizeObserver(go).observe($('#ts', el));
}),
ex('Examples 6.2 – 6.4', '<ul><li>An uppercase letter followed by a number from 1 to 10: 26 × 10 = 260 words.</li><li>Binary strings of length 5: 2⁵ = 32.</li><li>Egyptian car plates, 3 Arabic letters then 3 digits: 28³ × 10³ = 21 952 000.</li></ul>'),
W('Counting functions (Examples 6.5 – 6.6)', '|A| = m, |B| = n', el => {
  el.innerHTML = `<div class="row"><label>m = <input type="range" id="fm" min="1" max="8" value="3"> <b id="fmv"></b></label><label>n = <input type="range" id="fn" min="1" max="8" value="4"> <b id="fnv"></b></label></div><div class="bars" id="fb"></div>`;
  const go = () => {
    const m = +$('#fm', el).value, n = +$('#fn', el).value; $('#fmv', el).textContent = m; $('#fnv', el).textContent = n;
    const all = BigInt(n) ** BigInt(m), inj = nPk(n, m), bij = m === n ? fact(n) : 0n;
    const mx = Number(all) || 1, W2 = v => Math.max(v ? 1 : 0, Math.log(Number(v) + 1) / Math.log(mx + 1) * 100);
    $('#fb', el).innerHTML = [['all functions', all, `n<sup>m</sup> = ${n}<sup>${m}</sup>`], ['injective', inj, m > n ? 'none, since m > n' : `n(n−1)⋯(n−m+1)`], ['bijective', bij, m === n ? 'n!' : 'none unless m = n']].map(([l, v, f]) => `<div class="r" style="grid-template-columns:7.5em minmax(0,1fr) 10em"><span>${l}</span><span><i style="width:${W2(v)}%"></i></span><span><b>${big(v)}</b> <small style="color:var(--mute)">${f}</small></span></div>`).join('') + '<p style="font-size:14px;color:var(--mute)">Bars on a log scale.</p>';
  };
  el.addEventListener('input', go); go();
}),
thm('Theorem 6.1.1', '<p><span class="m">|A<sub>1</sub> × A<sub>2</sub> × ⋯ × A<sub>n</sub>| = |A<sub>1</sub>| × |A<sub>2</sub>| × ⋯ × |A<sub>n</sub>|</span>: the Product Rule in the language of sets.</p>'),
thm('Sum Rule', '<p>If a task can be done in one of m ways <b>or</b> one of n ways, with no way in common, there are <span class="m">m + n</span> ways.</p>'),
thm('Theorem 6.1.2', '<p>For pairwise disjoint finite sets, <span class="m">|A<sub>1</sub> ∪ ⋯ ∪ A<sub>n</sub>| = |A<sub>1</sub>| + ⋯ + |A<sub>n</sub>|</span>.</p>'),
W('Password count (Example 6.9)', 'length 6 to 8, uppercase letters or digits, at least one digit', el => {
  el.innerHTML = `<div class="row"><label>letters <input class="t" type="number" id="pl" value="26" style="width:5em"></label><label>digits <input class="t" type="number" id="pd" value="10" style="width:5em"></label><label>lengths <input class="t" type="number" id="pa" value="6" style="width:4em"> to <input class="t" type="number" id="pb" value="8" style="width:4em"></label></div><div id="po"></div>`;
  const go = () => {
    const L = Math.max(0, +$('#pl', el).value | 0), Dd = Math.max(0, +$('#pd', el).value | 0), a = Math.max(1, Math.min(16, +$('#pa', el).value | 0)), b = Math.max(a, Math.min(16, +$('#pb', el).value | 0));
    let tot = 0n, rows = '';
    for (let k = a; k <= b; k++) { const all = BigInt(L + Dd) ** BigInt(k), none = BigInt(L) ** BigInt(k); tot += all - none; rows += `<tr><td>N<sub>${k}</sub></td><td>${L + Dd}<sup>${k}</sup> − ${L}<sup>${k}</sup></td><td>${big(all - none)}</td></tr>`; }
    $('#po', el).innerHTML = `<div class="scroll"><table class="tt" style="font-family:inherit"><tr><th>length</th><th>all strings − strings with no digit</th><th>count</th></tr>${rows}<tr class="good"><td colspan="2">Sum Rule: total</td><td><b>${big(tot)}</b></td></tr></table></div><p>"At least one digit" is easier to count as everything minus the strings with no digit at all.</p>`;
  };
  el.addEventListener('input', go); go();
}),
thm('Inclusion-Exclusion Principle', '<p>If a task can be done by choosing from A or from B: <span class="m">|A ∪ B| = |A| + |B| − |A ∩ B|</span>. When A ∩ B = ∅ this is the Sum Rule.</p>'),
W('All 256 binary strings of length 8 (Example 6.10)', 'blue: start with 1; red: end with 00; purple: both', el => {
  el.innerHTML = `<div id="ig" style="display:grid;grid-template-columns:repeat(16,minmax(0,1fr));gap:2px;max-width:560px"></div><p id="it"></p>`;
  let cA = 0, cB = 0, cAB = 0;
  $('#ig', el).innerHTML = [...Array(256).keys()].map(i => { const s = i.toString(2).padStart(8, '0'), a = s[0] === '1', b = s.endsWith('00'); if (a) cA++; if (b) cB++; if (a && b) cAB++; return `<div title="${s}" style="aspect-ratio:1;border-radius:2px;background:${a && b ? '#8a3fd1' : a ? 'var(--blue)' : b ? 'var(--acc)' : 'var(--panel)'}"></div>`; }).join('');
  $('#it', el).innerHTML = `|A| = 2⁷ = ${cA}, |B| = 2⁶ = ${cB}, |A ∩ B| = 2⁵ = ${cAB}. Coloured squares: ${cA} + ${cB} − ${cAB} = <b>${cA + cB - cAB}</b>. Hover a square to see its string.`;
}),
thm('Theorem 6.1.3 (Pigeonhole Principle)', '<p>If n pigeons fly into m pigeonholes and <span class="m">n > m</span>, then at least one pigeonhole has at least two pigeons.</p>'),
thm('Theorem 6.1.4 (Generalised Pigeonhole Principle)', '<p>If n pigeons fly into m pigeonholes, some pigeonhole has at least <span class="m">⌈n/m⌉</span> pigeons.</p>'),
W('Pigeonholes', 'however the pigeons land, some hole gets at least ⌈n/m⌉', el => {
  el.innerHTML = `<div class="row"><label>pigeons n = <input type="range" id="gn" min="1" max="30" value="13"> <b id="gnv"></b></label><label>holes m = <input type="range" id="gm" min="1" max="10" value="4"> <b id="gmv"></b></label><button class="btn pri" id="gr">Throw again</button><button class="btn" id="ge">Spread evenly</button></div><div id="gh" style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;min-height:140px;margin:10px 0"></div><p id="gt"></p>`;
  let mode = 'r';
  const go = () => {
    const n = +$('#gn', el).value, m = +$('#gm', el).value; $('#gnv', el).textContent = n; $('#gmv', el).textContent = m;
    const c = Array(m).fill(0); for (let i = 0; i < n; i++) c[mode === 'e' ? i % m : Math.floor(Math.random() * m)]++;
    const mx = Math.max(...c), need = Math.ceil(n / m);
    $('#gh', el).innerHTML = c.map(k => `<div style="flex:1 1 40px;max-width:70px;text-align:center"><div style="display:flex;flex-direction:column-reverse;align-items:center;gap:3px;min-height:20px">${'<span style="width:22px;height:14px;border-radius:50% 50% 45% 45%;background:var(--blue);display:block"></span>'.repeat(k)}</div><div style="border:2.5px solid ${k === mx ? 'var(--acc)' : 'var(--line)'};border-top:0;height:16px;margin-top:3px;border-radius:0 0 6px 6px"></div><b style="color:${k === mx ? 'var(--acc)' : 'inherit'}">${k}</b></div>`).join('');
    $('#gt', el).innerHTML = `Fullest hole: <b>${mx}</b>. Guaranteed: ⌈${n}/${m}⌉ = <b>${need}</b>. ${mode === 'e' ? 'Even spreading is the best you can do to avoid crowding, and it still reaches the bound.' : 'Throw again: the fullest hole never drops below the bound.'}`;
  };
  $('#gr', el).onclick = () => { mode = 'r'; go(); }; $('#ge', el).onclick = () => { mode = 'e'; go(); }; el.addEventListener('input', go); go();
}),
ex('Pigeonhole examples', '<ul><li>Among 367 people, two share a birthday (366 possible birthdays).</li><li>Among 13 people, at least ⌈13/12⌉ = 2 were born in the same month.</li><li>How many cards from a 52-card deck guarantee 3 of the same suit? Need ⌈n/4⌉ ≥ 3, so n = 9.</li></ul>')
],
quiz: [
{ q: 'How many functions are there from a 3-element set to a 5-element set?', o: ['15', '125', '243', '60'], a: 1, w: 'n^m = 5³ = 125 (Example 6.5).' },
{ q: 'How many of them are injective?', o: ['60', '125', '10', '20'], a: 0, w: '5 · 4 · 3 = 60 (Example 6.6).' },
{ q: 'Binary strings of length 8 that start with 1 or end with 00:', o: ['192', '160', '128', '224'], a: 1, w: '2⁷ + 2⁶ − 2⁵ = 160 (Example 6.10).' },
{ q: 'With 50 pigeons in 7 holes, some hole holds at least', o: ['7', '8', '6', '50'], a: 1, w: '⌈50/7⌉ = ⌈7.14⌉ = 8.' },
{ q: 'The Sum Rule needs the two sets of choices to be', o: ['equal in size', 'disjoint', 'infinite', 'subsets of each other'], a: 1, w: 'Otherwise the common choices are counted twice; use inclusion-exclusion.' }
]});

/* ---------------- 6.2 ---------------- */
sec({ id: '6-2', title: 'Permutations and Combinations',
lead: 'Permutations care about order, combinations do not. Each combination of k objects gives k! permutations.',
body: [
def('Definition 6.2.1 (Permutation)', '<p>A <b>k-permutation</b> of a set A is a sequence of length k of distinct elements of A. Their number, for |A| = n, is</p><p class="disp">ₙP<sub>k</sub> = P(n, k) = n(n − 1)⋯(n − k + 1) = n! / (n − k)!</p>'),
def('Definition 6.2.2 (Combination)', '<p>A <b>k-combination</b> of A is a subset of A with k elements. Their number is written <span class="m">ₙC<sub>k</sub></span>, C(n, k), or (n choose k).</p>'),
thm('Theorem 6.2.3', '<p>For natural numbers n ≥ k:</p><p class="disp">ₙC<sub>k</sub> = n! / ((n − k)! × k!)</p>', '<p>Every k-permutation of A arises by first choosing a k-combination X (ₙC<sub>k</sub> ways) and then ordering X (k! ways). By the Product Rule ₙP<sub>k</sub> = ₙC<sub>k</sub> × k!, so ₙC<sub>k</sub> = ₙP<sub>k</sub> / k!. ∎</p>'),
W('Listing permutations and combinations', 'each row is one combination with all its orderings', el => {
  el.innerHTML = `<div class="row"><label>n = <input type="range" id="cn" min="2" max="6" value="4"> <b id="cnv"></b></label><label>k = <input type="range" id="ck" min="1" max="4" value="3"> <b id="ckv"></b></label></div><div id="co"></div>`;
  const combos = (arr, k) => k === 0 ? [[]] : arr.flatMap((x, i) => combos(arr.slice(i + 1), k - 1).map(c => [x, ...c]));
  const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  const go = () => {
    const n = +$('#cn', el).value; $('#ck', el).max = n; const k = Math.min(+$('#ck', el).value, n); $('#cnv', el).textContent = n; $('#ckv', el).textContent = k;
    const S = 'ABCDEF'.slice(0, n).split(''), C = combos(S, k);
    $('#co', el).innerHTML = `<p>Set {${S.join(', ')}}: <b>${C.length}</b> combinations × <b>${Number(fact(k))}</b> orderings each = <b>${Number(nPk(n, k))}</b> permutations.</p><div style="max-height:340px;overflow:auto">${C.map(c => `<div class="row" style="margin:3px 0;flex-wrap:nowrap"><span class="chip hl" style="flex:none">{${c.join(', ')}}</span><span style="display:flex;gap:4px;flex-wrap:wrap">${perms(c).slice(0, 24).map(p => `<span class="chip" style="font-size:14px">${p.join('')}</span>`).join('')}</span></div>`).join('')}</div>`;
  };
  el.addEventListener('input', go); go();
}),
ex('Examples 6.15 – 6.17', '<ul><li>Orders to visit 4 cities: ₄P₄ = 4! = 24.</li><li>Strings of 4 distinct English letters: P(26, 4) = 26 · 25 · 24 · 23 = 358 800.</li><li>Permutations of A, B, C, D containing the string BC: glue BC into one object, then 3! = 6.</li></ul>'),
ex('Examples 6.20 – 6.21', '<ul><li>Binary strings of length 5 with exactly three 1s: choose the 3 places, ₅C₃ = 10.</li><li>A committee of 3 of 9 mathematicians and 4 of 11 computer scientists: ₉C₃ × ₁₁C₄ = 84 × 330 = 27 720.</li></ul>'),
W('Calculator', 'with the formula written out', el => {
  el.innerHTML = `<div class="row"><label class="m">n = <input class="t" type="number" id="xn" value="26" min="0" max="200" style="width:6em"></label><label class="m">k = <input class="t" type="number" id="xk" value="4" min="0" max="200" style="width:6em"></label></div><div class="cols" id="xo"></div>`;
  const go = () => {
    const n = Math.max(0, Math.min(200, +$('#xn', el).value | 0)), k = Math.max(0, Math.min(200, +$('#xk', el).value | 0));
    $('#xo', el).innerHTML = k > n ? '<div class="out">Need k ≤ n.</div>' : `<div class="out"><b class="m">ₙP<sub>k</sub> = ${n}!/${n - k}!</b><br>${k <= 8 ? [...Array(k)].map((_, i) => n - i).join(' × ') + ' = ' : ''}<b>${big(nPk(n, k))}</b></div><div class="out"><b class="m">ₙC<sub>k</sub> = ${n}!/(${n - k}! × ${k}!)</b><br><b>${big(nCk(n, k))}</b></div><div class="out"><b>Strings with repetition</b> (Ex 6.23 i)<br><span class="m">n<sup>k</sup></span> = <b>${big(BigInt(n) ** BigInt(k))}</b></div>`;
  };
  el.addEventListener('input', go); go();
}),
W('Pascal\'s triangle', 'click an entry: ₙC<sub>k</sub> = ₙ₋₁C<sub>k−1</sub> + ₙ₋₁C<sub>k</sub>', el => {
  let pick = [5, 2];
  el.innerHTML = `<div id="pt" class="scroll" style="text-align:center"></div><p id="pp" class="m" style="text-align:center"></p>`;
  const draw = () => {
    const [pn, pk] = pick; let h = '';
    for (let n = 0; n <= 10; n++) { h += '<div style="white-space:nowrap;margin:2px 0">'; for (let k = 0; k <= n; k++) { const me = n === pn && k === pk, par = n === pn - 1 && (k === pk || k === pk - 1); h += `<button class="btn sm" data-n="${n}" data-k="${k}" style="min-width:44px;margin:1px;padding:0 4px;font-size:14px;${me ? 'background:var(--acc);color:#fff;border-color:var(--acc)' : par ? 'background:var(--blue-soft);border-color:var(--blue)' : ''}">${nCk(n, k)}</button>`; } h += '</div>'; }
    $('#pt', el).innerHTML = h;
    $('#pp', el).innerHTML = pn > 0 && pk > 0 && pk < pn ? `${pn}C${pk} = ${pn - 1}C${pk - 1} + ${pn - 1}C${pk} = ${nCk(pn - 1, pk - 1)} + ${nCk(pn - 1, pk)} = ${nCk(pn, pk)}` : `${pn}C${pk} = ${nCk(pn, pk)} (an edge of the triangle)`;
  };
  on(el, 'click', '[data-n]', b => { pick = [+b.dataset.n, +b.dataset.k]; draw(); }); draw();
}),
note('<span class="lab">Choosing the tool</span><div class="scroll"><table class="tt" style="font-family:inherit;font-size:15px"><tr><th></th><th>order matters</th><th>order does not matter</th></tr><tr><th>no repetition</th><td>ₙP<sub>k</sub> = n!/(n−k)!</td><td>ₙC<sub>k</sub> = n!/((n−k)! k!)</td></tr><tr><th>repetition allowed</th><td>n<sup>k</sup></td><td>(not in this course)</td></tr></table></div>')
],
quiz: [
{ q: 'How many ways can 5 runners finish first, second and third?', o: ['10', '60', '125', '15'], a: 1, w: 'Order matters, no repeats: ₅P₃ = 5·4·3 = 60.' },
{ q: 'How many 3-member groups can be chosen from 5 people?', o: ['10', '60', '15', '20'], a: 0, w: 'Order does not matter: ₅C₃ = 10.' },
{ q: 'Why is ₙP<sub>k</sub> = ₙC<sub>k</sub> × k!?', o: ['Each combination can be ordered in k! ways', 'Because n! = k!', 'By the pigeonhole principle', 'It is not true'], a: 0, w: 'That is the proof of Theorem 6.2.3.' },
{ q: 'How many 4-permutations of {1, …, 7} contain 2? (Example 6.23)', o: ['480', '840', '120', '360'], a: 0, w: '4 places for the 2, then 6·5·4 for the rest: 4·120 = 480.' },
{ q: 'ₙC<sub>k</sub> equals', o: ['ₙC<sub>n−k</sub>', 'ₙP<sub>k</sub>', 'n<sup>k</sup>', 'k!'], a: 0, w: 'Choosing the k to take is the same as choosing the n − k to leave.' }
]});
}
