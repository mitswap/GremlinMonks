{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const isDark = () => root.dataset.theme !== 'light';
const rand = (a, b) => a + Math.random() * (b - a);

/* ---------- The creature: one drawing, two moods ---------- */
function creature(robe, skin, as) {
  const ear = side => `<g class="ear ${side}"><path d="${side === 'l'
    ? 'M118 196Q30 150 2 62Q92 78 158 138Z' : 'M282 196Q370 150 398 62Q308 78 242 138Z'}" fill="${skin}"/><path d="${side === 'l'
    ? 'M112 176Q52 138 28 84Q88 100 134 142Z' : 'M288 176Q348 138 372 84Q312 100 266 142Z'}" fill="#1a0b24" opacity=".35"/></g>`;
  return `<svg class="creature" data-as="${as}" viewBox="0 0 400 440" aria-hidden="true">
  <g class="halo"><ellipse cx="200" cy="26" rx="62" ry="15" fill="none" stroke="#ffc145" stroke-width="9"/></g>
  ${ear('l')}${ear('r')}
  <path d="M44 440Q52 326 138 286H262Q348 326 356 440Z" fill="${robe}"/>
  <path d="M44 440Q52 326 138 286L160 440Z" fill="#fff" opacity=".12"/>
  <path d="M200 46Q176 58 148 78Q84 122 84 222Q86 326 200 330Q314 326 316 222Q316 122 252 78Q224 58 200 46Z" fill="${robe}"/>
  <path d="M200 46Q176 58 148 78Q84 122 84 222Q86 270 112 298Q96 180 200 46Z" fill="#fff" opacity=".17"/>
  <ellipse cx="200" cy="218" rx="86" ry="94" fill="#1a0b24"/>
  <path d="M200 142Q272 146 274 222Q270 300 200 304Q130 300 126 222Q128 146 200 142Z" fill="${skin}"/>
  <path d="M130 196Q142 146 200 142Q258 146 270 196Q200 158 130 196Z" fill="#1a0b24" opacity=".3"/>
  <g class="m" fill="none" stroke="#1a0b24" stroke-width="7" stroke-linecap="round"><path d="M146 218Q164 236 182 218M218 218Q236 236 254 218M180 264Q200 278 220 264"/></g>
  <g class="g"><g class="lid"><circle cx="164" cy="214" r="29" fill="#ffc145"/><circle cx="236" cy="214" r="29" fill="#ffc145"/>
    <g class="look"><ellipse cx="164" cy="214" rx="9" ry="19" fill="#1a0b24"/><ellipse cx="236" cy="214" rx="9" ry="19" fill="#1a0b24"/></g></g>
    <path d="M144 256Q200 278 256 256Q246 296 200 296Q154 296 144 256Z" fill="#1a0b24"/>
    <path d="M160 262L169 279L179 265ZM221 265L231 279L240 262ZM190 268L200 280L210 268Z" fill="#fff6ec"/></g>
  <path d="M196 230Q200 236 204 230" fill="none" stroke="#1a0b24" stroke-width="6" stroke-linecap="round"/>
  <path d="M138 316Q200 392 262 316" fill="none" stroke="#ffdf9c" stroke-width="9" stroke-dasharray="1 15" stroke-linecap="round"/>
  <g transform="translate(200 356)"><rect x="-15" y="0" width="30" height="36" rx="6" fill="#ffc145"/><rect x="-10" y="36" width="20" height="19" fill="#fff6ec"/><path d="M-5 43h3v6h-3zM2 43h3v6h-3z" fill="#1a0b24"/></g>
  </svg>`;
}

/* ---------- Rose window ---------- */
{
  const hues = ['#d6246e', '#ffb020', '#1f5fd6', '#0c9f8a', '#e0452b', '#7a1f8f'];
  const at = (r, a) => [300 + r * Math.cos(a), 300 + r * Math.sin(a)].map(n => n.toFixed(1)).join(' ');
  let n = 0;
  const pane = (d, c) => `<path class="pane" data-n="${n}" fill="${c}" d="${d}" style="--i:${n++};--x:${rand(-460, 460) | 0}px;--y:${rand(-400, 400) | 0}px;--r:${rand(-90, 90) | 0}deg"/>`;
  const petals = (k, r1, r2, r3, shift) => Array.from({ length: k }, (_, i) => {
    const a = i / k * Math.PI * 2, w = Math.PI / k;
    return pane(`M${at(r1, a - w)}A${r1} ${r1} 0 0 1 ${at(r1, a + w)}L${at(r2, a + w)}Q${at(r3, a + w * .7)} ${at(r3, a)}Q${at(r3, a - w * .7)} ${at(r2, a - w)}Z`, hues[(i + shift) % 6]);
  }).join('');
  const gems = Array.from({ length: 12 }, (_, i) => {
    const a = (i + .5) / 12 * Math.PI * 2, [x, y] = at(268, a).split(' ').map(Number);
    return pane(`M${x - 21} ${y}a21 21 0 1 0 42 0a21 21 0 1 0 -42 0Z`, hues[(i * 5 + 2) % 6]);
  }).join('');
  $('#panes').innerHTML = `<svg viewBox="0 0 600 600" aria-hidden="true"><g class="ring">${petals(12, 186, 250, 300, 0)}${gems}</g><g class="ring back">${petals(18, 112, 178, 192, 3)}</g><circle cx="300" cy="300" r="112" fill="var(--glass)" stroke="var(--lead)" stroke-width="7"/></svg>`;
  $('#mascot').innerHTML = creature('#8f1238', '#8ccf9a', isDark() ? 'gremlin' : 'monk');
}
/* Every pane is a note on a pentatonic scale, so nothing sounds wrong. */
let audio;
$('#panes').addEventListener('click', e => {
  const p = e.target.closest('.pane'); if (!p) return;
  p.classList.add('hit'); setTimeout(() => p.classList.remove('hit'), 260);
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    const step = +p.dataset.n % 15, f = 220 * 2 ** ((Math.floor(step / 5) * 12 + [0, 2, 4, 7, 9][step % 5]) / 12), t = audio.currentTime;
    [[1, .16], [2.76, .05]].forEach(([m, v]) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = f * m; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + 1.6 / m);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 1.7);
    });
  } catch (err) { /* no sound available, the pane still lights up */ }
});

$$('h1 .line').forEach((l, k) => l.innerHTML = [...l.textContent].map((c, i) => `<span style="--i:${i + k * 6};--r:${rand(-16, 16) | 0}deg">${c}</span>`).join(''));

/* ---------- Theme ---------- */
const label = () => {
  $('#modeText').textContent = isDark() ? 'Dark mode' : 'Light mode';
  $('#mode').setAttribute('aria-label', isDark() ? 'Dark mode is on. Switch to light mode' : 'Light mode is on. Switch to dark mode');
  $('#mascot svg').dataset.as = isDark() ? 'gremlin' : 'monk';
};
label();
new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
function setTheme(t, from) {
  if (t === root.dataset.theme) return;
  const apply = () => { root.dataset.theme = t; label(); paint?.(true); try { localStorage.setItem('gm-theme', t) } catch (e) {} };
  if (calm || !document.startViewTransition) return apply();
  const b = from.getBoundingClientRect();
  root.style.setProperty('--tx', b.x + b.width / 2 + 'px'); root.style.setProperty('--ty', b.y + b.height / 2 + 'px');
  root.classList.add('vt-theme');
  document.startViewTransition(apply).finished.finally(() => root.classList.remove('vt-theme'));
}
const flip = e => setTheme(isDark() ? 'light' : 'dark', e.currentTarget);
$('#mode').onclick = flip; $('#mascot').onclick = flip;
$$('[data-set]').forEach(b => b.onclick = () => setTheme(b.dataset.set, b));

/* ---------- Achievements and team ----------
   Both live in content.json. Visitors only read it. After signing in with a GitHub
   token that can write to this repository, the owner edits on the page; edits stay
   in that browser until Publish commits content.json and the photos. */
const icons = {
  trophy: 'M-26-34h52v10h18c0 24-10 34-24 36-4 8-10 12-14 14v12h16v10h-44v-10h16v-12c-4-2-10-6-14-14-14-2-24-12-24-36h18zM-26-14h-8c1 8 4 12 9 14zM26-14c0 6 0 10-1 14 5-2 8-6 9-14z',
  medal: 'M-24-46h18l6 16 6-16h18l-14 32a26 26 0 1 1-20 0zM0-2a14 14 0 1 0 .1 0z',
  star: 'M0-42 12-14 42-12 19 8 27 38 0 22-27 38-19 8-42-12-12-14z',
  bolt: 'M8-44-28 8H-4L-10 44 28-10H4z',
  heart: 'M0 38C-60 0-40-38-18-36-8-36-2-28 0-22 2-28 8-36 18-36 40-38 60 0 0 38z'
};
const glassSets = {
  Amber: ['#ffb020', '#e0452b', '#8f1238', '#ffdf8a'], Sapphire: ['#1f5fd6', '#12a5a0', '#13296b', '#9fe3ff'],
  Rose: ['#d6246e', '#ff8a5c', '#5a1450', '#ffc4d3'], Emerald: ['#0c8f72', '#ffb020', '#0a4a55', '#b9f0cf'],
  Plum: ['#7a1f8f', '#d6246e', '#2b1466', '#f0c2ff'], Storm: ['#3b5b8c', '#e0452b', '#1a2440', '#d9e6f7']
};
const web = u => /^https?:\/\//i.test(u || '') ? u : '';
const justSent = {};   // photos published in this tab, shown until GitHub Pages serves them
const pic = u => justSent[u] || (/^(data:image\/|images\/|https:\/\/)/i.test(u || '') ? u : '');
const chips = l => l?.length ? `<ul class="chips">${l.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : '';

function art(a, i = 0) {
  // Repeatable shards, seeded by the item's id: jittered rings around the icon, joined into panes.
  let s = [...String(a.id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 99991, 7) * 97 + 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const colors = glassSets[a.glass] || glassSets.Amber, C = [175, 215], K = 11, radii = [62, 128, 205, 300, 520];
  const pts = radii.map((R, k) => Array.from({ length: K }, (_, i) => {
    const t = (i + (k ? (r() - .5) * .7 : 0)) / K * 6.283, q = R * (k ? .88 + r() * .24 : 1);
    return [C[0] + q * Math.cos(t), C[1] + q * Math.sin(t)].map(Math.round);
  }));
  let out = '';
  for (let k = 0; k < 4; k++) for (let i = 0; i < K; i++) {
    const j = (i + 1) % K, A = pts[k][i], B = pts[k][j], D = pts[k + 1][j], E = pts[k + 1][i], pick = () => colors[Math.floor(r() * 4)];
    out += r() > .45 ? `<polygon points="${A} ${B} ${E}" fill="${pick()}"/><polygon points="${B} ${D} ${E}" fill="${pick()}"/>` : `<polygon points="${A} ${B} ${D} ${E}" fill="${pick()}"/>`;
  }
  const cover = pic(a.photos?.[0]);
  return `<span class="art" style="--i:${i % 4}"><svg viewBox="0 0 350 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g>${out}</g><circle cx="175" cy="215" r="66" fill="#1a0b24"/><path transform="translate(175 215)" fill="${colors[3]}" fill-rule="evenodd" d="${icons[a.icon] || icons.trophy}"/></svg>${cover ? `<img class="cover" src="${esc(cover)}" alt="" onerror="this.remove()">` : ''}</span>`;
}
const plaque = a => `<span class="plaque glass">${a.result ? `<span class="place">${esc(a.result)}</span>` : ''}<b>${esc(a.title)}</b>${a.event || a.summary ? `<small>${esc(a.event || a.summary)}</small>` : ''}</span>`;
const tools = id => `<div class="tools" data-id="${esc(id)}"><button class="btn" type="button" data-do="edit">Edit</button><button class="btn" type="button" data-do="-1">Move earlier</button><button class="btn" type="button" data-do="1">Move later</button><button class="btn" type="button" data-do="remove">Remove</button></div>`;
const addCard = (cls, text) => `<button class="${cls} empty glass" type="button" data-add><span class="plus">+</span><span>${text}</span></button>`;

function profile(m) {
  const c = glassSets[m.glass] || glassSets.Amber, photo = pic(m.photos?.[0]);
  const social = [[web(m.github), 'GitHub'], [web(m.linkedin), 'LinkedIn'], [web(m.website), 'Website'], [m.email && 'mailto:' + m.email, 'Email']].filter(x => x[0]);
  return `${photo ? `<span class="portrait"><img src="${esc(photo)}" alt="Portrait of ${esc(m.name)}"></span>`
    : `<button class="poke" type="button" aria-label="Animate the avatar of ${esc(m.name)}">${creature(c[2], c[3], 'monk')}</button>`}
  <h3>${esc(m.name)}</h3>${m.role ? `<p class="role">${esc(m.role)}</p>` : ''}
  ${m.institution || m.department ? `<p class="inst">${m.institution ? `<b>${esc(m.institution)}</b>` : ''}${m.department ? `<span>${esc(m.department)}</span>` : ''}</p>` : ''}
  ${m.bio ? `<p class="bio">${esc(m.bio)}</p>` : ''}${chips(m.skills)}
  ${social.length ? `<div class="social">${social.map(([u, t]) => `<a href="${esc(u)}" ${t === 'Email' ? '' : 'target="_blank" rel="noopener"'}>${t}</a>`).join('')}</div>` : ''}`;
}

/* ---------- State ---------- */
const gallery = $('#gallery'), crew = $('#crew'), dlg = $('#detail'), gate = $('#signin'), G = $('form', gate);
const KEYS = ['achievements', 'team'], same = (a, b) => JSON.stringify(a) === JSON.stringify(b), copyOf = x => JSON.parse(JSON.stringify(x));
const clean = j => Object.fromEntries(KEYS.map(k => [k, Array.isArray(j?.[k]) ? j[k] : []]));
let base = clean(), now = clean(), owner = null, undo = null;   // base = what visitors see, now = the owner's working copy, owner = {repo, token} once signed in
const store = {
  get() { try { return JSON.parse(localStorage.getItem('gm-content')) } catch (e) { return null } },
  set(v) { try { v ? localStorage.setItem('gm-content', JSON.stringify(v)) : localStorage.removeItem('gm-content'); return true } catch (e) { return false } }
};
const changes = () => KEYS.reduce((t, k) => {
  const n = now[k].filter(w => !same(w, base[k].find(b => b.id === w.id))).length + base[k].filter(b => !now[k].some(w => w.id === b.id)).length;
  return t + (n || +!same(now[k], base[k]));
}, 0);
function render() {
  gallery.innerHTML = now.achievements.map((a, i) => `<button class="window" type="button" data-id="${esc(a.id)}">${art(a, i)}${plaque(a)}</button>`).join('')
    + (owner ? addCard('window', 'Add an achievement') : now.achievements.length ? '' : '<div class="window empty glass"><span>Achievements will be published here soon.</span></div>');
  crew.innerHTML = now.team.map(m => `<article class="member glass lit" data-id="${esc(m.id)}">${profile(m)}${owner ? tools(m.id) : ''}</article>`).join('')
    + (owner ? addCard('member', 'Add a team member') : now.team.length ? '' : '<p class="soon">Team profiles will be published here soon.</p>');
  $('.arrows').hidden = now.achievements.length < 2;
  $('#adminBar').hidden = !owner; root.classList.toggle('admin', !!owner);
  const n = changes();
  $('#barMsg').textContent = n ? `${n} unpublished ${n === 1 ? 'change' : 'changes'}, visible only to you.` : 'Signed in. Everything is published.';
  $('#goPublish').disabled = $('#discard').disabled = !n; $('#undo').hidden = !undo;
}
function commit(next, canUndo) {
  if (!owner) return false;
  const before = now; now = next;
  if (!store.set({ base, list: now })) { now = before; render(); $('#barMsg').textContent = 'This browser is out of storage. Publish what you have, then continue.'; return false; }
  undo = canUndo ? before : null; render(); return true;
}
/* Take what is live and lay only my own changes over it, so a colleague's edits survive. */
const mergeList = (was, mine, live) => {
  const kept = mine.filter(w => { const b = was.find(x => x.id === w.id); return !b || !same(b, w) || live.some(l => l.id === w.id); })
    .map(w => { const b = was.find(x => x.id === w.id); return b && same(b, w) ? live.find(l => l.id === w.id) : w; });
  return [...kept, ...live.filter(l => !was.some(b => b.id === l.id) && !kept.some(w => w.id === l.id))];
};
const merge = (was, mine, live) => Object.fromEntries(KEYS.map(k => [k, mergeList(was[k], mine[k], live[k])]));

(async () => {
  try { const r = await fetch('content.json', { cache: 'no-store' }); if (r.ok) base = clean(await r.json()); } catch (e) { /* opened straight from disk */ }
  now = copyOf(base);
  let s = null; try { s = JSON.parse(sessionStorage.getItem('gm-owner')) } catch (e) {}
  if (s) unlock(s); else { render(); if (location.hash === '#admin') askSignIn(); }
  seen.observe(gallery); ask();
})();

/* ---------- Owner sign-in ----------
   The lock is GitHub itself: without write access to this repository nothing can be published. */
const m = location.hostname.match(/^(.+)\.github\.io$/i), first = location.pathname.split('/')[1];
const home = SITE.repo || (m ? `${m[1]}/${first && !first.includes('.') ? first : location.hostname}` : '');
const local = 'claude' in window || /^$|^localhost$|^127\.|(^|\.)(claude\.ai|claudeusercontent\.com)$/.test(location.hostname);
const headers = token => ({ Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' });
const fail = status => Object.assign(new Error(), { status });
function unlock(o) {
  owner = o; let d = store.get();
  if (d) { d.base = clean(d.base); d.list = clean(d.list); }
  if (d?.sent) { if (same(d.list, base) || Date.now() - d.sent > 6e5) store.set(null); else { base = d.list; now = copyOf(base); } }   // Pages needs a minute to catch up
  else if (d && !same(d.list, d.base)) { now = merge(d.base, d.list, base); store.set({ base, list: now }); }
  render();
}
function askSignIn() {
  if (owner) return $('#achievements').scrollIntoView();
  G.elements.repo.value ||= home; $('#repoField').hidden = !!home; $('#trial').hidden = !local; $('.msg', G).textContent = '';
  gate.showModal();
}
$('#adminLink').onclick = e => { e.preventDefault(); askSignIn(); };
$('#cancelSign').onclick = () => gate.close();
$('#trial').onclick = () => { gate.close(); unlock({ trial: true }); $('#achievements').scrollIntoView(); };
G.addEventListener('submit', async e => {
  e.preventDefault();
  const repo = (home || G.elements.repo.value).trim(), token = G.elements.token.value.trim(), msg = $('.msg', G), go = $('.solid', G);
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return msg.textContent = 'Write the repository as username/repository.';
  go.disabled = true; msg.textContent = 'Checking with GitHub…';
  try {
    const r = await fetch('https://api.github.com/repos/' + repo, { headers: headers(token), cache: 'no-store' });
    if (!r.ok) throw fail(r.status);
    if (!(await r.json()).permissions?.push) throw fail(403);
    const o = { repo, token }; try { sessionStorage.setItem('gm-owner', JSON.stringify(o)) } catch (err) {}
    G.elements.token.value = ''; gate.close(); unlock(o); $('#achievements').scrollIntoView();
  } catch (err) {
    msg.textContent = err.status === 401 ? 'GitHub did not accept this token. Check that it is complete and has not expired.'
      : err.status ? 'This token does not have permission to edit this website.' : 'GitHub could not be reached. Sign-in works on your hosted website, not in a preview.';
  } finally { go.disabled = false; }
});
$('#signOut').onclick = () => { owner = undo = null; try { sessionStorage.removeItem('gm-owner') } catch (e) {} now = copyOf(base); render(); };
$('#undo').onclick = () => undo && commit(undo);
$('#discard').onclick = () => { const was = now; now = copyOf(base); store.set(null); undo = was; render(); };

/* ---------- Opening an achievement ---------- */
let opened;
function morph(from, to, change) {
  if (calm || !document.startViewTransition) return change();
  if (from) from.style.viewTransitionName = 'win';
  const vt = document.startViewTransition(() => { if (from) from.style.viewTransitionName = ''; change(); const t = to(); if (t) t.style.viewTransitionName = 'win'; });
  vt.finished.finally(() => $$('.art').forEach(x => x.style.viewTransitionName = ''));
}
gallery.addEventListener('click', e => {
  if (e.target.closest('[data-add]')) return editors.achievements();
  const b = e.target.closest('button.window'); if (!b) return;
  const a = now.achievements.find(w => w.id === b.dataset.id); opened = a.id;
  const photos = (a.photos || []).map(pic).filter(Boolean);
  dlg.innerHTML = `<div class="sheet glass"><button class="close glass" type="button" aria-label="Close">×</button>
    <div class="frame">${art(a)}</div><div class="copy">${a.result ? `<p class="place">${esc(a.result)}</p>` : ''}<h3 id="dTitle">${esc(a.title)}</h3>
    <p>${esc([a.event, a.date].filter(Boolean).join(', '))}</p>
    ${a.summary ? `<p class="solo">${esc(a.summary)}</p>` : ''}
    ${[['Challenge', a.challenge], ['Solution', a.solution], ['Outcome', a.outcome]].filter(x => x[1]).map(([h, t]) => `<h4>${h}</h4><p>${esc(t)}</p>`).join('')}
    ${chips(a.stack)}
    ${photos.length ? `<div class="photos">${photos.map((p, i) => `<img src="${esc(p)}" alt="${esc(a.title)}, photo ${i + 1}" onerror="this.remove()">`).join('')}</div>` : ''}
    ${web(a.link) ? `<a class="btn solid" href="${esc(a.link)}" target="_blank" rel="noopener">View the project</a>` : ''}
    ${owner ? tools(a.id) : ''}</div></div>`;
  morph($('.art', b), () => $('.art', dlg), () => dlg.showModal());
});
const shut = () => dlg.open && morph($('.art', dlg), () => $('.art', $$('.window', gallery).find(w => w.dataset.id === opened)), () => dlg.close());
function act(key, e) {
  const b = e.target.closest('[data-do]'); if (!b) return false;
  const list = [...now[key]], i = list.findIndex(w => w.id === b.closest('.tools').dataset.id), what = b.dataset.do;
  if (dlg.open) dlg.close();
  if (what === 'edit') return editors[key](list[i]);
  if (what === 'remove') list.splice(i, 1);
  else { const j = i + +what; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; }
  commit({ ...now, [key]: list }, true);
}
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.close')) return shut(); act('achievements', e); });
dlg.addEventListener('cancel', e => { e.preventDefault(); shut(); });
crew.addEventListener('click', e => {
  if (e.target.closest('[data-add]')) return editors.team();
  const s = $('svg', e.target.closest('.poke') || document.createElement('i'));
  if (s) s.dataset.as = s.dataset.as === 'monk' ? 'gremlin' : 'monk'; else act('team', e);
});
const slide = d => gallery.scrollBy({ left: d * ($('.window').offsetWidth + 26), behavior: calm ? 'auto' : 'smooth' });
$('#prev').onclick = () => slide(-1); $('#next').onclick = () => slide(1);
gallery.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); slide(e.key === 'ArrowRight' ? 1 : -1); } });

/* ---------- Editors: the preview redraws as the owner types ---------- */
const radios = (name, items) => items.map(([v, html]) => `<label class="pick" title="${v}"><input type="radio" name="${name}" value="${v}" aria-label="${v}">${html}</label>`).join('');
$('#icons').innerHTML = radios('icon', Object.entries(icons).map(([k, d]) => [k, `<svg viewBox="-50 -50 100 100" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${d}"/></svg>`]));
$$('.glasses').forEach(g => g.innerHTML = radios('glass', Object.entries(glassSets).map(([k, c]) => [k, `<i style="background:conic-gradient(${c.map((x, i) => `${x} ${i * 25}% ${i * 25 + 25}%`).join()})"></i>`])));
async function shrink(file) {   // phone photos are huge
  const img = await createImageBitmap(file), k = Math.min(1, 1100 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = img.width * k; c.height = img.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .78);
}
function editor(key, id, noun, max, show) {
  const el = $(id), F = $('form', el), msg = $('.msg', F), thumbs = $('.thumbs', F), view = $('.preview', el), names = [...new Set([...F.elements].map(x => x.name).filter(Boolean))];
  let d, dirty = false;
  const read = () => ({ ...d, ...Object.fromEntries(names.filter(n => n !== 'files').map(n => { const f = F.elements[n], v = f.value.trim(); return [n, f.dataset?.list !== undefined ? v.split(',').map(s => s.trim()).filter(Boolean) : v]; })) });
  const paintIt = () => {
    view.innerHTML = show(read());
    thumbs.innerHTML = d.photos.map((p, i) => `<span><button type="button" data-first="${i}" aria-label="Use photo ${i + 1} as the cover"><img src="${esc(pic(p))}" alt=""></button><button class="x" type="button" data-drop="${i}" aria-label="Remove photo ${i + 1}">×</button></span>`).join('');
  };
  F.addEventListener('input', e => { dirty = true; if (e.target.type !== 'file') paintIt(); });
  F.elements.files.addEventListener('change', async e => {
    const files = [...e.target.files]; e.target.value = ''; msg.textContent = '';
    for (const f of files) {
      if (max > 1 && d.photos.length >= max) { msg.textContent = `Up to ${max} photos for each achievement.`; break; }
      try { const p = await shrink(f); d.photos = max === 1 ? [p] : [...d.photos, p]; } catch (err) { msg.textContent = `${f.name} could not be read. Use a JPG or PNG.`; }
    }
    dirty = true; paintIt();
  });
  thumbs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const [p] = d.photos.splice(+(b.dataset.drop ?? b.dataset.first), 1); if (b.dataset.first !== undefined) d.photos.unshift(p);
    dirty = true; paintIt();
  });
  F.addEventListener('submit', e => {
    e.preventDefault(); const a = read();
    for (const n of names) if (F.elements[n].dataset?.url !== undefined && a[n]) {
      if (!web(a[n]) && /^[\w-]+(\.[\w-]+)+(\/|$)/.test(a[n])) a[n] = 'https://' + a[n];
      if (!web(a[n])) { msg.textContent = 'Links need to start with https://'; return F.elements[n].focus(); }
    }
    const list = [...now[key]], i = list.findIndex(w => w.id === a.id);
    i < 0 ? key === 'team' ? list.push(a) : list.unshift(a) : list[i] = a;
    if (!commit({ ...now, [key]: list })) return msg.textContent = 'This browser is out of storage. Use fewer photos, or publish first.';
    el.close(); if (i < 0 && key !== 'team') gallery.scrollTo({ left: 0, behavior: calm ? 'auto' : 'smooth' });
  });
  el.addEventListener('cancel', e => { if (dirty) { e.preventDefault(); msg.textContent = 'You have unsaved text. Save it, or select Cancel to discard it.'; } });
  $('[data-cancel]', F).onclick = () => el.close();
  return a => {
    if (!owner) return;
    d = a ? copyOf(a) : { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), icon: 'trophy', glass: Object.keys(glassSets)[now[key].length % 6] };
    d.photos ||= []; F.reset();
    names.forEach(n => { if (n !== 'files') F.elements[n].value = Array.isArray(d[n]) ? d[n].join(', ') : d[n] || ''; });
    $('h3', F).textContent = (a ? 'Edit ' : 'Add ') + noun; msg.textContent = ''; dirty = false;
    paintIt(); el.showModal(); $('.sheet', el).scrollTop = 0; F.elements[names[0]].focus({ preventScroll: true });
  };
}
const editors = {
  achievements: editor('achievements', '#editor', 'achievement', 6, a => art(a) + plaque({ ...a, title: a.title || 'Title' })),
  team: editor('team', '#memberEditor', 'team member', 1, a => profile({ ...a, name: a.name || 'Full name' }))
};

/* ---------- Publishing ---------- */
const b64 = s => { let o = ''; for (const c of new TextEncoder().encode(s)) o += String.fromCharCode(c); return btoa(o); };
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
$('#goPublish').onclick = async e => {
  const go = e.currentTarget, say = t => $('#barMsg').textContent = t;
  if (owner.trial) return say('This is a trial. Sign in on your hosted website to publish.');
  const api = async (path, body) => {
    const r = await fetch(`https://api.github.com/repos/${owner.repo}/contents/${path}`, { method: body ? 'PUT' : 'GET', cache: 'no-store', body: body && JSON.stringify(body), headers: headers(owner.token) });
    if (r.status === 404 && !body) return null;
    if (!r.ok) throw fail(r.status);
    return r.json();
  };
  go.disabled = true; say('Publishing…');
  try {
    const list = copyOf(now), was = copyOf(base);
    for (const k of KEYS) for (const w of list[k]) for (let i = 0; i < (w.photos || []).length; i++) if (/^data:image/.test(w.photos[i])) {
      const path = `images/${w.id}-${Date.now().toString(36)}${i}.jpg`, data = w.photos[i];
      await api(path, { message: `Add photo for ${w.title || w.name}`, content: data.split(',')[1] }); justSent[path] = data; w.photos[i] = path;
    }
    let final;
    for (let tries = 0; ; tries++) {
      const f = await api('content.json');
      final = merge(was, list, clean(f && JSON.parse(unb64(f.content || '') || '{}')));
      try { await api('content.json', { message: 'Update website content', content: b64(JSON.stringify(final, null, 2) + '\n'), ...(f && { sha: f.sha }) }); break; }
      catch (err) { if (err.status !== 409 || tries) throw err; }   // someone saved at the same moment: read again, retry once
    }
    base = final; now = copyOf(final); undo = null; store.set({ base, list: now, sent: Date.now() });
    render(); say('Published. Visitors will see it in a minute or two.');
  } catch (err) {
    say((err.status === 401 ? 'Your token has expired. Sign out and sign in with a new one.'
      : err.status === 403 || err.status === 404 ? 'GitHub refused to save. The token needs Contents: Read and write for this repository.'
      : err.status === 409 || err.status === 422 ? 'Someone else is saving right now. Try again in a moment.'
      : err instanceof SyntaxError ? 'content.json in the repository is damaged. Restore it on GitHub, then try again.'
      : err.status ? `GitHub returned error ${err.status}.` : 'GitHub could not be reached. Check your connection.') + ' Your changes are still saved here.');
    go.disabled = false;
  }
};

/* ---------- Process ---------- */
$('#hours').innerHTML = SITE.hours.map(h => `<li><time>Hour ${esc(h.hour)}</time><h3>${esc(h.title)}</h3><p>${esc(h.text)}</p></li>`).join('');

/* ---------- Contact ---------- */
$('#mail').textContent = SITE.email; $('#mail').href = 'mailto:' + SITE.email;
$('#links').innerHTML = SITE.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');
$('#copy').onclick = async () => {
  try { await navigator.clipboard.writeText(SITE.email); $('#status').textContent = 'Email copied.'; }
  catch (e) { $('#status').textContent = 'Copying is blocked here. Select the address above instead.'; }
};
let loose = false;
function release() {
  if (loose) return; loose = true;
  const team = Object.values(glassSets).map(c => ({ robe: c[2], skin: c[3] })), count = calm ? 3 : 11;
  for (let i = 0; i < count; i++) {
    const d = document.createElement('div'), m = team[i % team.length], edge = i % 3;
    d.className = 'imp'; d.innerHTML = creature(esc(m.robe), esc(m.skin), 'gremlin');
    const turn = [0, 90, -90][edge];
    d.style.cssText = edge === 0 ? `bottom:-20px;left:${4 + (i / count) * 84}%` : `top:${8 + (i / count) * 68}%;${edge === 1 ? 'left' : 'right'}:-20px`;
    document.body.append(d);
    const off = `rotate(${turn}deg) translateY(130%)`, on = `rotate(${turn + (calm ? 0 : rand(-14, 14))}deg) translateY(22%)`;
    const go = d.animate(calm ? [{ transform: on, opacity: 0 }, { transform: on, opacity: 1, offset: .2 }, { transform: on, opacity: 1, offset: .8 }, { transform: on, opacity: 0 }]
      : [{ transform: off }, { transform: on, offset: .2, easing: 'ease-in-out' }, { transform: on.replace('22%', '34%'), offset: .5, easing: 'ease-in-out' }, { transform: on, offset: .8 }, { transform: off }],
      { duration: 3400, delay: calm ? 0 : i * 120, fill: 'both', easing: 'cubic-bezier(.3,1.5,.5,1)' });
    go.onfinish = () => { d.remove(); if (i === count - 1) loose = false; };
  }
  if (calm) return;
  const hues = ['#d6246e', '#ffb020', '#1f5fd6', '#0c9f8a', '#e0452b'];
  for (let i = 0; i < 46; i++) {
    const s = document.createElement('div'), a = rand(0, 6.28), r = rand(120, 560);
    s.className = 'shard'; s.style.cssText = `left:50%;top:55%;background:${hues[i % 5]}`;
    document.body.append(s);
    s.animate([{ transform: 'none', opacity: .95 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 160}px) rotate(${rand(-500, 500)}deg)`, opacity: .9, offset: .55 }, { transform: `translate(${Math.cos(a) * r * 1.15}px,${Math.sin(a) * r + 420}px) rotate(${rand(-900, 900)}deg)`, opacity: 0 }],
      { duration: rand(1400, 2400), easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => s.remove();
  }
}
let typed = '';  // hidden: type "gremlin" anywhere. Delete these two lines to remove it.
addEventListener('keydown', e => { if (e.key.length === 1 && !e.target.closest?.('input,textarea')) { typed = (typed + e.key.toLowerCase()).slice(-7); if (typed === 'gremlin') release(); } });

/* ---------- Pointer: eyes follow, panes tilt and catch light ---------- */
let px = 0, py = 0, busy = false;
addEventListener('pointermove', e => {
  px = e.clientX; py = e.clientY;
  const card = e.target.closest?.('.lit,.window');
  if (card && e.pointerType === 'mouse') {
    const b = card.getBoundingClientRect(), x = px - b.x, y = py - b.y;
    card.style.setProperty('--mx', x + 'px'); card.style.setProperty('--my', y + 'px');
    if (!calm && card.matches('.window')) { card.style.setProperty('--ry', (x / b.width - .5) * 14 + 'deg'); card.style.setProperty('--rx', (.5 - y / b.height) * 10 + 'deg'); }
  }
  if (busy) return; busy = true;
  requestAnimationFrame(() => {
    busy = false;
    $$('.creature[data-as=gremlin]').forEach(c => {
      const b = c.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return;
      const dx = px - b.x - b.width / 2, dy = py - b.y - b.height / 2, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 120);
      $('.look', c).setAttribute('transform', `translate(${(dx / l * 15 * k).toFixed(1)} ${(dy / l * 9 * k).toFixed(1)})`);
    });
  });
}, { passive: true });
gallery.addEventListener('pointerout', e => { const w = e.target.closest('.window'); if (w && !w.contains(e.relatedTarget)) { w.style.setProperty('--rx', '0deg'); w.style.setProperty('--ry', '0deg'); } });

/* ---------- Scroll ---------- */
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(e.target === gallery ? 'lit-up' : 'in'); seen.unobserve(e.target); } }), { threshold: .2 });
$$('.wipe').forEach(h => { h.innerHTML = `<span>${h.innerHTML}</span>`; seen.observe(h); });

const steps = $$('#hours li'), navs = $$('.dock a'), spots = navs.map(a => $(a.hash));
function onScroll() {
  const mid = innerHeight / 2, list = $('#hours').getBoundingClientRect(), first = steps[0].offsetHeight / 2;
  const p = Math.max(0, Math.min(1, (mid - list.top - first) / (list.height - first * 2)));
  $('#wax').style.height = 100 - p * 86 + '%';
  // the hour is read between the two nearest steps, so it matches the text
  const f = p * (steps.length - 1), i = Math.min(steps.length - 2, Math.floor(f)), H = SITE.hours;
  $('#hourNow').textContent = 'Hour ' + Math.round(H[i].hour + (H[i + 1].hour - H[i].hour) * (f - i));
  steps.forEach((s, k) => s.classList.toggle('now', k === Math.round(f)));
  let cur = -1; spots.forEach((s, k) => { if (s.getBoundingClientRect().top < mid) cur = k; });
  navs.forEach((a, k) => k === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
let queued = false;
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); onScroll();

/* ---------- Flowing paint (WebGL). Edit the palettes to recolour the whole site. ---------- */
var paint = (() => {
  const palettes = {
    dark:  ['#160a20', '#8a0f38', '#1b2f96', '#04605a', '#b04a12'],
    light: ['#fff0de', '#ffb0bd', '#a9d5ff', '#ffd27d', '#b4ebdb']
  };
  const cv = $('#paint'), gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;uniform vec2 r,m;uniform float t;uniform vec3 c[5];
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float b(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
  void main(){vec2 u=gl_FragCoord.xy/r.y,q=u*1.25;
  vec2 d=u-m;q+=d*.55*exp(-dot(d,d)*7.);
  vec2 w=vec2(b(q+t*.05),b(q+vec2(5.2,1.3)-t*.04));
  vec2 v=vec2(b(q+2.6*w+vec2(1.7,9.2)+t*.03),b(q+2.6*w+vec2(8.3,2.8)-t*.035));
  float f=b(q+2.8*v);
  vec3 k=mix(c[0],c[1],smoothstep(.32,.68,w.x));
  k=mix(k,c[2],smoothstep(.4,.66,v.x));
  k=mix(k,c[3],smoothstep(.46,.72,v.y));
  k=mix(k,c[4],smoothstep(.55,.8,f)*.8);
  k=mix(k,c[0],smoothstep(.55,.25,f)*.55);
  gl_FragColor=vec4(sqrt(k),1.);}`;
  const pr = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(pr, k), ur = U('r'), um = U('m'), ut = U('t'), uc = U('c');
  // squared values mix like pigment instead of going grey
  const vec = p => p.flatMap(x => [1, 3, 5].map(i => (parseInt(x.slice(i, i + 2), 16) / 255) ** 2));
  let col = vec(palettes[isDark() ? 'dark' : 'light']), mx = .8, my = .5, last = 0;
  const size = () => { cv.width = Math.max(2, innerWidth * .4 | 0); cv.height = Math.max(2, innerHeight * .4 | 0); gl.viewport(0, 0, cv.width, cv.height); };
  const draw = now => {
    const goal = vec(palettes[isDark() ? 'dark' : 'light']); col = col.map((c, i) => c + (goal[i] - c) * .12);
    mx += (px / innerHeight - mx) * .05; my += (1 - py / innerHeight - my) * .05;
    gl.uniform2f(ur, cv.width, cv.height); gl.uniform2f(um, mx, my); gl.uniform1f(ut, 20 + now / 1000 * 1.6); gl.uniform3fv(uc, col); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const snap = () => { col = vec(palettes[isDark() ? 'dark' : 'light']); draw(last); };
  const loop = now => { if (now - last > 30) { last = now; draw(now); } requestAnimationFrame(loop); };
  size(); snap(); addEventListener('resize', () => { size(); draw(last); });
  if (calm) new MutationObserver(snap).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); else requestAnimationFrame(loop);
  return snap;
})();
}
