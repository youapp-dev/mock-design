/* ===== Locals › Search (30 Nov): one place to find chats, people and messages =====
   Tap the search field on Locals → search screen with the field focused.
   Empty query: "Find anyone on YouApp". Typing: chips All · Chats n · People n · Messages n,
   sections with See all, matched text highlighted. Results update as you type (no re-render, focus kept). */
(() => {
  const ART = `<svg class="ls-art" viewBox="0 0 180 130" aria-hidden="true">
    <ellipse cx="88" cy="118" rx="52" ry="6" fill="#EDE6FA"/><circle cx="34" cy="28" r="4" fill="#B79CF2"/><circle cx="30" cy="92" r="4" fill="#2FBF71"/><circle cx="150" cy="96" r="3.5" fill="#E05297"/><circle cx="138" cy="112" r="2.5" fill="#B79CF2"/>
    <path d="M52 118c0-26 16-40 36-40s36 14 36 40z" fill="url(#lsArtBody)"/><circle cx="88" cy="54" r="20" fill="#F6CBA9"/><path d="M68 54a20 20 0 0 1 40 0c-5-5-12-7-20-7s-15 2-20 7z" fill="#38168E"/>
    <circle cx="80" cy="58" r="2.5" fill="#E9A3A3" opacity=".7"/><circle cx="96" cy="58" r="2.5" fill="#E9A3A3" opacity=".7"/>
    <path d="M110 92l8-16" stroke="#B9AFC6" stroke-width="1.5"/><circle cx="120" cy="72" r="6" fill="#F6CBA9"/>
    <rect x="112" y="14" width="48" height="30" rx="15" fill="url(#lsArtBubble)"/><path d="M122 42l-6 10 14-8z" fill="#7F57E5"/><circle cx="126" cy="29" r="3" fill="#fff"/><circle cx="136" cy="29" r="3" fill="#fff"/><circle cx="146" cy="29" r="3" fill="#fff"/>
    <defs><linearGradient id="lsArtBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5E35B8"/><stop offset="1" stop-color="#38168E"/></linearGradient><linearGradient id="lsArtBubble" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#996CB7"/><stop offset="1" stop-color="#7F57E5"/></linearGradient></defs></svg>`;
  const PH = 'Search chats, people, messages';
  const norm = s => String(s || '').toLowerCase();
  const mark = (text, q) => { const t = String(text || ''), i = norm(t).indexOf(q); if (!q || i < 0) return `<span class="ls-t">${esc(t)}</span>`;
    let out = '', from = 0, k; const low = norm(t); while ((k = low.indexOf(q, from)) >= 0) { out += esc(t.slice(from, k)) + `<mark>${esc(t.slice(k, k + q.length))}</mark>`; from = k + q.length; } return `<span class="ls-t">${out + esc(t.slice(from))}</span>`; };
  /* long message: keep the match in view */
  const snippet = (text, q) => { const t = String(text || ''), i = norm(t).indexOf(q); return i > 28 ? '…' + t.slice(i - 20) : t; };
  const isGroup = c => !!c.group;
  const avatar = c => isGroup(c) && typeof gAv === 'function' ? gAv(c, 'av44g') : img(c.av, c.name, 'av44');
  const senderOf = (c, m) => m.me ? 'You' : m.who && typeof GP === 'function' ? GP(m.who).n.split(' ')[0] : isGroup(c) ? '' : c.name.split(' ')[0];

  const results = q => { const convs = C6().convs;
    const chats = convs.filter(c => norm(c.name).includes(q));
    const people = Object.entries(HOSTS).filter(([k, h]) => k !== 'elsa' && (norm(h.name).includes(q) || norm(h.handle).includes(q))).map(([k]) => k);
    const msgs = []; convs.forEach(c => (c.msgs || []).forEach((m, i) => { if (m.sys || m.gsys || m.del || !m.text || typeof m.text !== 'string') return;
      const plain = m.text.replace(/<[^>]+>/g, ''); if (norm(plain).includes(q)) msgs.push({c, m, i, plain}); }));
    msgs.reverse();
    return {chats, people, msgs}; };

  const rowChat = (c, q) => { const last = [...(c.msgs || [])].reverse().find(m => !m.sys && !m.gsys) || {};
    return `<button class="clrow" data-act="openConv" data-id="${c.id}">${avatar(c)}<span class="cm"><b>${mark(c.name, q)}</b><small>${isGroup(c) ? `${c.mem ? c.mem.length : ''} members` : preview(last)}</small></span><span class="cr"><small>${c.at || 'Today'}</small></span></button>`; };
  const rowPerson = (k, q) => { const h = HOSTS[k];
    return `<button class="clrow" data-act="openProfile" data-h="${k}">${img(h.av, h.name, 'av44')}<span class="cm"><b>${mark(h.name, q)} ${identityBadges(h.host, vbadge() + (h.host ? hbadge() : ''))}</b><small>${mark(h.handle, q)}</small></span></button>`; };
  const rowMsg = ({c, m, plain}, q) => { const who = senderOf(c, m);
    return `<button class="clrow" data-act="openConv" data-id="${c.id}">${avatar(c)}<span class="cm"><b>${esc(c.name)}</b><small><span class="ls-t">${who ? esc(who) + ': ' : ''}${mark(snippet(plain, q), q)}</span></small></span><span class="cr"><small>${esc(m.at || c.at || '')}</small></span></button>`; };

  const section = (key, title, list, n, row, q, max) => !list.length ? '' : `<section class="ls-sec"><div class="ls-h"><span>${title}</span>${n > max ? `<button class="ls-all" data-act="lsChip" data-k="${key}">See all ${n}</button>` : ''}</div>${list.slice(0, max).map(x => row(x, q)).join('')}</section>`;
  const body = () => { const raw = (S.lsq || '').trim(), q = norm(raw);
    if (!q) return `<div class="ls-start">${ART}<b>Find anyone on YouApp</b><p>Search by name, @username, or a word from your chats.</p></div>`;
    const r = results(q), chip = S.lsChip || 'all';
    const chips = `<div class="ls-chips" role="tablist" aria-label="Filter results">${[['all', 'All', null], ['chats', 'Chats', r.chats.length], ['people', 'People', r.people.length], ['msgs', 'Messages', r.msgs.length]]
      .map(([k, t, n]) => `<button role="tab" aria-selected="${chip === k}" data-act="lsChip" data-k="${k}">${t}${n === null ? '' : `<em>${n}</em>`}</button>`).join('')}</div>`;
    const total = r.chats.length + r.people.length + r.msgs.length;
    const none = (what) => `<div class="ls-none">${ic('search')}<b>No ${what} for “${esc(raw)}”</b><p>Check the spelling or try another name, @username or word.</p></div>`;
    let list;
    if (!total) list = none('results');
    else if (chip === 'all') list = section('chats', 'Chats', r.chats, r.chats.length, rowChat, q, 3) + section('msgs', 'Messages', r.msgs, r.msgs.length, rowMsg, q, 3) + section('people', 'People', r.people, r.people.length, rowPerson, q, 4);
    else if (chip === 'chats') list = r.chats.length ? section('chats', 'Chats', r.chats, 0, rowChat, q, 999) : none('chats');
    else if (chip === 'people') list = r.people.length ? section('people', 'People', r.people, 0, rowPerson, q, 999) : none('people');
    else list = r.msgs.length ? section('msgs', 'Messages', r.msgs, 0, rowMsg, q, 999) : none('messages');
    return chips + `<div class="ls-list" aria-live="polite">${list}</div>`; };

  V.lsearch = () => `<div class="screen">${statusBar()}<div class="topbar ls-top"><button class="iconbtn" data-act="back" aria-label="Back">${ic('back')}</button>
    <label class="search ls-field">${ic('search')}<input id="lsq" type="search" enterkeyhint="search" autocomplete="off" value="${esc(S.lsq || '')}" placeholder="${PH}" aria-label="${PH}">${S.lsq ? `<button class="ls-x" data-act="lsClear" aria-label="Clear search">${ic('close')}</button>` : ''}</label></div>
    <div class="scroll ls-body" id="lsBody">${body()}</div></div>`;

  const refresh = () => { const b = document.getElementById('lsBody'); if (b) b.innerHTML = body();
    const f = document.querySelector('.ls-field'); if (!f) return; const x = f.querySelector('.ls-x');
    if (S.lsq && !x) f.insertAdjacentHTML('beforeend', `<button class="ls-x" data-act="lsClear" aria-label="Clear search">${ic('close')}</button>`); if (!S.lsq && x) x.remove(); };
  document.addEventListener('input', e => { if (e.target.id !== 'lsq') return; S.lsq = e.target.value; S.lsChip = 'all'; refresh(); });

  Object.assign(A, {
    lsOpen: () => { S.lsq = ''; S.lsChip = 'all'; go('lsearch'); setTimeout(() => document.getElementById('lsq')?.focus(), 30); },
    lsChip: el => { S.lsChip = el.dataset.k; refresh(); document.getElementById('lsBody')?.scrollTo(0, 0); },
    lsClear: () => { S.lsq = ''; S.lsChip = 'all'; const i = document.getElementById('lsq'); if (i) { i.value = ''; i.focus(); } refresh(); },
  });

  /* Locals header: the field opens the search screen */
  const _chats = V.chats;
  V.chats = (...a) => _chats(...a).replace(/<label class="search" style="margin:0; width:100%">[\s\S]*?<\/label>/,
    `<button class="search ls-entry" data-act="lsOpen" aria-label="${PH}">${ic('search')}<span>${PH}</span></button>`);

  const css = document.createElement('style');
  css.textContent = `
  #phone .ls-entry{display:flex; align-items:center; gap:8px; width:100%; margin:0; border:0; cursor:pointer; text-align:left; font:inherit}
  #phone .ls-entry span:last-child{flex:1; min-width:0; font-size:16px; color:var(--a-muted, #8a8590); white-space:nowrap; overflow:hidden; text-overflow:ellipsis}
  #phone .ls-top{gap:8px; padding-right:16px}
  #phone .ls-field{flex:1; min-width:0; margin:0; border:1.5px solid var(--a-indigo); background:#fff}
  #phone .ls-field input{flex:1; min-width:0; border:0; outline:0; background:none; font:inherit; font-size:16px; color:var(--a-ink)}
  #phone .ls-field input::placeholder{font-size:15px}
  #phone .ls-field input::-webkit-search-cancel-button{display:none}
  #phone .ls-x{display:grid; place-items:center; width:32px; height:32px; margin:-6px -8px -6px 0; border:0; background:none; color:var(--a-muted, #8a8590); cursor:pointer}
  #phone .ls-x .ico{width:18px; height:18px}
  #phone .ls-body{padding-bottom:24px}
  #phone .ls-start{display:grid; justify-items:center; gap:6px; padding:40px 32px; text-align:center}
  #phone .ls-art{width:180px; height:130px; margin-bottom:6px}
  #phone .ls-start b, #phone .ls-none b{font:700 17px/24px Inter, sans-serif; color:var(--a-ink)}
  #phone .ls-start p, #phone .ls-none p{margin:0; font:400 14px/20px Inter, sans-serif; color:var(--a-muted, #66616b); max-width:280px}
  #phone .ls-none{display:grid; justify-items:center; gap:6px; padding:40px 32px; text-align:center}
  #phone .ls-none > .ico{width:40px; height:40px; color:var(--a-indigo); margin-bottom:4px}
  #phone .ls-chips{display:flex; gap:8px; padding:4px 16px 12px; overflow-x:auto; scrollbar-width:none}
  #phone .ls-chips::-webkit-scrollbar{display:none}
  #phone .ls-chips button{flex:none; display:inline-flex; align-items:center; gap:6px; height:36px; padding:0 14px; border:1px solid var(--a-line, #e5e4e7); border-radius:999px; background:#fff; font:600 14px/1 Inter, sans-serif; color:var(--a-ink); cursor:pointer}
  #phone .ls-chips button em{font-style:normal; font-size:12px; font-weight:700; color:var(--a-muted, #66616b)}
  #phone .ls-chips button[aria-selected="true"]{background:var(--a-grad); border-color:transparent; color:#fff}
  #phone .ls-chips button[aria-selected="true"] em{color:rgba(255,255,255,.85)}
  #phone .ls-sec + .ls-sec{margin-top:4px}
  #phone .ls-h{display:flex; align-items:center; justify-content:space-between; min-height:40px; padding:0 16px; background:var(--a-indigo-100, #f2edfc); font:700 12px/1 Inter, sans-serif; letter-spacing:.06em; text-transform:uppercase; color:var(--a-muted, #66616b)}
  #phone .ls-all{min-height:40px; padding:0; border:0; background:none; font:600 14px/1 Inter, sans-serif; letter-spacing:0; text-transform:none; color:var(--a-indigo); cursor:pointer}
  #phone .ls-list .clrow{padding-left:16px; padding-right:16px}
  #phone .ls-t{display:block; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
  #phone .cm b > .ls-t{display:inline; flex:0 1 auto} #phone .ls-t .ls-t{display:inline}
  #phone .ls-list mark{background:#E4DAFB; color:inherit; border-radius:3px; padding:0 1px}
  `;
  document.head.appendChild(css);

  META.lsearch = {name:'Locals search', group:'Chat', figma:'Live app › Search chats, people, messages (30 Nov, restyled)',
    rules:['Opens from the search field on Locals, field focused.', 'Empty: Find anyone on YouApp. Typing filters as you type.', 'Chips: All, Chats, People, Messages with counts; All shows Chats (3), Messages (3), People (4) with See all.',
      'Matches are highlighted in names, @usernames and messages.', 'No results: “No results for …” with a tip. Clear (x) empties the field and keeps focus.', 'Back returns to Locals; the query is not kept.']};
})();
