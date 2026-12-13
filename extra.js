/* More study features: videos, bookmarks & notes, study plan, cheat sheets, reminders, achievements, proof builder, backup */
(() => {
  const { $, $$, esc, CH, SECS, S, prog } = D;
  S.watched = S.watched || {}; S.marks = S.marks || {}; S.proofs = S.proofs || {}; S.set.remind = S.set.remind || '';
  const sid = id => id.replace('-', '.');
  const secT = id => { const x = SECS.find(s => s.id === id); return x ? `${sid(id)} ${x.title}` : id; };
  const nm = () => (S.set.name || '').trim();
  const DAY = 864e5;
  const dateOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtDate = d => d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const SCR = D.SCR;

  // ---------- toast ----------
  const toastEl = document.createElement('div'); toastEl.id = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl);
  let toastT;
  D.toast = (html, ms = 3200) => { toastEl.innerHTML = html; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), ms); };

  // ---------- downloads ----------
  const download = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };

  // ================= 1. VIDEOS =================
  const allVideos = Object.values(D.VIDEOS).flat();
  D.watchedCount = id => (D.VIDEOS[id] || []).filter(v => S.watched[v[1]]).length;
  const tick = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
  D.videoPills = (id, play) => {
    const v = D.VIDEOS[id] || [];
    if (!v.length) return `<a class="pill yt" href="${D.PLAYLIST}" target="_blank" rel="noopener">${play}Lecture playlist <span class="note">no video for this section</span></a>`;
    return v.map(x => `<button class="pill yt ${S.watched[x[1]] ? 'seen' : ''}" data-v="${x[1]}" data-n="${x[0]}" data-t="${esc(x[2])}" aria-label="Play: ${esc(x[2])}${S.watched[x[1]] ? ' (watched)' : ''}">${S.watched[x[1]] ? `<span class="tk">${tick}</span>` : play}${esc(x[2])}</button>`).join('');
  };
  function openVideo(art, b) {
    let panel = $('.vid', art);
    if (!panel) { panel = document.createElement('div'); panel.className = 'vid'; $('.lesson-links', art).after(panel); }
    const v = [+b.dataset.n, b.dataset.v, b.dataset.t];
    $$('.pill.yt', art).forEach(x => x.classList.toggle('playing', x === b));
    const on = navigator.onLine !== false;
    panel.innerHTML = `<div class="frame">${on ? `<iframe src="https://www.youtube-nocookie.com/embed/${v[1]}?rel=0&modestbranding=1&playsinline=1&autoplay=1" title="${esc(v[2])}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>` : '<p class="empty" style="color:#fff">You are offline. The video needs internet.</p>'}</div>
<div class="vbar"><b>${esc(v[2])}</b><span class="vn">Lecture ${v[0]} of 65</span>
<button class="btn sm ${S.watched[v[1]] ? 'on' : ''}" id="vw" aria-pressed="${!!S.watched[v[1]]}">${S.watched[v[1]] ? '✓ Watched' : 'Mark as watched'}</button>
<a class="btn sm" href="${D.videoUrl(v)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;text-decoration:none">YouTube</a>
<button class="btn sm" id="vx" aria-label="Close video">Close</button></div>`;
    panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    $('#vw', panel).onclick = () => {
      if (S.watched[v[1]]) delete S.watched[v[1]]; else S.watched[v[1]] = Date.now();
      D.mark(); D.saveS();
      const sx = SECS.find(s => (D.VIDEOS[s.id] || []).some(x => x[1] === v[1]));
      $('.lesson-links', art).innerHTML = D.videoPills(sx.id, D.IC_PLAY) + D.peoplePills(sx.id);
      const nb = $(`.pill.yt[data-v="${v[1]}"]`, art); if (nb) nb.classList.add('playing');
      const w = $('#vw', panel); w.classList.toggle('on', !!S.watched[v[1]]); w.textContent = S.watched[v[1]] ? '✓ Watched' : 'Mark as watched'; w.setAttribute('aria-pressed', !!S.watched[v[1]]);
    };
    $('#vx', panel).onclick = () => { panel.remove(); $$('.pill.yt', art).forEach(x => x.classList.remove('playing')); };
  }

  // ================= 2. BOOKMARKS & NOTES =================
  const STAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/></svg>';
  const PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>';
  const itemOf = (secId, key) => { const sx = SECS.find(s => s.id === secId); return sx && sx.body.find(it => it.lab && D.slug(it.lab) === key); };
  function decorate(sx, art) {
    $$('.box > .lab[id]', art).forEach(lab => {
      const box = lab.parentElement, key = lab.id, m = S.marks[key];
      const bar = document.createElement('div'); bar.className = 'bm';
      bar.innerHTML = `<button class="st ${m && m.star ? 'on' : ''}" aria-pressed="${!!(m && m.star)}" aria-label="Bookmark ${esc(lab.textContent)}">${STAR}</button><button class="nt ${m && m.note ? 'on' : ''}" aria-label="Note on ${esc(lab.textContent)}">${PEN}</button>`;
      box.classList.add('has-bm'); box.prepend(bar);
      if (m && m.note) noteBox(box, key, sx.id, false);
      $('.st', bar).onclick = () => { const r = S.marks[key] || (S.marks[key] = { sec: sx.id, t: Date.now() }); r.star = !r.star; clean(key); D.saveS(); $('.st', bar).classList.toggle('on', !!r.star); $('.st', bar).setAttribute('aria-pressed', !!r.star); D.toast(r.star ? 'Saved to your bookmarks' : 'Removed from bookmarks', 1600); };
      $('.nt', bar).onclick = () => { const ex = $('.note-ed', box); if (ex) { ex.querySelector('textarea').focus(); return; } noteBox(box, key, sx.id, true); };
    });
  }
  function noteBox(box, key, sec, focus) {
    const d = document.createElement('div'); d.className = 'note-ed';
    d.innerHTML = `<label>My note</label><textarea rows="3" placeholder="Write it in your own words, add an example, or a reminder for the exam">${esc((S.marks[key] && S.marks[key].note) || '')}</textarea>`;
    box.appendChild(d);
    const ta = $('textarea', d);
    ta.oninput = () => { const r = S.marks[key] || (S.marks[key] = { sec, t: Date.now() }); r.note = ta.value; r.t = Date.now(); clean(key); D.saveS(); const nb = box.querySelector('.bm .nt'); if (nb) nb.classList.toggle('on', !!ta.value.trim()); };
    if (focus) ta.focus();
  }
  const clean = key => { const r = S.marks[key]; if (r && !r.star && !(r.note || '').trim()) delete S.marks[key]; };
  SCR.saved = view => {
    const keys = Object.keys(S.marks).filter(k => itemOf(S.marks[k].sec, k));
    keys.sort((a, b) => SECS.findIndex(s => s.id === S.marks[a].sec) - SECS.findIndex(s => s.id === S.marks[b].sec));
    view.innerHTML = `<section class="scr"><h1 class="big">Saved</h1><p class="sub-lead">Definitions and theorems you starred or wrote a note on. Tap the star or pen on any box in a lesson to add one.</p>
${keys.length ? keys.map(k => { const r = S.marks[k], it = itemOf(r.sec, k); return `<div class="box ${it.k}" data-k="${k}"><span class="lab">${it.lab}</span>${it.html}${r.note ? `<div class="mynote"><b>My note</b><br>${esc(r.note).replace(/\n/g, '<br>')}</div>` : ''}<p class="row" style="margin-top:8px"><a class="btn sm" style="display:inline-flex;align-items:center;text-decoration:none" href="#s${r.sec}" data-a="${k}">Open in ${sid(r.sec)}</a>${r.star ? '<button class="btn sm un">Remove star</button>' : ''}</p></div>`; }).join('') : '<p class="empty">Nothing saved yet.</p>'}</section>`;
    D.on(view.firstElementChild, 'click', 'a[data-a]', a => { D.pendingAnchor = a.dataset.a; });
    D.on(view.firstElementChild, 'click', '.un', b => { const k = b.closest('[data-k]').dataset.k; S.marks[k].star = false; clean(k); D.saveS(); SCR.saved(view); });
  };
  SCR.saved.title = 'Saved';

  // ================= 3. EXAM COUNTDOWN & PLAN =================
  D.daysLeft = () => { if (!S.set.examDate) return null; return Math.round((dateOf(S.set.examDate) - dateOf(D.today())) / DAY); };
  D.plan = () => {
    const left = D.daysLeft(); if (left == null || left < 0) return null;
    const todo = SECS.filter(x => !(prog[x.id] && prog[x.id].done));
    const reserve = left >= 5 ? 2 : left >= 2 ? 1 : 0, studyDays = Math.max(1, left - reserve);
    const per = Math.ceil(todo.length / studyDays) || 0;
    const days = [];
    for (let i = 0; i < left; i++) {
      const d = new Date(); d.setDate(d.getDate() + i);
      const ls = i < studyDays ? todo.slice(i * per, (i + 1) * per) : [];
      const tasks = [];
      ls.forEach(x => tasks.push({ h: '#s' + x.id, t: `Lesson ${sid(x.id)} ${x.title}`, s: (D.VIDEOS[x.id] || []).length ? 'Watch the lecture, then finish the quiz' : 'Read it and finish the quiz' }));
      if (i >= studyDays || !ls.length) {
        tasks.push({ h: '#exam', t: 'Take a timed practice exam', s: 'Whole course, 20 questions' });
        tasks.push({ h: '#me', t: 'Review your weak topics', s: 'From your Progress page' });
        tasks.push({ h: '#sheet', t: 'Read the cheat sheets', s: 'One page per chapter' });
      }
      tasks.push({ h: '#cards', t: 'Flashcards', s: i === 0 ? `${D.dueCount()} due today, plus new cards` : 'Cards due that day' });
      if (ls.length) { const g = Object.entries(D.GEN).find(([, x]) => ls.some(l => l.ch === +x.sec[0])); if (g) tasks.push({ h: '#gen/' + g[0], t: `Practice: ${g[1].t}`, s: '5 problems' }); }
      days.push({ d, i, tasks });
    }
    return { left, todo: todo.length, per, days };
  };
  SCR.plan = view => {
    const p = D.plan(), left = D.daysLeft();
    const dateRow = `<div class="list"><div class="li toggle"><span>Exam date</span><input type="date" class="t" id="ed" value="${S.set.examDate || ''}" min="${D.today()}" aria-label="Exam date"></div></div>`;
    let body;
    if (left == null) body = `<p class="sub-lead">Enter the date of your exam and I'll spread the remaining lessons over the days you have, leaving the last days for review.</p>${dateRow}`;
    else if (left < 0) body = `<p class="sub-lead">That exam date has passed. Set the next one.</p>${dateRow}`;
    else if (left === 0) body = `<div class="count"><b>Today</b><span>is exam day${nm() ? ', ' + esc(nm()) : ''}. Good luck!</span></div><p class="sub-lead">Light review only: skim your cheat sheets and saved items, then rest.</p><div class="tiles"><a class="tile" href="#sheet"><b>Cheat sheets</b><small>One page per chapter</small></a><a class="tile" href="#saved"><b>Saved</b><small>Your bookmarks and notes</small></a></div>${dateRow}`;
    else body = `<div class="count"><b>${left}</b><span>day${left > 1 ? 's' : ''} to your exam · ${fmtDate(dateOf(S.set.examDate))}</span></div>
<p class="sub-lead">${p.todo ? `${p.todo} lessons left: about ${p.per} a day, then review.` : 'Every lesson is done. The plan is all review now.'}</p>
${p.days.slice(0, 60).map(day => `<div class="chg"><b>${day.i === 0 ? 'Today' : day.i === 1 ? 'Tomorrow' : fmtDate(day.d)}</b></div><div class="list">${day.tasks.map(t => `<a href="${t.h}"><div class="tx">${esc(t.t)}<small>${esc(t.s)}</small></div><span class="chev">›</span></a>`).join('')}</div>`).join('')}
<h2>Change the date</h2>${dateRow}`;
    view.innerHTML = `<section class="scr"><h1 class="big">Study plan</h1>${body}</section>`;
    const ed = $('#ed', view); if (ed) ed.onchange = () => { S.set.examDate = ed.value; D.saveS(); SCR.plan(view); };
  };
  SCR.plan.title = 'Study plan';

  // ================= 4. CHEAT SHEETS =================
  SCR.sheet = (view, arg) => {
    const c = +arg;
    if (!c || !CH[c - 1]) {
      view.innerHTML = `<section class="scr"><h1 class="big">Cheat sheets</h1><p class="sub-lead">Every definition and theorem of a chapter on one page. Print it or save it as a PDF.</p><div class="list">${CH.map(ch => { const n = SECS.filter(x => x.ch === ch.n).reduce((a, x) => a + x.body.filter(it => it.lab && (it.k === 'def' || it.k === 'thm')).length, 0); return `<a href="#sheet/${ch.n}"><div class="ic">${ch.n}</div><div class="tx">${esc(ch.t)}<small>${n} definitions and theorems</small></div><span class="chev">›</span></a>`; }).join('')}</div></section>`;
      return;
    }
    const ch = CH[c - 1];
    view.innerHTML = `<section class="scr sheet"><div class="kick noprint">Cheat sheet</div><h1 class="big">Chapter ${c}: ${esc(ch.t)}</h1><p class="row noprint"><button class="btn pri" id="pr">Print or save as PDF</button>${c < 9 ? `<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="#sheet/${c + 1}">Chapter ${c + 1} ›</a>` : ''}</p>
<p class="pnote">Discrete Mathematics · after Dr. Daoud Siniora's lecture notes · numbering as in the notes</p>
${SECS.filter(x => x.ch === c).map(x => `<h2>${sid(x.id)} ${x.title}</h2><div class="sgrid">${x.body.filter(it => it.lab && (it.k === 'def' || it.k === 'thm')).map(it => `<div class="box ${it.k}"><span class="lab">${it.lab}</span>${it.html}</div>`).join('')}</div>`).join('')}</section>`;
    $('#pr', view).onclick = () => print();
  };
  SCR.sheet.title = a => a ? `Cheat sheet · Ch ${a}` : 'Cheat sheets';

  // ================= 5. REMINDERS =================
  const icsFor = t => {
    const [h, m] = t.split(':').map(Number), d = D.today().replace(/-/g, ''), e = h * 60 + m + 30;
    const hm = x => String(Math.floor(x / 60) % 24).padStart(2, '0') + String(x % 60).padStart(2, '0');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Discrete Math course//EN', 'BEGIN:VEVENT', `UID:dm-study-${Date.now()}@discrete-math-app`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART:${d}T${hm(h * 60 + m)}00`, `DTEND:${d}T${hm(Math.min(e, 1439))}00`, 'RRULE:FREQ=DAILY', 'SUMMARY:Study Discrete Math', 'DESCRIPTION:Flashcards and a lesson: https://eyaddsamehh.github.io/discrete-math-app/', 'URL:https://eyaddsamehh.github.io/discrete-math-app/', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Time to study Discrete Math', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  };
  D.downloadIcs = t => download('discrete-math-study-reminder.ics', icsFor(t || S.set.remind || '19:00'), 'text/calendar');
  // the service worker reads this small state file to decide whether to remind
  const pushState = () => {
    if (!('caches' in window)) return;
    const st = { remind: S.set.remind, studied: S.days.includes(D.today()) ? D.today() : '', due: D.dueCount(), name: nm(), last: S.set.lastNotif || '' };
    caches.open('dm-state').then(c => c.put('./__state.json', new Response(JSON.stringify(st), { headers: { 'content-type': 'application/json' } }))).catch(() => {});
  };
  const remindText = () => { const due = D.dueCount(); return { title: `${nm() ? nm() + ', time' : 'Time'} to study Discrete Math`, body: due ? `${due} flashcard${due > 1 ? 's are' : ' is'} due. Ten minutes keeps your streak going.` : `Keep your ${D.streak() || ''}${D.streak() ? '-day ' : ''}streak going with one lesson or a few practice problems.` }; };
  const showRemind = () => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const { title, body } = remindText();
    S.set.lastNotif = D.today(); D.saveS();
    (navigator.serviceWorker ? navigator.serviceWorker.ready : Promise.reject()).then(r => r.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'dm-remind' })).catch(() => { try { new Notification(title, { body, icon: 'icons/icon-192.png' }); } catch (e) {} });
  };
  const checkRemind = () => {
    if (!S.set.remind || S.set.lastNotif === D.today() || S.days.includes(D.today())) return;
    const [h, m] = S.set.remind.split(':').map(Number), now = new Date();
    if (now.getHours() * 60 + now.getMinutes() >= h * 60 + m) showRemind();
  };
  setInterval(checkRemind, 60e3); setTimeout(checkRemind, 4000);
  D.enableRemind = async t => {
    S.set.remind = t; D.saveS();
    if (!t) return 'off';
    let perm = 'Notification' in window ? Notification.permission : 'unsupported';
    if (perm === 'default') perm = await Notification.requestPermission();
    try { const r = await navigator.serviceWorker.ready; if ('periodicSync' in r) { const s = await navigator.permissions.query({ name: 'periodic-background-sync' }); if (s.state === 'granted') await r.periodicSync.register('dm-remind', { minInterval: 4 * 3600e3 }); } } catch (e) {}
    pushState();
    return perm;
  };

  // ================= 6. ACHIEVEMENTS =================
  const doneN = () => SECS.filter(x => prog[x.id] && prog[x.id].done).length;
  const chDone = c => SECS.filter(x => x.ch === c).every(x => prog[x.id] && prog[x.id].done);
  const genRight = () => Object.values(S.gen).reduce((a, r) => a + r.c, 0);
  const learned = () => Object.values(S.cards).filter(x => x.n >= 2).length;
  D.BADGES = [
    ['first', '🌱', 'First step', 'Finish your first lesson', () => doneN() >= 1],
    ...CH.map(c => ['ch' + c.n, '📘', `${c.t} done`, `Finish every lesson in Chapter ${c.n}`, () => chDone(c.n)]),
    ['all', '🎓', 'Whole course', 'Finish all 30 lessons', () => doneN() === SECS.length],
    ['s3', '🔥', 'On a roll', 'Study 3 days in a row', () => D.streak() >= 3],
    ['s7', '🔥', 'One week strong', 'Study 7 days in a row', () => D.streak() >= 7],
    ['s30', '🏆', 'Unstoppable', 'Study 30 days in a row', () => D.streak() >= 30],
    ['ex1', '⏱️', 'Under pressure', 'Finish your first exam', () => S.exams.length >= 1],
    ['ex80', '⭐', 'Exam ready', 'Score 80% or more on an exam of 15+ questions', () => S.exams.some(e => e.n >= 15 && e.c / e.n >= 0.8)],
    ['ex100', '💯', 'Perfect paper', 'Score 100% on an exam of 10+ questions', () => S.exams.some(e => e.n >= 10 && e.c === e.n)],
    ['c25', '🃏', 'Card shark', 'Learn 25 flashcards', () => learned() >= 25],
    ['c100', '🧠', 'Memory palace', 'Learn 100 flashcards', () => learned() >= 100],
    ['p25', '🧮', 'Problem solver', 'Get 25 practice problems right', () => genRight() >= 25],
    ['pall', '🧩', 'All-rounder', 'Get at least one right in every practice type', () => Object.keys(D.GEN).every(k => S.gen[k] && S.gen[k].c > 0)],
    ['v10', '🎬', 'Front row', 'Watch 10 lectures', () => Object.keys(S.watched).length >= 10],
    ['vall', '🍿', 'Every lecture', 'Watch all 65 lectures', () => allVideos.every(v => S.watched[v[1]])],
    ['pr1', '✍️', 'Q.E.D.', 'Complete a proof in the proof builder', () => Object.keys(S.proofs).length >= 1],
    ['prall', '📜', 'Proof master', 'Complete every proof in the proof builder', () => D.PROOFS.every(p => S.proofs[p.k])],
    ['bm1', '🔖', 'Note taker', 'Save a bookmark or write a note', () => Object.keys(S.marks).length >= 1]
  ];
  const earnedNow = () => D.BADGES.filter(b => { try { return b[4](); } catch (e) { return false; } }).map(b => b[0]);
  let checking = false;
  const checkBadges = (quiet) => {
    if (checking) return; checking = true;
    const now = earnedNow(), had = S.badges || null;
    if (!had) { S.badges = Object.fromEntries(now.map(k => [k, Date.now()])); quiet = true; }
    const fresh = now.filter(k => !S.badges[k]);
    fresh.forEach(k => S.badges[k] = Date.now());
    if (fresh.length) { rawSaveS(); if (!quiet) { const b = D.BADGES.find(x => x[0] === fresh[0]); D.toast(`<span class="bi">${b[1]}</span><span><b>Achievement unlocked</b><br>${esc(b[2].replace(/\.$/, ''))}${nm() ? `. Nice, ${esc(nm())}!` : ''}</span>`, 4200); } }
    checking = false;
  };
  const rawSaveS = D.saveS;
  let pushT;
  D.saveS = () => { rawSaveS(); checkBadges(); clearTimeout(pushT); pushT = setTimeout(pushState, 800); };
  const rawSave = D.save; D.save = () => { rawSave(); checkBadges(); };
  setTimeout(() => { checkBadges(true); pushState(); }, 0);
  SCR.badges = view => {
    const got = S.badges || {};
    const n = D.BADGES.filter(b => got[b[0]]).length;
    view.innerHTML = `<section class="scr"><h1 class="big">Achievements</h1><p class="sub-lead">${n} of ${D.BADGES.length} unlocked${nm() ? `, ${esc(nm())}` : ''}.</p>
<div class="pbar" style="margin-bottom:16px"><i style="width:${100 * n / D.BADGES.length}%"></i></div>
<div class="badges">${D.BADGES.map(b => `<div class="bd ${got[b[0]] ? 'got' : ''}"><span class="bi" aria-hidden="true">${b[1]}</span><b>${esc(b[2])}</b><small>${esc(b[3])}</small>${got[b[0]] ? `<small class="when">${new Date(got[b[0]]).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</small>` : '<small class="when">Locked</small>'}</div>`).join('')}</div></section>`;
  };
  SCR.badges.title = 'Achievements';

  // ================= 7. PROOF BUILDER =================
  D.PROOFS = [
    { k: 'sum', sec: '3-2', t: '1 + 2 + … + n = n(n + 1)/2', kind: 'Mathematical induction', steps: [
      'Let P(n) be the statement 1 + 2 + … + n = n(n + 1)/2.',
      'Basis step: P(1) is true, because 1 = 1·2/2.',
      'Inductive step: assume P(k) is true for some k ≥ 1, that is, 1 + 2 + … + k = k(k + 1)/2.',
      'Then 1 + 2 + … + k + (k + 1) = k(k + 1)/2 + (k + 1) by the inductive hypothesis.',
      'This equals (k + 1)(k + 2)/2, which is exactly P(k + 1).',
      'By mathematical induction, P(n) is true for every positive integer n.'],
      bad: [['Assume P(n) is true for every n, so in particular P(k + 1) is true.', 'This assumes what we want to prove. The hypothesis is only P(k) for one k.']] },
    { k: 'odd', sec: '3-2', t: '1 + 3 + … + (2n − 1) = n²', kind: 'Mathematical induction', steps: [
      'Let P(n) be the statement 1 + 3 + … + (2n − 1) = n².',
      'Basis step: P(1) is true, because 1 = 1².',
      'Inductive step: assume P(k) is true, that is, 1 + 3 + … + (2k − 1) = k².',
      'Adding the next odd number 2k + 1: 1 + 3 + … + (2k − 1) + (2k + 1) = k² + 2k + 1.',
      'Since k² + 2k + 1 = (k + 1)², this is P(k + 1).',
      'By mathematical induction, P(n) is true for every positive integer n.'],
      bad: [['P(2) and P(3) also hold, so P(n) holds for every n.', 'Checking examples is not a proof: it says nothing about all n.']] },
    { k: 'div3', sec: '3-2', t: '3 divides n³ − n for every positive integer n', kind: 'Mathematical induction', steps: [
      'Let P(n) be the statement 3 | n³ − n.',
      'Basis step: 1³ − 1 = 0 = 3·0, so P(1) is true.',
      'Inductive step: assume 3 | k³ − k for some k ≥ 1.',
      'Expanding, (k + 1)³ − (k + 1) = (k³ − k) + 3(k² + k).',
      'Both terms are divisible by 3, so 3 | (k + 1)³ − (k + 1), which is P(k + 1).',
      'By mathematical induction, 3 | n³ − n for every positive integer n.'],
      bad: [['(k + 1)³ − (k + 1) = k³ + 1 − k − 1 = k³ − k.', '(k + 1)³ is not k³ + 1: it is k³ + 3k² + 3k + 1.']] },
    { k: 'fta', sec: '3-3', t: 'Every integer n ≥ 2 is a product of primes', kind: 'Strong induction', steps: [
      'Let P(n) be the statement "n can be written as a product of primes".',
      'Basis step: P(2) is true, since 2 is itself prime.',
      'Inductive step: assume P(j) is true for every j with 2 ≤ j ≤ k.',
      'If k + 1 is prime, then P(k + 1) is true.',
      'Otherwise k + 1 = ab with 2 ≤ a ≤ b ≤ k.',
      'By the hypothesis, a and b are products of primes, so k + 1 = ab is one too.',
      'By strong induction, P(n) is true for every n ≥ 2.'],
      bad: [['Assume only P(k). Then k + 1 = k · 1 is a product of primes.', 'Ordinary induction is not enough here, and 1 is not a prime.']] },
    { k: 'oddsum', sec: '2-3', t: 'The sum of two odd integers is even', kind: 'Direct proof', steps: [
      'Let m and n be odd integers.',
      'Then m = 2a + 1 and n = 2b + 1 for some integers a and b.',
      'So m + n = 2a + 2b + 2.',
      'That is, m + n = 2(a + b + 1), where a + b + 1 is an integer.',
      'Hence m + n is even.'],
      bad: [['Take m = 3 and n = 5: then m + n = 8 is even.', 'One example does not prove a statement about all odd integers.']] },
    { k: 'sq', sec: '2-3', t: 'If n² is even, then n is even', kind: 'Proof by contraposition', steps: [
      'We prove the contrapositive: if n is odd, then n² is odd.',
      'Suppose n is odd, so n = 2k + 1 for some integer k.',
      'Then n² = 4k² + 4k + 1.',
      'So n² = 2(2k² + 2k) + 1, which is odd.',
      'The contrapositive is true, so if n² is even then n is even.'],
      bad: [['We prove the converse: if n is even, then n² is even.', 'The converse is a different statement. Only the contrapositive is equivalent.']] },
    { k: 'root2', sec: '2-3', t: '√2 is irrational', kind: 'Proof by contradiction', steps: [
      'Suppose, for a contradiction, that √2 is rational.',
      'Then √2 = a/b for integers a, b with b ≠ 0 and the fraction in lowest terms.',
      'Squaring gives a² = 2b², so a² is even, and therefore a is even.',
      'Write a = 2c. Then 4c² = 2b², so b² = 2c² and b is even too.',
      'Both a and b are even, which contradicts lowest terms.',
      'Therefore √2 is irrational.'],
      bad: [['Since a² is even, a is odd.', 'If a² is even then a is even (an odd number squared is odd).']] },
    { k: 'primes', sec: '5-3', t: 'There are infinitely many primes', kind: 'Proof by contradiction', steps: [
      'Suppose, for a contradiction, that there are only finitely many primes p₁, p₂, …, pₙ.',
      'Let Q = p₁p₂⋯pₙ + 1.',
      'Since Q > 1, Q has a prime divisor p.',
      'That prime p is one of p₁, …, pₙ, so p divides p₁p₂⋯pₙ.',
      'Then p divides Q − p₁p₂⋯pₙ = 1, which is impossible.',
      'Therefore there are infinitely many primes.'],
      bad: [['So Q is a prime that is not on the list.', 'Q need not be prime (2·3·5·7·11·13 + 1 = 30031 = 59·509). We only need a prime divisor of Q.']] }
  ];
  SCR.proofs = (view, arg) => {
    const pf = D.PROOFS.find(p => p.k === arg);
    if (!pf) {
      view.innerHTML = `<section class="scr"><h1 class="big">Proof builder</h1><p class="sub-lead">Put the steps of a proof in the right order. One step in each pool is a trap: leave it out.</p><div class="list">${D.PROOFS.map(p => `<a href="#proofs/${p.k}"><div class="ic ${S.proofs[p.k] ? 'done' : ''}">${S.proofs[p.k] ? '✓' : sid(p.sec)}</div><div class="tx">${esc(p.t)}<small>${p.kind} · ${esc(secT(p.sec))}</small></div><span class="chev">›</span></a>`).join('')}</div></section>`;
      return;
    }
    const pool = D.shuffle([...pf.steps.map((t, i) => ({ t, i })), ...pf.bad.map((b, j) => ({ t: b[0], bad: j }))]);
    let placed = [], checked = false, tries = 0;
    const draw = () => {
      const left = pool.filter(x => !placed.includes(x));
      view.innerHTML = `<section class="scr"><div class="kick">${pf.kind} · ${esc(secT(pf.sec))}</div><h1 class="big" style="font-size:clamp(26px,5vw,38px)">Prove: ${esc(pf.t)}</h1>
<h2 style="font-size:20px">Your proof</h2><ol class="pf mine">${placed.length ? placed.map((x, i) => { let cls = '', fb = ''; if (checked) { if (x.bad != null) { cls = 'bad'; fb = pf.bad[x.bad][1]; } else if (x.i === i) cls = 'good'; else { cls = 'mid'; fb = 'A real step, but not in this position.'; } } return `<li><button data-p="${i}" class="${cls}">${esc(x.t)}${fb ? `<small>${esc(fb)}</small>` : ''}</button></li>`; }).join('') : '<li class="ph">Tap the steps below in order</li>'}</ol>
<h2 style="font-size:20px">Steps</h2><div class="pf pool">${left.map(x => `<button data-q="${pool.indexOf(x)}">${esc(x.t)}</button>`).join('') || '<p class="empty">All steps used.</p>'}</div>
<div id="pfb"></div>
<p class="row"><button class="btn pri" id="pc" ${placed.length ? '' : 'disabled'}>Check</button><button class="btn" id="pu" ${placed.length ? '' : 'disabled'}>Undo</button><button class="btn" id="ps">Show answer</button></p></section>`;
      const root = view.firstElementChild;
      D.on(root, 'click', '.pool button', b => { placed.push(pool[+b.dataset.q]); checked = false; draw(); });
      D.on(root, 'click', '.mine button', b => { placed.splice(+b.dataset.p, 1); checked = false; draw(); });
      $('#pu', view).onclick = () => { placed.pop(); checked = false; draw(); };
      $('#ps', view).onclick = () => { placed = pf.steps.map((t, i) => pool.find(x => x.i === i)); checked = true; tries = 99; draw(); $('#pfb', view).innerHTML = '<p>Here is the full proof. Try another one, or come back to this later without looking.</p>'; };
      $('#pc', view).onclick = () => {
        checked = true; tries++;
        const ok = placed.length === pf.steps.length && placed.every((x, i) => x.i === i);
        draw();
        if (ok) {
          const first = !S.proofs[pf.k];
          if (tries < 99) { S.proofs[pf.k] = Date.now(); D.track(pf.sec, tries === 1); }
          const nx = D.PROOFS[(D.PROOFS.indexOf(pf) + 1) % D.PROOFS.length];
          $('#pfb', view).innerHTML = `<div class="out"><span class="ok">Proof complete${nm() ? ', ' + esc(nm()) : ''}! ∎</span> ${tries === 1 ? 'First try.' : `Done in ${tries} checks.`}${first ? '' : ''} <a href="#proofs/${nx.k}">Next proof ›</a></div>`;
        } else {
          const good = placed.filter((x, i) => x.i === i).length;
          $('#pfb', view).innerHTML = `<div class="out">${good} of ${pf.steps.length} steps in the right place.${placed.some(x => x.bad != null) ? ' One step you used is not valid (red).' : ''}${placed.length < pf.steps.length ? ` The proof needs ${pf.steps.length} steps.` : ''} Tap a step to take it out.</div>`;
        }
      };
    };
    draw();
  };
  SCR.proofs.title = a => { const p = D.PROOFS.find(x => x.k === a); return p ? p.kind : 'Proof builder'; };

  // ================= 9. BACKUP =================
  D.exportBackup = () => {
    const data = { app: 'discrete-math-siniora', v: 1, at: new Date().toISOString(), progress: JSON.parse(localStorage.getItem('dm-siniora-progress-v1') || '{}'), stats: JSON.parse(localStorage.getItem('dm-stats-v1') || '{}') };
    download(`discrete-math-backup-${D.today()}.json`, JSON.stringify(data), 'application/json');
  };
  D.importBackup = file => new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (d.app !== 'discrete-math-siniora' || typeof d.progress !== 'object' || typeof d.stats !== 'object') throw new Error('This file is not a backup from this app.');
        localStorage.setItem('dm-siniora-progress-v1', JSON.stringify(d.progress));
        localStorage.setItem('dm-stats-v1', JSON.stringify(d.stats));
        ok(d);
      } catch (e) { no(e); }
    };
    r.onerror = () => no(new Error('Could not read the file.'));
    r.readAsText(file);
  });

  // ---------- lesson hook ----------
  D.peoplePills = id => D.peopleFor(id).map(p => `<a class="pill" href="#people/${p.k}"><span class="av" style="width:24px;height:24px;font-size:11px;background:${p.c}">${D.initials(p.n)}</span>${esc(p.n)}</a>`).join('');
  D.lessonExtras = (sx, art) => {
    D.on(art, 'click', '.pill.yt[data-v]', b => openVideo(art, b));
    decorate(sx, art);
    const pr = D.PROOFS.filter(p => p.sec === sx.id);
    if (pr.length) {
      const q = $('.quiz', art) || $('.pn', art);
      const d = document.createElement('div'); d.className = 'box note';
      d.innerHTML = `<span class="lab">Build a proof</span><p>Put the steps of a proof from this lesson in order:</p><p class="row">${pr.map(p => `<a class="btn sm" style="display:inline-flex;align-items:center;text-decoration:none" href="#proofs/${p.k}">${S.proofs[p.k] ? '✓ ' : ''}${esc(p.t)}</a>`).join('')}</p>`;
      q.before(d);
    }
  };
})();
