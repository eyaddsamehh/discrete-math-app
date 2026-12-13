{
  const { $, $$, esc, CH, SECS, prog } = D;
  const side = $('#side'), view = $('#view'), crumb = $('#crumb');
  const closed = new Set();
  function nav() {
    const cur = location.hash.slice(2);
    side.innerHTML = `<a class="brand" href="#home"><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="7" cy="9" r="3.4" fill="#fff"/><circle cx="7" cy="25" r="3.4" fill="#fff"/><circle cx="27" cy="17" r="3.4" fill="#ffb199"/><path d="M10 10 L23 16 M10 24 L23 18" stroke="#fff" stroke-width="2"/></svg><span><b>Discrete Math</b><small>after Dr. Daoud Siniora's notes</small></span></a>` +
      CH.map(c => {
        const ss = SECS.filter(x => x.ch === c.n), d = ss.filter(x => prog[x.id] && prog[x.id].done).length;
        const isClosed = closed.has(c.n) && !ss.some(x => x.id === cur);
        return `<div class="ch ${isClosed ? 'closed' : ''}"><button data-c="${c.n}" aria-expanded="${!isClosed}"><span class="n">${c.n}</span>${esc(c.t)}<span class="bar" title="${d} of ${ss.length} done"><i style="width:${ss.length ? 100 * d / ss.length : 0}%"></i></span></button><ul>${ss.map(x => `<li><a href="#s${x.id}" class="${x.id === cur ? 'on' : ''}"><span class="dot ${prog[x.id] && prog[x.id].done ? 'done' : ''}"></span>${x.id.replace('-', '.')} ${x.title}</a></li>`).join('')}</ul></div>`;
      }).join('');
  }
  D.refreshNav = nav;
  side.addEventListener('click', e => {
    const b = e.target.closest('button[data-c]');
    if (b) { const n = +b.dataset.c; closed.has(n) ? closed.delete(n) : closed.add(n); nav(); }
    if (e.target.closest('a')) document.body.classList.remove('nav');
  });
  $('#menu').onclick = () => document.body.classList.toggle('nav');
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('nav'); });
  document.addEventListener('click', e => { if (document.body.classList.contains('nav') && !e.target.closest('#side,#menu')) document.body.classList.remove('nav'); });

  function heroSvg() {
    // after the cover of the notes: 1,2,3 -> a,b,c,d -> alpha,beta,gamma
    const L = [['1', 60], ['2', 120], ['3', 180]], M = [['a', 40], ['b', 95], ['c', 150], ['d', 205]], R = [['α', 60], ['β', 120], ['γ', 180]];
    const f = [[0, 1], [1, 0], [2, 3]], g = [[0, 2], [1, 0], [2, 1], [3, 1]];
    const node = (x, y, t, k) => `<circle cx="${x}" cy="${y}" r="17" fill="${k ? '#ff7a5c' : '#fff'}"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="18" class="mt" fill="#142f8c" font-weight="600">${t}</text>`;
    const blob = (x, w) => `<ellipse cx="${x}" cy="122" rx="${w}" ry="118" fill="#ffffff14" stroke="#ffffff55" stroke-width="2"/>`;
    const arrow = (x1, y1, x2, y2, i) => `<path class="ar" style="animation-delay:${i * 0.18}s" d="M${x1 + 18} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2 - 22} ${y2}" fill="none" stroke="#ffb199" stroke-width="3" marker-end="url(#ah)"/>`;
    return `<svg viewBox="0 0 440 250" role="img" aria-label="Two functions mapping 1,2,3 to a,b,c,d and then to alpha, beta, gamma">
<defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#ffb199"/></marker>
<style>.ar{stroke-dasharray:420;stroke-dashoffset:420;animation:dr 1.1s ease forwards}@keyframes dr{to{stroke-dashoffset:0}}@media(prefers-reduced-motion:reduce){.ar{animation:none;stroke-dashoffset:0}}</style></defs>
${blob(60, 46)}${blob(220, 46)}${blob(380, 46)}
<text x="60" y="18" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">A</text><text x="220" y="14" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">B</text><text x="380" y="18" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">C</text>
${f.map(([i, j], k) => arrow(60, L[i][1], 220, M[j][1], k)).join('')}${g.map(([i, j], k) => arrow(220, M[i][1], 380, R[j][1], k + 3)).join('')}
${L.map(([t, y]) => node(60, y, t)).join('')}${M.map(([t, y]) => node(220, y, t)).join('')}${R.map(([t, y]) => node(380, y, t, 1)).join('')}
<text x="140" y="246" text-anchor="middle" fill="#ffffffcc" font-size="16" class="mt" font-style="italic">f</text><text x="300" y="246" text-anchor="middle" fill="#ffffffcc" font-size="16" class="mt" font-style="italic">g</text></svg>`;
  }
  function home() {
    crumb.textContent = 'Course map';
    const done = SECS.filter(x => prog[x.id] && prog[x.id].done).length;
    const next = SECS.find(x => !(prog[x.id] && prog[x.id].done)) || SECS[0];
    view.innerHTML = `<section class="hero"><div><h1>Discrete Mathematics, one idea at a time</h1>
<p>The whole course from Dr. Daoud Siniora's lecture notes, in the notes' order and numbering. Every lesson pairs the definitions and theorems with something you can play with, then checks you understood it.</p>
<a class="go" href="#s${next.id}">${done ? 'Continue with ' + next.id.replace('-', '.') : 'Start with 1.1 Propositional Logic'}</a><a class="go alt" href="#s4-4">Jump to Cantor</a>
<p style="font-size:15px;margin-top:16px">${done} of ${SECS.length} lessons done</p></div>${heroSvg()}</section>
<h2 style="font-size:34px;margin-top:34px">Nine chapters</h2>
<div class="grid">${CH.map(c => {
      const ss = SECS.filter(x => x.ch === c.n), d = ss.filter(x => prog[x.id] && prog[x.id].done).length;
      return `<a class="card" href="#s${ss[0] ? ss[0].id : ''}"><div class="k">${c.n}</div><h3>${esc(c.t)}</h3><p>${esc(c.d)}</p><p style="margin-top:6px">${ss.map(x => x.id.replace('-', '.')).join(' · ')}</p><div class="prog"><i style="width:${ss.length ? 100 * d / ss.length : 0}%"></i></div></a>`;
    }).join('')}</div>
<h2 style="font-size:34px;margin-top:40px">How each lesson works</h2>
<div class="howto"><div><b>Read</b>Definitions in blue, theorems in red, numbered exactly as in the notes so you can find them there.</div><div><b>Play</b>Every blue frame is live: flip truth values, drag arrows, run algorithms step by step.</div><div><b>Check</b>A short quiz ends each lesson. Finishing it fills the dot in the sidebar.</div><div><b>Search</b>Type a number like 4.4.18 or a word like bijection in the search box above.</div></div>
<p style="color:var(--mute);font-size:14px;margin-top:30px">Your progress is kept in this browser only. Secondary reference: Rosen, Discrete Mathematics and Its Applications, 7th ed.</p>
<p><button class="btn sm" id="reset">Reset my progress</button></p>`;
    $('#reset').onclick = e => { if (e.target.dataset.sure) { for (const k in prog) delete prog[k]; D.save(); nav(); home(); } else { e.target.dataset.sure = 1; e.target.textContent = 'Click again to confirm'; } };
  }
  function route() {
    const h = location.hash.slice(1);
    nav();
    const sx = SECS.find(x => 's' + x.id === h);
    if (sx) {
      crumb.textContent = `Chapter ${sx.ch} · ${CH[sx.ch - 1].t} · ${sx.id.replace('-', '.')} ${sx.title}`;
      D.renderSec(sx, view);
      const a = side.querySelector('a.on'); if (a) a.scrollIntoView({ block: 'nearest' });
    } else home();
    window.scrollTo(0, 0);
    if (D.pendingAnchor) { const el = document.getElementById(D.pendingAnchor); D.pendingAnchor = null; if (el) setTimeout(() => el.scrollIntoView({ block: 'center' }), 30); }
  }
  addEventListener('hashchange', route);

  // search index
  const idx = [];
  SECS.forEach(sx => {
    idx.push({ t: `${sx.id.replace('-', '.')} ${sx.title}`, sub: `Chapter ${sx.ch} · ${CH[sx.ch - 1].t}`, id: sx.id });
    sx.body.forEach(it => { if (it.lab && (it.k === 'def' || it.k === 'thm')) idx.push({ t: it.lab.replace(/<[^>]+>/g, ''), sub: `${sx.id.replace('-', '.')} ${sx.title}`, id: sx.id, a: D.slug(it.lab), txt: (it.html || '').replace(/<[^>]+>/g, ' ') }); });
  });
  const q = $('#q'), res = $('#results');
  q.addEventListener('input', () => {
    const v = q.value.trim().toLowerCase();
    if (!v) { res.style.display = 'none'; return; }
    const hits = idx.filter(x => x.t.toLowerCase().includes(v)).concat(idx.filter(x => !x.t.toLowerCase().includes(v) && x.txt && x.txt.toLowerCase().includes(v))).slice(0, 14);
    res.innerHTML = hits.length ? hits.map((x, i) => `<a href="#s${x.id}" data-a="${x.a || ''}">${esc(x.t)}<small>${esc(x.sub)}</small></a>`).join('') : '<a>No match</a>';
    res.style.display = 'block';
  });
  res.addEventListener('click', e => {
    const a = e.target.closest('a[data-a]'); if (!a) return;
    D.pendingAnchor = a.dataset.a || null;
    res.style.display = 'none'; q.value = '';
    if (location.hash === a.getAttribute('href')) { e.preventDefault(); route(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('#search')) res.style.display = 'none'; });
  route();
}
