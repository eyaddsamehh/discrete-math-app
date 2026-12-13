/* App shell: tabs, header, routing with transitions, home, lessons, study hub, progress, people, glossary */
{
  const { $, $$, esc, CH, SECS, prog, S } = D;
  const side = $('#side'), view = $('#view'), crumb = $('#crumb'), sup = $('#sup'), tabs = $('#tabs');
  const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    home: svg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),
    learn: svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M9 7h6"/>'),
    study: svg('<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/><path d="M7 13l2 2 4-4"/>'),
    me: svg('<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>'),
    exam: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/>'),
    cards: svg('<rect x="2" y="7" width="15" height="13" rx="2"/><path d="M7 4h13a2 2 0 0 1 2 2v10"/>'),
    gen: svg('<path d="M4 4h6v6H4z"/><path d="M14 4h6v6h-6z"/><path d="M4 14h6v6H4z"/><path d="M17 14v6M14 17h6"/>'),
    people: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 6 4.8"/>'),
    gloss: svg('<path d="M4 5h8M8 3v2M5 5c0 4 3 7 7 8M11 5c-1 4-4 7-7 8"/><path d="M13 21l4-9 4 9M14.5 18h5"/>'),
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="5" fill="currentColor"/><path d="M10 8.5v7l6-3.5z" fill="#fff"/></svg>',
    plan: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 15l2 2 4-4"/>'),
    proof: svg('<path d="M4 6h10M4 12h7M4 18h10"/><path d="M17 14l2 2 4-5"/>'),
    sheet: svg('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>'),
    star: svg('<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>'),
    medal: svg('<circle cx="12" cy="15" r="6"/><path d="M8.5 10L6 3h4l2 5 2-5h4l-2.5 7"/>'),
    fire: svg('<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7z"/>')
  };
  const TABS = [['home', 'Home', IC.home], ['learn', 'Lessons', IC.learn], ['study', 'Study', IC.study], ['me', 'Progress', IC.me]];
  const done = id => prog[id] && prog[id].done;
  const nm = () => (S.set.name || '').trim();
  const hello = () => { const h = new Date().getHours(); return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
  const sid = id => id.replace('-', '.');

  // ---------- theme ----------
  function applyTheme() {
    const t = S.set.theme, r = document.documentElement;
    if (t === 'light' || t === 'dark') r.dataset.theme = t; else delete r.dataset.theme;
    const bg = getComputedStyle(document.body).getPropertyValue('--bg').trim() || '#ffffff';
    const dark = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    $$('meta[name=theme-color]').forEach(m => m.setAttribute('content', dark ? '#0d1120' : '#ffffff'));
    void bg;
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  // ---------- routes ----------
  // tab: which tab is highlighted; depth: for slide direction; parent: where Back goes when there is no history
  function resolve(h) {
    const [a, b] = h.split('/');
    if (/^s\d-\d$/.test(a)) { const sx = SECS.find(x => 's' + x.id === a); if (sx) return { tab: 'learn', depth: 1, parent: 'learn', sx }; }
    if (a === 'learn') return { tab: 'learn', depth: 0, title: 'Lessons' };
    if (a === 'study') return { tab: 'study', depth: 0, title: 'Study' };
    if (a === 'me') return { tab: 'me', depth: 0, title: 'Progress' };
    if (a === 'exam') return { tab: 'study', depth: 1, parent: 'study', title: 'Exam mode' };
    if (a === 'cards') return { tab: 'study', depth: 1, parent: 'study', title: 'Flashcards' };
    if (a === 'gen') return b && D.GEN[b] ? { tab: 'study', depth: 2, parent: 'gen', title: D.GEN[b].t, arg: b } : { tab: 'study', depth: 1, parent: 'study', title: 'Practice' };
    if (a === 'people') { const p = D.PEOPLE.find(x => x.k === b); return p ? { tab: 'study', depth: 2, parent: 'people', title: p.n, person: p } : { tab: 'study', depth: 1, parent: 'study', title: 'Mathematicians' }; }
    if (D.SCR[a] && D.SCR[a].title) { const t = D.SCR[a].title; const title = typeof t === 'function' ? t(b) : t; return { tab: a === 'plan' ? 'home' : 'study', depth: b ? 2 : 1, parent: b ? a : (a === 'plan' ? 'home' : 'study'), title, arg: b, gen: a }; }
    if (a === 'glossary') return { tab: 'study', depth: 1, parent: 'study', title: 'English–Arabic glossary' };
    return { tab: 'home', depth: 0, title: nm() ? `Hi, ${nm()}` : 'Discrete Math' };
  }
  let cur = null; const stack = [];
  const scrollPos = {};

  function drawTabs(r) {
    const due = D.dueCount();
    tabs.innerHTML = TABS.map(([k, t, ic]) => `<a href="#${k}" class="${r.tab === k ? 'on' : ''}" ${r.tab === k ? 'aria-current="page"' : ''}>${ic}<span>${t}</span>${k === 'study' && due ? `<span class="badge">${due > 99 ? '99+' : due}</span>` : ''}</a>`).join('');
  }
  function nav() {
    const r = cur || resolve(location.hash.slice(1));
    const curId = r.sx ? r.sx.id : '';
    side.innerHTML = `<a class="brand" href="#home"><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="7" cy="9" r="3.4" fill="#fff"/><circle cx="7" cy="25" r="3.4" fill="#fff"/><circle cx="27" cy="17" r="3.4" fill="#ffb199"/><path d="M10 10 L23 16 M10 24 L23 18" stroke="#fff" stroke-width="2"/></svg><span><b>Discrete Math</b><small>after Dr. Daoud Siniora's notes</small></span></a>
<div class="tabsd">${[['home', 'Home', IC.home], ['study', 'Study', IC.study], ['me', 'Progress', IC.me], ['exam', 'Exam', IC.exam], ['cards', 'Flashcards', IC.cards], ['gen', 'Practice', IC.gen]].map(([k, t, ic]) => `<a href="#${k}" class="${location.hash.slice(1).split('/')[0] === k ? 'on' : ''}">${ic}${t}</a>`).join('')}</div>` +
      CH.map(c => {
        const ss = SECS.filter(x => x.ch === c.n), d = ss.filter(x => done(x.id)).length;
        const isClosed = closed.has(c.n) && !ss.some(x => x.id === curId);
        return `<div class="ch ${isClosed ? 'closed' : ''}"><button data-c="${c.n}" aria-expanded="${!isClosed}"><span class="n">${c.n}</span>${esc(c.t)}<span class="bar" title="${d} of ${ss.length} done"><i style="width:${ss.length ? 100 * d / ss.length : 0}%"></i></span></button><ul>${ss.map(x => `<li><a href="#s${x.id}" class="${x.id === curId ? 'on' : ''}"><span class="dot ${done(x.id) ? 'done' : ''}"></span>${sid(x.id)} ${x.title}</a></li>`).join('')}</ul></div>`;
      }).join('');
    drawTabs(r);
  }
  const closed = new Set();
  D.refreshNav = nav;
  side.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) { const n = +b.dataset.c; closed.has(n) ? closed.delete(n) : closed.add(n); nav(); } });

  // ---------- header ----------
  $('#back').onclick = () => { if (stack.length > 1) history.back(); else location.hash = '#' + (cur && cur.parent || 'home'); };
  const openSearch = () => { document.body.classList.add('searching'); const q = $('#q'); q.focus(); };
  const closeSearch = () => { document.body.classList.remove('searching'); $('#q').value = ''; $('#results').style.display = 'none'; $('#q').blur(); };
  $('#sbtn').onclick = openSearch;
  $('#cancel').onclick = closeSearch;

  // ---------- screens ----------
  function heroSvg() {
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
  const tile = (href, ic, t, s, cls = '') => `<a class="tile ${cls}" href="${href}">${ic}<b>${t}</b><small>${s}</small></a>`;
  function home() {
    const n = SECS.filter(x => done(x.id)).length, next = SECS.find(x => !done(x.id)) || SECS[0], due = D.dueCount(), st = D.streak();
    view.innerHTML = `<section class="hero"><div>${nm() ? `<p style="font-size:19px;font-weight:700;color:#ffb199;margin:0 0 6px">${hello()}, ${esc(nm())}</p>` : ''}<h1>${nm() ? (n ? 'Ready for the next idea?' : "Let's start with logic.") : 'Discrete Mathematics, one idea at a time'}</h1>
<p>The whole course from Dr. Daoud Siniora's lecture notes, in the notes' order and numbering, with his lecture videos, live visualisations and quizzes.</p>
<a class="go" href="#s${next.id}">${n ? 'Continue with ' + sid(next.id) : 'Start with 1.1 Propositional Logic'}</a><a class="go alt" href="#learn">All lessons</a>
<p style="font-size:15px;margin-top:16px">${n} of ${SECS.length} lessons done${st ? ` · ${st}-day streak` : ''}</p></div>${heroSvg()}</section>
<section class="scr">${(() => { const L = D.daysLeft(); if (L == null || L < 0) return `<a class="count sm" href="#plan"><b>${IC.plan}</b><span>Set your exam date to get a day-by-day study plan</span></a>`; const p = D.plan(); const t = p && p.days[0] ? p.days[0].tasks.filter(x => x.h.startsWith('#s')).length : 0; return `<a class="count sm" href="#plan"><b>${L || 'Today'}</b><span>${L ? `day${L > 1 ? 's' : ''} to your exam${t ? ` · ${t} lesson${t > 1 ? 's' : ''} planned today` : ' · review day'}` : `is exam day. Good luck${nm() ? ', ' + esc(nm()) : ''}!`}</span><span class="chev">›</span></a>`; })()}<h2>Today</h2><div class="tiles">
${tile('#s' + next.id, IC.learn, n ? 'Continue' : 'Start', `${sid(next.id)} ${next.title}`, 'blue')}
${tile('#cards', IC.cards, 'Flashcards', due ? `${due} cards due for review` : 'Learn definitions and theorems', due ? 'acc' : '')}
${tile('#gen', IC.gen, 'Practice', 'Fresh problems with worked solutions')}
${tile('#exam', IC.exam, 'Exam mode', 'Timed mixed test by chapter')}
</div>
<h2>Nine chapters</h2>
<div class="grid">${CH.map(c => {
      const ss = SECS.filter(x => x.ch === c.n), d = ss.filter(x => done(x.id)).length;
      return `<a class="card" href="#s${ss[0].id}"><div class="k">${c.n}</div><h3>${esc(c.t)}</h3><p>${esc(c.d)}</p><div class="prog"><i style="width:${100 * d / ss.length}%"></i></div></a>`;
    }).join('')}</div>
<h2>Explore</h2><div class="tiles">${tile('#people', IC.people, 'Mathematicians', 'The people behind the ideas, linked to their lessons')}${tile('#glossary', IC.gloss, 'Glossary', 'Key terms in English and Arabic')}${tile(D.PLAYLIST, IC.play.replace('<svg', '<svg style="color:#e62117"'), 'Lecture playlist', "Dr. Siniora's 65 videos on YouTube")}</div>
<p style="color:var(--mute);font-size:14px;margin-top:30px">Your progress is kept on this device only. Secondary reference: Rosen, Discrete Mathematics and Its Applications, 7th ed.</p></section>`;
    view.querySelector(`a[href="${D.PLAYLIST}"]`).target = '_blank';
  }
  function learn() {
    view.innerHTML = `<section class="scr"><h1 class="big">Lessons</h1><p class="sub-lead">${SECS.filter(x => done(x.id)).length} of ${SECS.length} done. Numbering follows the notes.</p>` + CH.map(c => {
      const ss = SECS.filter(x => x.ch === c.n), d = ss.filter(x => done(x.id)).length;
      return `<div class="chg"><b>${c.n}. ${esc(c.t)}</b><span>${d}/${ss.length}</span></div><div class="list">${ss.map(x => { const v = D.VIDEOS[x.id] || []; return `<a href="#s${x.id}"><div class="ic ${done(x.id) ? 'done' : ''}">${done(x.id) ? '✓' : sid(x.id)}</div><div class="tx">${x.title}<small>${sid(x.id)}${v.length ? ` · ${D.watchedCount(x.id)}/${v.length} video${v.length > 1 ? 's' : ''} watched` : ''}${(x.quiz || []).length ? ` · ${x.quiz.length}-question quiz` : ''}</small></div><span class="chev">›</span></a>`; }).join('')}</div>`;
    }).join('') + '</section>';
  }
  function study() {
    const due = D.dueCount();
    view.innerHTML = `<section class="scr"><h1 class="big">Study</h1><p class="sub-lead">Tools to make it stick.</p><div class="tiles">
${tile('#cards', IC.cards, 'Flashcards', due ? `${due} due now · spaced repetition` : `${D.CARDS.length} cards · spaced repetition`, due ? 'acc' : '')}
${tile('#gen', IC.gen, 'Practice', `${Object.keys(D.GEN).length} problem types, endless problems`)}
${tile('#exam', IC.exam, 'Exam mode', S.exams.length ? `Last score ${Math.round(100 * S.exams[S.exams.length - 1].c / S.exams[S.exams.length - 1].n)}%` : 'Timed, mixed, by chapter')}
${tile('#proofs', IC.proof, 'Proof builder', `${Object.keys(S.proofs).length} of ${D.PROOFS.length} proofs done`)}
${tile('#plan', IC.plan, 'Study plan', D.daysLeft() != null && D.daysLeft() >= 0 ? `${D.daysLeft()} days to your exam` : 'Set your exam date')}
${tile('#sheet', IC.sheet, 'Cheat sheets', 'One printable page per chapter')}
${tile('#saved', IC.star, 'Saved', `${Object.keys(S.marks).length} bookmarks and notes`)}
${tile('#badges', IC.medal, 'Achievements', `${Object.keys(S.badges || {}).length} of ${D.BADGES.length} unlocked`)}
${tile('#people', IC.people, 'Mathematicians', `${D.PEOPLE.length} profiles`)}
${tile('#glossary', IC.gloss, 'Glossary', 'English–Arabic key terms')}
</div></section>`;
  }
  function me() {
    const n = SECS.filter(x => done(x.id)).length, st = D.streak();
    let a = 0, c = 0; Object.values(S.sec).forEach(r => { a += r.a; c += r.c; });
    const learned = Object.values(S.cards).filter(x => x.n >= 2).length, due = D.dueCount();
    const days = new Set(S.days), cells = [];
    for (let i = 27; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = D.today(d); cells.push(`<i class="${days.has(k) ? 'y' : ''}" title="${k}"></i>`); }
    const weak = Object.entries(S.sec).filter(([, r]) => r.a >= 2 && r.c / r.a < 0.8).sort((x, y) => x[1].c / x[1].a - y[1].c / y[1].a).slice(0, 5);
    const nextL = SECS.find(x => !done(x.id));
    const rev = [];
    if (due) rev.push(`<a href="#cards"><div class="ic">${IC.cards}</div><div class="tx">Review ${due} flashcard${due > 1 ? 's' : ''}<small>Due today</small></div><span class="chev">›</span></a>`);
    if (weak[0]) { const g = Object.entries(D.GEN).find(([, x]) => x.sec === weak[0][0]); rev.push(`<a href="#s${weak[0][0]}"><div class="ic">${sid(weak[0][0])}</div><div class="tx">Revisit ${esc(SECS.find(x => x.id === weak[0][0]).title)}<small>Your weakest topic, ${Math.round(100 * weak[0][1].c / weak[0][1].a)}% right</small></div><span class="chev">›</span></a>`); if (g) rev.push(`<a href="#gen/${g[0]}"><div class="ic">${IC.gen}</div><div class="tx">Practise: ${g[1].t}<small>Fresh problems for that topic</small></div><span class="chev">›</span></a>`); }
    if (nextL) rev.push(`<a href="#s${nextL.id}"><div class="ic">${sid(nextL.id)}</div><div class="tx">Next lesson: ${nextL.title}<small>Not finished yet</small></div><span class="chev">›</span></a>`);
    if (!S.exams.length || Date.now() - S.exams[S.exams.length - 1].t > 5 * 864e5) rev.push(`<a href="#exam"><div class="ic">${IC.exam}</div><div class="tx">Take a practice exam<small>${S.exams.length ? 'Your last one was a while ago' : 'See where you stand'}</small></div><span class="chev">›</span></a>`);
    view.innerHTML = `<section class="scr"><h1 class="big">${nm() ? `${esc(nm())}'s progress` : 'Progress'}</h1>
<div class="stats"><div class="stat a"><b>${st}</b><small>day streak</small></div><div class="stat"><b>${n}/${SECS.length}</b><small>lessons done</small></div><div class="stat"><b>${a ? Math.round(100 * c / a) + '%' : '–'}</b><small>answers right${a ? ` (${a})` : ''}</small></div><div class="stat"><b>${learned}</b><small>cards learned</small></div></div>
<h2>Last 4 weeks</h2><div class="heat" aria-label="Days you studied in the last 28 days">${cells.join('')}</div>
<h2>Review next</h2><div class="list">${rev.join('') || '<div class="empty">All caught up.</div>'}</div>
<h2>Weak topics</h2>${weak.length ? `<div class="bars">${weak.map(([id, r]) => `<div class="r" style="grid-template-columns:3.2em minmax(0,1fr) 4.5em"><a href="#s${id}">${sid(id)}</a><i class="a" style="width:${Math.max(3, 100 * r.c / r.a)}%"></i><span>${r.c}/${r.a}</span></div>`).join('')}</div>` : '<p class="empty">Answer quiz, exam or practice questions and topics below 80% will show up here.</p>'}
<h2>Chapters</h2><div class="bars">${CH.map(ch => { const ss = SECS.filter(x => x.ch === ch.n), d = ss.filter(x => done(x.id)).length; return `<div class="r"><span>Ch ${ch.n}</span><i style="width:${Math.max(2, 100 * d / ss.length)}%"></i><span>${d} of ${ss.length}</span></div>`; }).join('')}</div>
${S.exams.length ? `<h2>Exams</h2><div class="list"><a href="#exam"><div class="ic">${IC.exam}</div><div class="tx">${S.exams.length} exam${S.exams.length > 1 ? 's' : ''} taken<small>Best ${Math.max(...S.exams.map(e => Math.round(100 * e.c / e.n)))}% · see history</small></div><span class="chev">›</span></a></div>` : ''}
<h2>Achievements</h2><div class="list"><a href="#badges"><div class="ic">${IC.medal}</div><div class="tx">${Object.keys(S.badges || {}).length} of ${D.BADGES.length} unlocked<small>${D.BADGES.filter(b => (S.badges || {})[b[0]]).slice(-3).map(b => b[1] + ' ' + b[2]).join(' · ') || 'Finish a lesson to earn your first'}</small></div><span class="chev">›</span></a></div>
<h2>Settings</h2><div class="list">
<div class="li toggle"><span>Your name</span><input class="t" id="nm" value="${esc(nm())}" maxlength="30" placeholder="Your name" autocomplete="given-name" style="max-width:180px" aria-label="Your name"></div>
<div class="li toggle"><span>Exam date</span><input type="date" class="t" id="ed" value="${S.set.examDate || ''}" style="max-width:180px" aria-label="Exam date"></div>
<div class="li toggle"><span>Daily reminder<small style="display:block;color:var(--mute);font-size:13px">${S.set.remind ? `Every day at ${S.set.remind}, if you haven't studied yet` : 'Off'}</small></span><span class="row" style="margin:0"><input type="time" class="t" id="rt" value="${S.set.remind || '19:00'}" aria-label="Reminder time"><button class="sw ${S.set.remind ? 'on' : ''}" id="rs" role="switch" aria-checked="${!!S.set.remind}" aria-label="Daily reminder"></button></span></div>
<div class="li toggle"><span>Add the reminder to my calendar<small style="display:block;color:var(--mute);font-size:13px">Most reliable on iPhone</small></span><button class="btn sm" id="ics">Calendar file</button></div>
<div class="li toggle"><span>Back up my progress<small style="display:block;color:var(--mute);font-size:13px">Save a file, open it on another phone</small></span><span class="row" style="margin:0"><button class="btn sm" id="bx">Export</button><label class="btn sm" style="display:inline-flex;align-items:center">Import<input type="file" id="bi" accept="application/json,.json" hidden></label></span></div>
<div class="li toggle"><span>Appearance</span><div class="seg" id="theme">${['auto', 'light', 'dark'].map(t => `<button data-t="${t}" class="${S.set.theme === t ? 'on' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div></div>
<div class="li toggle"><span>Arabic hints on key terms<small style="display:block;color:var(--mute);font-size:13px">Tap an underlined word in a lesson</small></span><button class="sw ${S.set.ar ? 'on' : ''}" id="ar" role="switch" aria-checked="${!!S.set.ar}" aria-label="Arabic hints"></button></div>
<div class="li toggle"><span>Reset all progress</span><button class="btn sm" id="reset">Reset</button></div></div>
<p style="color:var(--mute);font-size:13px;margin-top:20px">Everything is stored on this device only.</p></section>`;
    D.on(view.firstElementChild, 'click', '#theme button', b => { S.set.theme = b.dataset.t; D.saveS(); applyTheme(); me(); });
    $('#ar', view).onclick = () => { S.set.ar = !S.set.ar; D.saveS(); me(); };
    $('#ed', view).onchange = e => { S.set.examDate = e.target.value; D.saveS(); };
    const setRemind = async on => { const t = $('#rt', view).value || '19:00'; const r = await D.enableRemind(on ? t : ''); me(); if (on && r !== 'granted') D.toast(r === 'denied' ? 'Notifications are blocked for this app. Allow them in your browser settings, or use the calendar file.' : 'This browser can\'t show notifications here. On iPhone, add the app to the Home Screen first, or use the calendar file.', 5200); else if (on) D.toast(`Reminder set for ${t}`, 1800); };
    $('#rs', view).onclick = () => setRemind(!S.set.remind);
    $('#rt', view).onchange = () => { if (S.set.remind) setRemind(true); };
    $('#ics', view).onclick = () => D.downloadIcs($('#rt', view).value || '19:00');
    $('#bx', view).onclick = () => D.exportBackup();
    $('#bi', view).onchange = e => { const f = e.target.files[0]; if (!f) return; D.importBackup(f).then(() => { D.toast('Progress restored', 1500); setTimeout(() => location.reload(), 900); }).catch(err => D.toast(esc(err.message), 4000)); };
    $('#nm', view).onchange = e => { S.set.name = e.target.value.trim().slice(0, 30); D.saveS(); me(); };
    $('#reset', view).onclick = e => {
      if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to confirm'; return; }
      for (const k in prog) delete prog[k]; D.save();
      S.sec = {}; S.days = []; S.exams = []; S.cards = {}; S.gen = {}; delete S.set.name; delete S.set.welcomed; D.saveS(); location.reload();
    };
  }
  function people(p) {
    if (!p) {
      view.innerHTML = `<section class="scr"><h1 class="big">Mathematicians</h1><p class="sub-lead">The people behind the ideas in this course, oldest first.</p><div class="ppl">${D.PEOPLE.slice().sort((a, b) => yr(a) - yr(b)).map(p => `<a class="pp" href="#people/${p.k}"><span class="av" style="background:${p.c}">${initials(p.n)}</span><b>${esc(p.n)}</b><small>${esc(p.y)}</small></a>`).join('')}</div></section>`;
      return;
    }
    view.innerHTML = `<section class="scr"><div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><span class="av lg" style="background:${p.c}">${initials(p.n)}</span><div><h1 class="big" style="margin:0">${esc(p.n)}</h1><p class="sub-lead" style="margin:0">${esc(p.y)}</p></div></div>
<p class="lead" style="margin-top:18px">${esc(p.one)}</p>${p.bio.map(t => `<p>${esc(t)}</p>`).join('')}
${p.q ? `<blockquote class="quote">“${esc(p.q[0])}”<br><small style="font-style:normal;color:var(--mute)">${esc(p.q[1])}</small></blockquote>` : ''}
<h2>In this course</h2><div class="list">${p.secs.map(id => { const x = SECS.find(s => s.id === id); return `<a href="#s${id}"><div class="ic">${sid(id)}</div><div class="tx">${x.title}<small>Chapter ${x.ch} · ${esc(CH[x.ch - 1].t)}</small></div><span class="chev">›</span></a>`; }).join('')}</div></section>`;
  }
  D.IC_PLAY = IC.play;
  const yr = p => { const m = p.y.match(/(\d+)/); const v = +m[1]; return /BC/.test(p.y) ? -v : v; };
  const initials = D.initials = n => n.replace(/^P\. G\. L\. /, 'P L ').split(/\s+/).filter(w => /^[A-Z]/.test(w)).map(w => w[0]).slice(0, 2).join('');
  function glossary() {
    const draw = (f = '') => {
      const v = f.trim().toLowerCase();
      const rows = D.GLOSS.filter(([e, a]) => !v || e.includes(v) || a.includes(f.trim())).sort((x, y) => x[2] - y[2] || x[0].localeCompare(y[0]));
      $('#gl', view).innerHTML = rows.length ? rows.map(([e, a, c]) => `<div><b>${esc(e)}</b><br><small style="color:var(--mute)">Ch ${c} · ${esc(CH[c - 1].t)}</small></div><div class="a" lang="ar">${esc(a)}</div>`).join('') : '<div class="empty" style="grid-column:1/-1">No match</div>';
    };
    view.innerHTML = `<section class="scr"><h1 class="big">Glossary</h1><p class="sub-lead">Key terms with an Arabic equivalent. Arabic textbooks do not all use the same word, so treat these as a guide; the exam uses the English terms.</p>
<input class="t" id="gf" type="search" placeholder="Filter, in English or Arabic" style="width:100%;margin-bottom:12px" aria-label="Filter glossary"><div class="gl" id="gl"></div></section>`;
    $('#gf', view).oninput = e => draw(e.target.value);
    draw();
  }

  // ---------- lesson extras: videos, people, Arabic hints ----------
  D.afterLesson = (sx, art) => {
    $('.lesson-links', art).innerHTML = D.videoPills(sx.id, IC.play) + D.peoplePills(sx.id);
    D.lessonExtras(sx, art);
    if (S.set.ar) arabize(art);
  };
  let glossRe = null;
  function arabize(root) {
    if (!glossRe) glossRe = new RegExp('\\b(' + D.GLOSS.map(g => g[0]).sort((a, b) => b.length - a.length).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b', 'i');
    const map = Object.fromEntries(D.GLOSS.map(g => [g[0], g[1]]));
    const used = new Set();
    const skip = el => el.closest('.wid,.quiz,.pn,.lesson-links,.vid,.bm,.note-ed,a,button,abbr,svg,table,code,.disp,.f,.m,summary,h1,.kick');
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => !n.parentElement || skip(n.parentElement) || !n.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      let t = node.nodeValue, frag = null, m;
      const rx = new RegExp(glossRe.source, 'gi');
      let last = 0;
      while ((m = rx.exec(t))) {
        const key = m[1].toLowerCase(), ar = map[key];
        if (!ar || used.has(ar)) continue;
        used.add(ar);
        frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(t.slice(last, m.index)));
        const ab = document.createElement('abbr'); ab.className = 'ar'; ab.dataset.ar = ar; ab.dataset.en = key; ab.tabIndex = 0; ab.textContent = m[1];
        frag.appendChild(ab); last = m.index + m[1].length;
      }
      if (frag) { frag.appendChild(document.createTextNode(t.slice(last))); node.parentNode.replaceChild(frag, node); }
    }
  }
  const tip = $('#tip');
  const showTip = el => {
    tip.innerHTML = `<span class="arw" lang="ar">${esc(el.dataset.ar)}</span>${esc(el.dataset.en)}`;
    tip.style.display = 'block';
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = (r.top - h - 8 < 60 ? r.bottom + 8 : r.top - h - 8) + 'px';
  };
  const hideTip = () => { tip.style.display = 'none'; };
  document.addEventListener('click', e => { const a = e.target.closest('abbr.ar'); if (a) showTip(a); else hideTip(); });
  document.addEventListener('focusin', e => { if (e.target.matches && e.target.matches('abbr.ar')) showTip(e.target); });
  if (matchMedia('(hover:hover)').matches) { document.addEventListener('mouseover', e => { const a = e.target.closest && e.target.closest('abbr.ar'); if (a) showTip(a); }); document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('abbr.ar')) hideTip(); }); }
  addEventListener('scroll', hideTip, { passive: true });

  // ---------- router ----------
  function render(r) {
    hideTip();
    document.body.classList.toggle('sub', r.depth > 0);
    if (r.sx) { sup.textContent = `Chapter ${r.sx.ch} · ${CH[r.sx.ch - 1].t}`; crumb.textContent = `${sid(r.sx.id)} ${r.sx.title}`; D.renderSec(r.sx, view); }
    else {
      sup.textContent = r.depth ? (r.parent === 'gen' ? 'Practice' : r.parent === 'people' ? 'Mathematicians' : r.parent === 'proofs' ? 'Proof builder' : r.parent === 'sheet' ? 'Cheat sheets' : r.parent === 'home' ? 'Home' : 'Study') : '';
      crumb.textContent = r.title;
      const h = location.hash.slice(1).split('/')[0];
      if (h === 'learn') learn(); else if (h === 'study') study(); else if (h === 'me') me();
      else if (h === 'exam') D.SCR.exam(view); else if (h === 'cards') D.SCR.cards(view); else if (h === 'gen') D.SCR.gen(view, r.arg);
      else if (h === 'people') people(r.person); else if (h === 'glossary') glossary(); else if (r.gen) D.SCR[r.gen](view, r.arg); else home();
    }
    nav();
    const a = side.querySelector('li a.on'); if (a) a.scrollIntoView({ block: 'nearest' });
  }
  function route(first) {
    const h = location.hash.slice(1) || 'home';
    const r = resolve(h);
    const prev = cur, prevHash = prev && prev.hash;
    if (prevHash) scrollPos[prevHash] = scrollY;
    r.hash = h;
    let dir = 'tab';
    if (prev) { if (r.depth > prev.depth) dir = 'fwd'; else if (r.depth < prev.depth) dir = 'back'; else if (r.tab === prev.tab && r.depth) dir = 'fwd'; }
    cur = r;
    if (document.body.classList.contains('searching')) closeSearch();
    const go = () => {
      render(r);
      const y = dir === 'back' || (dir === 'tab' && r.depth === 0) ? (scrollPos[h] || 0) : 0;
      window.scrollTo(0, y);
      if (D.pendingAnchor) { const el = document.getElementById(D.pendingAnchor); D.pendingAnchor = null; if (el) setTimeout(() => el.scrollIntoView({ block: 'center' }), 30); }
    };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!first && !reduce && document.startViewTransition) { document.documentElement.dataset.dir = dir; document.startViewTransition(go); }
    else { go(); if (!first && !reduce) { view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter'); } }
  }
  addEventListener('hashchange', () => {
    const h = location.hash.slice(1) || 'home';
    if (stack.length > 1 && stack[stack.length - 2] === h) stack.pop(); else stack.push(h);
    route();
  });

  // ---------- search ----------
  const idx = [];
  SECS.forEach(sx => {
    idx.push({ t: `${sid(sx.id)} ${sx.title}`, sub: `Lesson · Chapter ${sx.ch} · ${CH[sx.ch - 1].t}`, h: '#s' + sx.id });
    sx.body.forEach(it => { if (it.lab && (it.k === 'def' || it.k === 'thm')) idx.push({ t: it.lab.replace(/<[^>]+>/g, ''), sub: `${sid(sx.id)} ${sx.title}`, h: '#s' + sx.id, a: D.slug(it.lab), txt: (it.html || '').replace(/<[^>]+>/g, ' ') }); });
  });
  Object.entries(D.VIDEOS).forEach(([id, vs]) => vs.forEach(v => idx.push({ t: v[2], sub: `Lecture video ${v[0]} · ${sid(id)}`, h: '#s' + id })));
  D.PEOPLE.forEach(p => idx.push({ t: p.n, sub: `Mathematician · ${p.y}`, h: '#people/' + p.k, txt: p.one }));
  Object.entries(D.GEN).forEach(([k, g]) => idx.push({ t: g.t, sub: 'Practice problems', h: '#gen/' + k }));
  D.GLOSS.forEach(([e, a, c]) => idx.push({ t: `${e} · ${a}`, sub: `Glossary · Chapter ${c}`, h: '#glossary' }));
  [['Exam mode', '#exam'], ['Flashcards', '#cards'], ['Progress and settings', '#me'], ['Dark mode', '#me']].forEach(([t, h]) => idx.push({ t, sub: 'App', h }));
  const q = $('#q'), res = $('#results');
  q.addEventListener('input', () => {
    const v = q.value.trim().toLowerCase();
    if (!v) { res.style.display = 'none'; return; }
    const words = v.split(/\s+/);
    const score = x => { const t = x.t.toLowerCase(); if (t.startsWith(v)) return 3; if (t.includes(v)) return 2; if (words.every(w => t.includes(w) || (x.txt || '').toLowerCase().includes(w))) return 1; return 0; };
    const hits = idx.map(x => [score(x), x]).filter(([s]) => s).sort((a, b) => b[0] - a[0]).slice(0, 20).map(([, x]) => x);
    res.innerHTML = hits.length ? hits.map(x => `<a href="${x.h}" data-a="${x.a || ''}">${esc(x.t)}<small>${esc(x.sub)}</small></a>`).join('') : '<a>No match</a>';
    res.style.display = 'block';
  });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = res.querySelector('a[href]'); if (a) a.click(); } if (e.key === 'Escape') closeSearch(); });
  res.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    D.pendingAnchor = a.dataset.a || null;
    res.style.display = 'none'; q.value = '';
    if (location.hash === a.getAttribute('href')) { e.preventDefault(); closeSearch(); route(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('#search,#sbtn')) { res.style.display = 'none'; } });

  function welcome() {
    const w = document.createElement('div'); w.id = 'welcome'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'wt');
    w.innerHTML = `<div class="wbox"><svg width="64" height="64" viewBox="0 0 34 34" aria-hidden="true"><circle cx="7" cy="9" r="3.4" fill="#fff"/><circle cx="7" cy="25" r="3.4" fill="#fff"/><circle cx="27" cy="17" r="3.4" fill="#ffb199"/><path d="M10 10 L23 16 M10 24 L23 18" stroke="#fff" stroke-width="2"/></svg>
<h1 id="wt">Welcome to Discrete Math</h1><p>The whole course from Dr. Daoud Siniora's notes, with his lectures, live visuals, flashcards, practice and exams.</p>
<form id="wf"><label for="wn">What should I call you?</label><input id="wn" maxlength="30" autocomplete="given-name" autocapitalize="words" enterkeyhint="go" placeholder="Your first name" required><button class="wgo" type="submit">Let's start</button></form>
<button class="wskip" id="wskip" type="button">Skip for now</button></div>`;
    document.body.appendChild(w); document.body.classList.add('welcoming');
    setTimeout(() => $('#wn').focus(), 350);
    const close = () => { S.set.welcomed = 1; D.saveS(); w.classList.add('out'); document.body.classList.remove('welcoming'); setTimeout(() => w.remove(), 400); cur = null; route(true); };
    $('#wf').onsubmit = e => { e.preventDefault(); const v = $('#wn').value.trim().slice(0, 30); if (!v) return; S.set.name = v; D.mark(); close(); };
    $('#wskip').onclick = close;
  }
  D.name = nm;
  applyTheme();
  if (!S.set.name && !S.set.welcomed) welcome();
  if (!location.hash) history.replaceState(null, '', '#home');
  stack.push(location.hash.slice(1));
  route(true);
}
