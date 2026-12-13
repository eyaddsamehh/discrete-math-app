{
const { sec, def, thm, ex, note, H, P, W, $, $$, esc, on } = D;

function circ(n, r = 120, cx = 200, cy = 160, rot = 0) { return [...Array(n)].map((_, i) => [cx + r * Math.sin(2 * Math.PI * i / n + rot), cy - r * Math.cos(2 * Math.PI * i / n + rot)]); }
const NAMES = 'abcdefghijklmnopqrstuvwxyz';
const PRESETS = {
  'Bowtie (Ex 8.1)': () => ({ V: [[80, 70], [80, 250], [200, 160], [320, 70], [320, 250]], E: [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [3, 4]] }),
  'Example 8.2': () => ({ V: [[70, 80], [170, 60], [290, 80], [350, 200], [220, 180], [110, 210], [330, 290]], E: [[0, 1], [0, 5], [1, 2], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5], [4, 5]] }),
  'Petersen': () => { const o = circ(5, 130), i = circ(5, 60); return { V: [...o, ...i], E: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9], [5, 7], [7, 9], [9, 6], [6, 8], [8, 5]] }; },
  'K5': () => ({ V: circ(5), E: [...Array(5).keys()].flatMap(i => [...Array(5).keys()].filter(j => j > i).map(j => [i, j])) }),
  'C6': () => ({ V: circ(6), E: [...Array(6).keys()].map(i => [i, (i + 1) % 6]) }),
  'C5': () => ({ V: circ(5), E: [...Array(5).keys()].map(i => [i, (i + 1) % 5]) }),
  'K3,3': () => ({ V: [[100, 60], [100, 160], [100, 260], [300, 60], [300, 160], [300, 260]], E: [0, 1, 2].flatMap(i => [3, 4, 5].map(j => [i, j])) }),
  'Empty': () => ({ V: [], E: [] })
};
function bip(n, E) {
  const adj = [...Array(n)].map(() => []); E.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
  const col = Array(n).fill(-1), par = Array(n).fill(-1), dep = Array(n).fill(0);
  for (let s = 0; s < n; s++) {
    if (col[s] >= 0) continue; col[s] = 0; const q = [s];
    while (q.length) {
      const u = q.shift();
      for (const v of adj[u]) {
        if (col[v] < 0) { col[v] = 1 - col[u]; par[v] = u; dep[v] = dep[u] + 1; q.push(v); }
        else if (col[v] === col[u]) {
          let a = u, b = v; const pa = [a], pb = [b];
          while (a !== b) { if (dep[a] >= dep[b]) { a = par[a]; pa.push(a); } else { b = par[b]; pb.push(b); } }
          const cyc = [...pa, ...pb.slice(0, -1).reverse()];
          return { ok: false, cyc };
        }
      }
    }
  }
  return { ok: true, col };
}

sec({ id: '8-1', title: 'Graphs',
lead: 'Dots and lines: the simplest structure for "who is connected to whom".',
body: [
def('Definition 8.1.1 (Graph)', '<p>A <b>graph</b> G = (V, E) is a set V of <b>vertices</b> and a set E of <b>edges</b>, each edge being a set {u, v} of exactly two distinct vertices. So graphs here are undirected with no loops: E is an irreflexive, symmetric relation on V.</p><p>The <b>order</b> of G is |V| and the <b>size</b> is |E|.</p>'),
note('<span class="lab">Terminology</span><ul><li>uv denotes {u, v}. If uv ∈ E, u and v are <b>adjacent</b> (neighbours) and are the <b>end vertices</b> of the edge, which is <b>incident</b> with each.</li><li>The <b>neighbourhood</b> N(v) = {w ∈ V | vw ∈ E}.</li><li>The <b>degree</b> deg(v) = |N(v)|, the number of incident edges. Δ(G) and δ(G) are the maximum and minimum degrees.</li><li>The <b>degree sequence</b> lists all degrees in decreasing order.</li></ul>'),
W('Graph editor', 'choose a tool, then click on the canvas; drag vertices in Move mode', el => {
  let G = PRESETS['Example 8.2'](), mode = 'edge', sel = null, drag = null;
  el.innerHTML = `<div class="row">${Object.keys(PRESETS).map(k => `<button class="btn sm" data-p="${k}">${k}</button>`).join('')}</div><div class="row">${[['vertex', 'Add vertex'], ['edge', 'Add / remove edge'], ['move', 'Move'], ['del', 'Delete vertex']].map(([k, t]) => `<button class="btn sm" data-m="${k}">${t}</button>`).join('')}<label style="margin-left:auto"><input type="checkbox" id="gb" checked> show bipartite check</label></div><svg class="cv" id="gs" viewBox="0 0 400 320" style="border:1px solid var(--line);border-radius:12px;background:var(--panel);max-width:640px;touch-action:none"></svg><div class="cols" id="gi" style="margin-top:10px"></div>`;
  const svg = $('#gs', el);
  const pt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 400 / r.width, (e.clientY - r.top) * 320 / r.height]; };
  const hit = ([x, y]) => G.V.findIndex(([a, b]) => Math.hypot(a - x, b - y) < 20);
  const draw = () => {
    $$('[data-m]', el).forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    const n = G.V.length, deg = G.V.map((_, i) => G.E.filter(e => e.includes(i)).length), B = bip(n, G.E), showB = $('#gb', el).checked;
    const cyc = !B.ok && showB ? B.cyc : [], inCyc = (u, v) => cyc.some((x, i) => { const y = cyc[(i + 1) % cyc.length]; return (x === u && y === v) || (x === v && y === u); });
    let s = '';
    G.E.forEach(([u, v]) => { const c = inCyc(u, v); s += `<line x1="${G.V[u][0]}" y1="${G.V[u][1]}" x2="${G.V[v][0]}" y2="${G.V[v][1]}" stroke="${c ? 'var(--bad)' : 'var(--ink)'}" stroke-width="${c ? 4 : 2.2}" opacity="${c ? 1 : .7}"/>`; });
    G.V.forEach(([x, y], i) => { const fill = showB && B.ok && n ? (B.col[i] ? 'var(--acc)' : 'var(--blue)') : 'var(--bg)'; s += `<circle cx="${x}" cy="${y}" r="15" fill="${fill}" stroke="${sel === i ? 'var(--acc)' : 'var(--ink)'}" stroke-width="${sel === i ? 4 : 2}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="${fill === 'var(--bg)' ? 'var(--ink)' : '#fff'}" pointer-events="none">${NAMES[i]}</text><text x="${x + 18}" y="${y - 14}" font-size="12" fill="var(--mute)" pointer-events="none">${deg[i]}</text>`; });
    svg.innerHTML = s;
    const sum = deg.reduce((a, b) => a + b, 0), seq = deg.slice().sort((a, b) => b - a);
    $('#gi', el).innerHTML = `<div class="out">Order |V| = <b>${n}</b>, size |E| = <b>${G.E.length}</b><br>Degree sequence: ${seq.join(', ') || '—'}<br>Δ(G) = ${n ? Math.max(...deg) : '—'}, δ(G) = ${n ? Math.min(...deg) : '—'}</div><div class="out"><b>Handshaking</b><br>∑ deg(v) = ${deg.join(' + ') || 0} = <b>${sum}</b> = 2 · ${G.E.length} ✓<br>Odd-degree vertices: ${deg.filter(d => d % 2).length} (always even)</div><div class="out"><b>Bipartite?</b> ${!n ? '—' : B.ok ? `<span class="tag y">yes</span><br>X = {${G.V.map((_, i) => i).filter(i => !B.col[i]).map(i => NAMES[i]).join(', ')}} (blue), Y = {${G.V.map((_, i) => i).filter(i => B.col[i]).map(i => NAMES[i]).join(', ')}} (red)` : `<span class="tag n">no</span><br>Odd cycle ${cyc.map(i => NAMES[i]).join(' – ')} – ${NAMES[cyc[0]]} of length ${cyc.length} (red edges), so by Theorem 8.1.6 no split works.`}</div>` + (sel !== null && G.V[sel] ? `<div class="out">N(${NAMES[sel]}) = {${G.E.filter(e => e.includes(sel)).map(e => NAMES[e[0] === sel ? e[1] : e[0]]).join(', ')}}</div>` : '');
  };
  svg.addEventListener('pointerdown', e => {
    const p = pt(e), h = hit(p);
    if (mode === 'vertex' && h < 0 && G.V.length < 26) { G.V.push(p); }
    else if (mode === 'edge' && h >= 0) {
      if (sel === null) sel = h; else if (sel === h) sel = null; else { const k = G.E.findIndex(([u, v]) => (u === sel && v === h) || (u === h && v === sel)); k >= 0 ? G.E.splice(k, 1) : G.E.push([sel, h]); sel = h; }
    } else if (mode === 'move' && h >= 0) { drag = h; svg.setPointerCapture(e.pointerId); }
    else if (mode === 'del' && h >= 0) { G.V.splice(h, 1); G.E = G.E.filter(x => !x.includes(h)).map(([u, v]) => [u > h ? u - 1 : u, v > h ? v - 1 : v]); sel = null; }
    else if (h < 0) sel = null;
    draw();
  });
  svg.addEventListener('pointermove', e => { if (drag !== null) { G.V[drag] = pt(e).map((v, i) => Math.max(16, Math.min(i ? 304 : 384, v))); draw(); } });
  svg.addEventListener('pointerup', () => drag = null);
  on(el, 'click', '[data-m]', b => { mode = b.dataset.m; sel = null; draw(); });
  on(el, 'click', '[data-p]', b => { G = PRESETS[b.dataset.p](); sel = null; draw(); });
  $('#gb', el).onchange = draw;
  draw();
}),
thm('Theorem 8.1.2 (Handshaking Theorem)', '<p>For any graph G = (V, E): <span class="m">∑<sub>v∈V</sub> deg(v) = 2|E|</span>.</p>', '<p>Summing the degrees counts every edge exactly twice, once at each of its two end vertices. ∎ Consequence: the number of vertices of odd degree is even.</p>'),
ex('Example 8.2', '<p>The graph with 7 vertices and 9 edges (preset above) has degrees 2, 4, 4, 1, 3, 4, 0 for a, …, g. Their sum is 18 = 2 · 9. N(a) = {b, f}, N(g) = ∅. The Petersen graph has 10 vertices of degree 3, so 30/2 = 15 edges.</p>'),
def('Definition 8.1.3 (Complete Graph)', '<p><span class="m">K<sub>n</sub></span> has n vertices, every pair adjacent. Each degree is n − 1, so by Handshaking it has n(n − 1)/2 edges; K<sub>5</sub> has 10.</p>'),
def('Definition 8.1.4 (Cycle Graph)', '<p><span class="m">C<sub>n</sub></span> (n ≥ 3) has vertices v<sub>1</sub>, …, v<sub>n</sub> and edges v<sub>1</sub>v<sub>2</sub>, v<sub>2</sub>v<sub>3</sub>, …, v<sub>n−1</sub>v<sub>n</sub>, v<sub>n</sub>v<sub>1</sub>.</p>'),
W('Families Kₙ and Cₙ', 'slide n', el => {
  el.innerHTML = `<div class="row"><label>n = <input type="range" id="kn" min="3" max="10" value="5"> <b id="kv"></b></label></div><div class="cols" id="ko"></div>`;
  const pic = (V, E) => `<svg viewBox="0 0 400 320" style="width:100%;max-width:300px">${E.map(([u, v]) => `<line x1="${V[u][0]}" y1="${V[u][1]}" x2="${V[v][0]}" y2="${V[v][1]}" stroke="var(--blue)" stroke-width="2.2"/>`).join('')}${V.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="var(--acc)"/>`).join('')}</svg>`;
  const go = () => {
    const n = +$('#kn', el).value, V = circ(n); $('#kv', el).textContent = n;
    const K = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) K.push([i, j]);
    const C = [...Array(n).keys()].map(i => [i, (i + 1) % n]);
    $('#ko', el).innerHTML = `<div><b>K<sub>${n}</sub></b>: ${K.length} = ${n}·${n - 1}/2 edges, every degree ${n - 1}${pic(V, K)}</div><div><b>C<sub>${n}</sub></b>: ${n} edges, every degree 2, ${n % 2 ? '<span class="tag n">odd cycle, not bipartite</span>' : '<span class="tag y">even cycle, bipartite</span>'}${pic(V, C)}</div>`;
  };
  el.addEventListener('input', go); go();
}),
def('Definition 8.1.5 (Bipartite Graph)', '<p>G is <b>bipartite</b> if V can be partitioned into two sets X and Y (the <b>partite sets</b>) so that every edge has one end in X and the other in Y. C<sub>6</sub> is bipartite (X = {v<sub>1</sub>, v<sub>3</sub>, v<sub>5</sub>}); K<sub>3</sub> is not (Example 8.5): two of its three vertices must share a side, and they are adjacent.</p>'),
thm('Theorem 8.1.6', '<p>A graph G is bipartite if and only if G contains no odd cycles.</p><p>The editor above uses this: it 2-colours the graph by alternating colours outward from each vertex, and if two neighbours ever get the same colour it reports the odd cycle that forced it.</p>')
],
quiz: [
{ q: 'A graph has degree sequence 3, 3, 2, 2, 2. How many edges does it have?', o: ['5', '6', '12', '4'], a: 1, w: 'Handshaking: (3 + 3 + 2 + 2 + 2)/2 = 6.' },
{ q: 'Can a graph have degree sequence 3, 3, 3, 2, 2?', o: ['Yes', 'No, the degree sum is odd', 'Only if it is bipartite', 'Only if it is complete'], a: 1, w: 'The sum is 13, but it must equal 2|E|, an even number.' },
{ q: 'How many edges does K₈ have?', o: ['28', '56', '16', '64'], a: 0, w: '8·7/2 = 28.' },
{ q: 'Which graph is NOT bipartite?', o: ['C₄', 'C₆', 'C₇', 'K₃,₃'], a: 2, w: 'C₇ is an odd cycle (Theorem 8.1.6).' },
{ q: 'In the bowtie graph, the degree of the centre vertex c is', o: ['2', '3', '4', '5'], a: 2, w: 'c is adjacent to a, b, d and e.' }
]});
}
