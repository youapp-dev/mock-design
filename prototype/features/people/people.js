/* ===== Locals › People (heart in the Locals header): Scan QR, Scanned, Following (27 Nov) =====
   Scan QR: scan someone's YouApp profile QR (tap to simulate) or upload a photo of it; My QR shows your own.
   Scanned: Who I scanned / Who scanned you. Following: hosts followed by the signed-in user.
   Each person is a card that opens their profile, with a Chat button that opens the chat. */
(() => {
  const ME_QR = 'youapp-profile-elsa';
  const invitations = () => wallet2Frame()?.__invites;
  const demoFollowing = ['nugi', 'aisyah', 'ismail', 'lucas', 'maulana', 'maulida', 'ismaul'];
  const demoFollowers = ['emma', 'maulguy', 'maulida', 'ismaul', 'nugi', 'lucas', 'maulana'];
  const seedDates = (ids, days) => Object.fromEntries(ids.map((id, index) => [id, Date.UTC(2026, 10, days[index])]));
  /* decorative profile QR (same pattern as the group invite QR), purple gradient */
  const profileQr = tok => { let h = 0; const N = 25, cells = []; for (let i = 0; i < tok.length; i++) h = (h * 31 + tok.charCodeAt(i)) >>> 0;
    const fp = (x, y) => (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (fp(x, y)) continue; h = (h * 1103515245 + 12345) >>> 0; if ((h >>> 16) & 1) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`); }
    const eye = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    return `<svg viewBox="-1 -1 27 27" role="img" aria-label="Your profile QR code"><defs><linearGradient id="ppQrGrad" x1="0" y1="0" x2="25" y2="25" gradientUnits="userSpaceOnUse"><stop stop-color="#9A6BBF"/><stop offset="1" stop-color="#38168E"/></linearGradient></defs><rect x="-1" y="-1" width="27" height="27" fill="#fff"/><g fill="url(#ppQrGrad)">${cells.join('')}${eye(0, 0)}${eye(N - 7, 0)}${eye(0, N - 7)}</g></svg>`; };
  const store = () => { if (!D.people) {
      const iScanned = ['nugi', 'ismail', 'aisyah', 'lucas', 'emma', 'maulana', 'maulida'];
      const scannedMe = ['elsa', 'maulguy', 'maulida', 'lucas', 'emma', 'nugi', 'ismail', 'maulia', 'ismaul'];
      D.people = {iScanned, scannedMe, dates:{
        mine:seedDates(iScanned, [31, 30, 28, 25, 19, 12, 3]),
        me:seedDates(scannedMe, [31, 30, 29, 28, 24, 22, 18, 12, 5]),
        followed:seedDates(demoFollowers, [31, 30, 29, 28, 24, 22, 18]),
      }, followed:demoFollowers};
      ['aisyah', 'lucas', 'maulana', 'maulaura'].forEach(k => { if (D.likes['u-' + k] === undefined) D.likes['u-' + k] = true; });
    }
    D.people.followed ??= demoFollowers;
    D.people.dates ??= {};
    D.people.dates.followed ??= seedDates(demoFollowers, [31, 30, 29, 28, 24, 22, 18]);
    return D.people;
  };
  const liked = () => discoverFeedEnabled && window.__serviceFollowedHosts
    ? window.__serviceFollowedHosts()
    : Object.keys(HOSTS).filter(k => D.likes['u-' + k]);
  const isHostUser = () => scen.host === 'yes';
  const followingHosts = () => {
    if (!discoverFeedEnabled) return liked();
    if (S.pplFollowingScenario === 'empty') return [];
    if (S.pplFollowingScenario === 'five') return demoFollowing.slice(0, 5);
    if (S.pplFollowingScenario === 'has') return [...demoFollowing];
    return liked();
  };
  const followedUsers = () => {
    if (!isHostUser() || S.pplFollowedScenario === 'empty') return [];
    if (S.pplFollowedScenario === 'five') return store().followed.slice(0, 5);
    return [...store().followed];
  };
  const localsFollowing = () => window.YouAppLocalsFollowing?.() || [];
  const followedPerson = k => HOSTS[k] || localsFollowing().find(p => p.key === k);
  const followList = direction => direction === 'followed' ? followedUsers()
    : [...new Set([...localsFollowing().map(p => p.key), ...followingHosts()])];
  const followSortOptions = {date:'Date followed · Newest first', name:'Name A–Z'};
  const peopleScenarios = {pplLiked:'liked', pplMine:'mine', pplScannedMe:'me'};
  const visiblePeople = (key, list) => {
    if (key === 'pplLiked' && discoverFeedEnabled) return list;
    return scen[key] === 'empty' ? [] : list;
  };

  const scanDate = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', year:'numeric', timeZone:'Asia/Kuala_Lumpur'});
  const card = (k, date, direction) => { const h = followedPerson(k); if (!h) return '';
    if (!HOSTS[k]) {
      const picture = h.av ? `<img class="pp-img" src="${esc(h.av)}" alt="">` : `<span class="pp-img" aria-hidden="true">${esc(h.name[0])}</span>`;
      return `<li class="pp-card"><button class="pp-pic" data-act="lcPerson" data-id="${esc(h.id)}">${picture}<span class="pp-meta"><b class="pp-n">${esc(h.name)}</b><small>${esc(h.title)}</small></span></button></li>`;
    }
    return `<li class="pp-card"><button class="pp-pic" data-act="openProfile" data-h="${k}" aria-label="Open ${esc(h.name)}’s profile">${img(h.av, '', 'pp-img')}
        <span class="pp-meta"><b><span class="pp-n">${esc(h.name)}</span>${identityBadges(h.host, vbadge() + (h.host ? hbadge() : ''))}</b><small>${esc(h.title || '')}</small>${date ? `<small class="pp-date">${direction === 'me' ? 'Scanned you' : 'Scanned'} ${scanDate.format(date)}</small>` : ''}</span></button>
      <button class="pp-chat" data-act="pplChat" data-h="${k}" aria-label="Chat with ${esc(h.name)}">Chat</button></li>`; };
  const grid = (ks, dates, direction) => `<ul class="pp-grid">${ks.map(k => card(k, dates?.[k], direction)).join('')}</ul>`;
  const empty = (icon, title, text, act, label) => `<div class="pp-empty"><span class="pp-empty-art${act ? ' pp-empty-illustrated' : ''}" aria-hidden="true">${act ? groupEmptyArt() : ''}<span class="pp-eic">${ic(icon)}</span></span><b>${title}</b><p>${text}</p>${act ? btn(label, act, {kind:'btn-secondary', cls:'btn-sm'}) : ''}</div>`;

  const scanList = direction => direction === 'me' ? visiblePeople('pplScannedMe', store().scannedMe) : visiblePeople('pplMine', store().iScanned);
  const scanLabels = {mine:'I scanned', me:'Scanned me'};
  const scanSortOptions = {newest:'Date: newest', oldest:'Date: oldest', name:'Name: A–Z', reverse:'Name: Z–A'};
  const likedSortOptions = discoverFeedEnabled
    ? {date:'Date followed · Newest first', name:'Name A–Z'}
    : {date:'Date liked · Newest first', name:'Name A–Z'};
  const scanOrder = () => S.pplScanSort?.[S.pplSub] || 'newest';
  const followOrder = () => S.pplFollowSort?.[S.pplFollowDirection] || 'date';
  const ppResults = () => {
    const query = (S.pplQuery || '').trim().toLowerCase();
    const scanDirection = S.screen === 'peopleScanned' ? S.pplSub : null;
    const followDirection = S.screen === 'peopleFollowList' ? S.pplFollowDirection : null;
    const dates = scanDirection ? store().dates?.[scanDirection]
      : followDirection === 'followed' ? store().dates?.followed : D.profileLikedAt;
    const source = scanDirection ? scanList(scanDirection)
      : followDirection ? followList(followDirection) : visiblePeople('pplLiked', liked());
    const matches = source.filter(k => {
      const person = followedPerson(k);
      return person && `${person.name} ${person.title || ''}`.toLowerCase().includes(query);
    });
    const order = scanDirection ? scanOrder() : followDirection ? followOrder() : S.pplLikedSort || 'date';
    if (order === 'name' || order === 'reverse') {
      matches.sort((a,b) => (order === 'reverse' ? -1 : 1) * followedPerson(a).name.localeCompare(followedPerson(b).name, 'en'));
    } else {
      matches.sort((a,b) => {
        if (!dates?.[a]) return dates?.[b] ? 1 : 0;
        if (!dates?.[b]) return -1;
        return (order === 'oldest' ? 1 : -1) * (dates[a] - dates[b]);
      });
    }
    if (matches.length) return grid(matches, scanDirection ? dates : null, scanDirection);
    if (followDirection && !query && !source.length) {
      return followDirection === 'followed'
        ? empty('group', 'No followers yet', 'When someone follows this host, they will appear here.')
        : empty('heart', 'You aren’t following any hosts yet', 'Follow hosts to find their services and activities here.', 'pplFind', 'Find hosts');
    }
    return empty('search', 'No results', 'Try another name or service.');
  };
  const search = () => `<div class="pp-search">${ic('search')}<input type="search" class="pp-query" aria-label="Search people" placeholder="Search" value="${esc(S.pplQuery || '')}"><button data-act="pplClear" class="pp-clear" aria-label="Clear search"${S.pplQuery ? '' : ' hidden'}>${ic('close')}</button></div>`;
  const sort = () => {
    const options = S.screen === 'peopleFollowList' ? followSortOptions : likedSortOptions;
    const order = S.screen === 'peopleFollowList' ? followOrder() : S.pplLikedSort || 'date';
    const current = options[order];
    return `<button type="button" class="pp-liked-sort" data-act="pplSortOpen" aria-haspopup="dialog" aria-label="Sort people, current order: ${current}"><span>Sorted by <b>${current}</b></span>${ic('sliders')}</button>`;
  };
  const results = () => `<div class="pp-results" aria-live="polite">${ppResults()}</div>`;
  const followPreview = direction => {
    const list = followList(direction);
    const title = direction === 'followed' ? 'Followers' : 'Following';
    const seeAll = list.length > 5
      ? `<button type="button" class="pp-see-all" data-act="pplSeeFollows" data-k="${direction}" aria-label="See all ${list.length} ${title}">See all (${list.length})</button>`
      : '';
    const emptyState = direction === 'following'
      ? `<div class="pp-scan-empty"><p>You aren’t following any hosts yet.</p><button type="button" class="pp-empty-link" data-act="pplFind">Find hosts${ic('chev')}</button></div>`
      : `<div class="pp-scan-empty"><p>No followers yet.</p></div>`;
    return `<section class="pp-scan-section pp-follow-section" data-follow-section="${direction}"><h2>${title} <span>${list.length}</span></h2>
      ${list.length ? grid(list.slice(0, 5)) + seeAll : emptyState}</section>`;
  };
  const scanEmpty = direction => {
    const mine = direction === 'mine';
    return `<p>${mine ? 'You haven’t scanned anyone yet.' : 'No one has scanned your QR yet.'}</p>
      <button type="button" class="pp-empty-link" data-act="${mine ? 'pplToScan' : 'pplMyQr'}">${mine ? 'Scan QR' : 'Show my QR'}${ic('chev')}</button>`;
  };
  const scansEmpty = () => `<div class="pp-empty pp-scans-empty">
    ${groupEmptyArt()}<b>No scans yet</b><p>Scan someone’s profile QR or share yours so they can find you.</p>
    <div class="pp-empty-actions">${btn('Scan QR', 'pplToScan', {cls:'btn-sm'})}<button type="button" class="pp-empty-link" data-act="pplMyQr">Show my QR</button></div>
  </div>`;
  const followsEmpty = () => `<div class="pp-empty pp-scans-empty">
    ${groupEmptyArt('<circle cx="60" cy="82" r="10" fill="#ece6f7"/><path d="M60 87s-5-3.4-5-6.7a3 3 0 0 1 5-2.2 3 3 0 0 1 5 2.2c0 3.3-5 6.7-5 6.7z" fill="#38168e"/>')}
    <b>No follows yet</b><p>Follow hosts to discover their services and activities. Share your profile so others can follow you.</p>
    <div class="pp-empty-actions">${btn('Find hosts', 'pplFind', {cls:'btn-sm'})}<button type="button" class="pp-empty-link" data-act="pplMyQr">Share your profile</button></div>
  </div>`;
  const scanPreview = (direction, list) => {
    const seeAll = list.length > 5 ? `<button type="button" class="pp-see-all" data-act="pplSeeScans" data-k="${direction}" aria-label="See all ${list.length}, ${scanLabels[direction]}">See all (${list.length})</button>` : '';
    return `<section class="pp-scan-section" data-scan-section="${direction}"><h2>${scanLabels[direction]} <span>${list.length}</span></h2>
      ${list.length ? grid(list.slice(0, 5)) + seeAll : `<div class="pp-scan-empty">${scanEmpty(direction)}</div>`}</section>`;
  };
  const peopleHeader = (title, action = 'back') => `<div class="topbar pp-head"><button class="iconbtn" data-act="${action}" aria-label="Back">${ic('back')}</button><h1 class="t-headline">${title}</h1></div>`;

  function profileScanner() {
    const soft = S.pplScanLayout === 'c';
    const instruction = 'Point at a YouApp profile QR';
    const description = 'Scan a YouApp profile QR to see the person and start a chat.';
    const flash = `<button type="button" data-act="pplFlash" aria-label="Flash" aria-pressed="${Boolean(S.pplFlash)}">${ic('flash')}${soft ? '<span>Flash</span>' : ''}</button>`;
    const myQr = `<button type="button" class="pp-camera-myqr" data-act="pplMyQr">${ic('qr')}<span>My QR</span></button>`;
    const gallery = `<button type="button" data-act="pplUpload" aria-label="Gallery">${ic('image')}${soft ? '<span>Gallery</span>' : ''}</button>`;
    const controls = `<div class="pp-camera-actions">${soft ? flash + myQr + gallery : gallery + myQr + flash}</div>`;
    return `<div class="pp-profile-scanner ${soft ? 'pp-scan-soft' : 'pp-scan-integrated'}">
      ${soft ? `<div class="pp-camera-intro"><h2>${instruction}</h2><p>${description}</p></div>` : ''}
      <div class="pp-camera-panel"><button type="button" class="pp-vf" data-act="pplScan" aria-label="Scan a profile QR (tap to simulate)">
        <span class="pp-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        ${S.pplReading ? '<span class="pp-vft" role="status"><span class="spin" aria-hidden="true"></span>Reading QR…</span>' : soft ? '' : `<span class="pp-vft">${instruction}</span>`}
      </button>${soft ? '' : controls}</div>
      ${soft ? controls : `<p class="pp-camera-note">${description}</p>`}
    </div>`;
  }

  V.people = () => { store(); const tab = S.pplTab || 'liked';
    const likedHosts = discoverFeedEnabled ? followList('following') : visiblePeople('pplLiked', liked());
    const followTab = discoverFeedEnabled ? `${likedHosts.length} Follows` : `${likedHosts.length} Liked Hosts`;
    const tabs = `<div class="pp-tabs" role="tablist" aria-label="People">${[['scan', 'Scan QR'], ['scanned', 'Scanned'], ['liked', followTab]].map(([k, t]) => `<button role="tab" aria-selected="${tab === k}" data-act="pplTab" data-k="${k}">${t}</button>`).join('')}</div>`;
    let body;
    if (tab === 'scan' && localsChatEnabled) body = profileScanner();
    else if (tab === 'scan') body = `<div class="pp-scan"><button class="pp-vf" data-act="pplScan" aria-label="Scan a profile QR (tap to simulate)"><span class="pp-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="pp-vft">${S.pplReading ? '<span class="spin" aria-hidden="true"></span>Reading QR…' : 'Point at a YouApp profile QR'}</span></button>
        <div class="scanbar"><span class="roundbtn pp-ghost" aria-hidden="true"></span>${btn(`${ic('qr')}My QR`, 'pplMyQr')}<button class="roundbtn" data-act="pplUpload" aria-label="Upload a photo of a QR">${ic('image')}</button></div>
        <p class="t-caption subtle pp-note">Scan a YouApp profile QR to see the person and start a chat. Tap the camera to simulate a scan.</p></div>`;
    else if (tab === 'scanned') {
      const mine = scanList('mine');
      const me = scanList('me');
      body = mine.length || me.length ? scanPreview('mine', mine) + scanPreview('me', me) : scansEmpty();
    }
    else if (discoverFeedEnabled) {
      const noFollowers = !followList('followed').length;
      const noFollowing = !followList('following').length;
      body = isHostUser() && noFollowers && noFollowing
        ? followsEmpty()
        : `${isHostUser() ? followPreview('followed') : ''}${followPreview('following')}`;
    }
    else body = likedHosts.length ? `${search()}${sort()}${results()}` : empty('heart', 'No liked hosts yet', 'Tap Like on a host’s profile and they show up here.', 'pplFind', 'Find hosts');
    return `<div class="screen pp-screen">${statusBar()}${peopleHeader('People')}${tabs}<div class="scroll pad16 pp-body">${body}</div></div>`; };

  V.peopleScanned = () => {
    const direction = S.pplSub || 'mine';
    const order = scanOrder();
    return `<div class="screen pp-screen">${statusBar()}${peopleHeader(scanLabels[direction], 'pplScansBack')}<div class="scroll pad16 pp-body">
      ${search()}<details class="pp-detail-sort"><summary class="pp-liked-sort"><span>Sorted by <b>${scanSortOptions[order]}</b></span>${ic('sliders')}</summary>
      <div class="pp-direction-options" role="group" aria-label="Scan order">${Object.entries(scanSortOptions).map(([key,label]) => `<button type="button" data-act="pplScanSort" data-k="${key}" aria-pressed="${key === order}">${label}${key === order ? ic('check') : ''}</button>`).join('')}</div></details>${results()}</div></div>`;
  };
  V.peopleFollowList = () => {
    const direction = S.pplFollowDirection === 'followed' && isHostUser() ? 'followed' : 'following';
    S.pplFollowDirection = direction;
    const title = direction === 'followed' ? 'Followers' : 'Following';
    const list = followList(direction);
    return `<div class="screen pp-screen">${statusBar()}${peopleHeader(title)}<div class="scroll pad16 pp-body">
      ${list.length ? `${search()}${sort()}` : ''}${results()}</div></div>`;
  };
  appEntryRoutes.people = (open, context) => {
    S.pplTab = 'liked';
    S.pplQuery = '';
    return open('people', context);
  };

  function updateSearch(input) {
    S.pplQuery = input.value;
    const screen = input.closest('.pp-screen');
    screen.querySelector('.pp-clear').hidden = !input.value;
    screen.querySelector('.pp-results').innerHTML = ppResults();
  }
  document.addEventListener('input', e => {
    if (e.target.matches('.pp-query')) updateSearch(e.target);
  });
  document.addEventListener('click', e => {
    const dropdown = document.querySelector('.pp-detail-sort[open]');
    if (dropdown && !dropdown.contains(e.target)) dropdown.open = false;
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const dropdown = e.target.closest('.pp-detail-sort[open]');
    if (!dropdown) return;
    e.preventDefault();
    dropdown.open = false;
    dropdown.querySelector('summary').focus();
  });
  const scrollToSection = direction => {
    const body = document.querySelector('.pp-body');
    const section = body?.querySelector(`[data-scan-section="${direction}"]`);
    if (section) body.scrollTop += section.getBoundingClientRect().top - body.getBoundingClientRect().top;
  };
  const closeSort = () => {
    S.sheet = null;
    render();
    document.querySelector('[data-act="pplSortOpen"]')?.focus({preventScroll:true});
  };

  const setScenario = window.__set;
  window.__set = (key, value) => {
    if (key === 'pplScanLayout' && localsChatEnabled) {
      S.pplScanLayout = value === 'c' ? 'c' : 'b';
      S.pplTab = 'scan';
      S.session = 'user';
      S.sheet = null;
      S.dialog = null;
      if (S.screen === 'people') render();
      else { S.hist = ['chats']; go('people', {replace:true}); }
      return;
    }
    if (discoverFeedEnabled && ['pplLiked', 'pplFollowed'].includes(key)) {
      if (key === 'pplLiked') S.pplFollowingScenario = value;
      else S.pplFollowedScenario = value;
      S.pplTab = 'liked';
      S.pplSub = 'mine';
      S.pplQuery = '';
      S.session = 'user';
      S.sheet = null;
      S.dialog = null;
      if (S.screen === 'people') render();
      else if (S.screen === 'peopleScanned' || S.screen === 'peopleFollowList') back();
      else { S.hist = ['chats']; go('people', {replace:true}); }
      return;
    }
    if (!Object.hasOwn(peopleScenarios, key)) return setScenario(key, value);
    scen[key] = value;
    saveScen();
    const view = peopleScenarios[key];
    S.pplTab = view === 'liked' ? 'liked' : 'scanned';
    S.pplSub = view === 'me' ? 'me' : 'mine';
    S.pplQuery = '';
    S.session = 'user';
    S.sheet = null;
    S.dialog = null;
    if (S.screen === 'people') render();
    else if (S.screen === 'peopleScanned') back();
    else { S.hist = ['chats']; go('people', {replace:true}); }
    if (view !== 'liked') scrollToSection(view);
  };

  const getState = window.__state;
  window.__state = () => ({
    ...getState(),
    pplScanLayout:S.pplScanLayout || 'b',
    ...Object.fromEntries(Object.keys(peopleScenarios).map(key => [key, scen[key] === 'empty' ? 'empty' : 'has'])),
    pplLiked: S.pplFollowingScenario || 'live',
    pplFollowed: S.pplFollowedScenario || 'has',
  });

  const next = () => { const s = store(); return Object.keys(HOSTS).find(k => !s.iScanned.includes(k) && k !== 'elsa'); };
  const scanned = k => {
    const s = store();
    s.iScanned = [k, ...s.iScanned.filter(x => x !== k)];
    s.dates ??= {};
    s.dates.mine ??= {};
    s.dates.mine[k] = Date.now();
    S.prof = k; S.profTab = 'profil'; toast(`You scanned ${HOSTS[k].name}.`); go('profile');
  };
  Object.assign(A, {
    pplOpen: guard(el => { S.pplTab = el?.dataset?.tab === 'scan' ? 'scan' : 'liked'; S.pplQuery = ''; go('people'); }),
    pplTab: el => { S.pplTab = el.dataset.k; S.pplQuery = ''; render(); },
    pplSeeScans: el => {
      S.pplOverviewScroll = el.closest('.pp-body').scrollTop;
      S.pplSub = el.dataset.k;
      S.pplQuery = '';
      go('peopleScanned');
    },
    pplSeeFollows: el => {
      S.pplFollowDirection = el.dataset.k === 'followed' && isHostUser() ? 'followed' : 'following';
      S.pplQuery = '';
      go('peopleFollowList');
    },
    pplScansBack: () => {
      back();
      const body = document.querySelector('.pp-body');
      if (body) {
        body.scrollTop = S.pplOverviewScroll || 0;
        body.querySelector(`[data-act="pplSeeScans"][data-k="${S.pplSub}"]`)?.focus({preventScroll:true});
      }
    },
    pplScanSort: el => {
      S.pplScanSort ??= {};
      S.pplScanSort[S.pplSub] = el.dataset.k;
      render();
      document.querySelector('.pp-detail-sort summary')?.focus({preventScroll:true});
    },
    pplClear: el => { const input = el.closest('.pp-search').querySelector('input'); input.value = ''; updateSearch(input); input.focus(); },
    pplSortOpen: () => {
      openSheet('pplSort');
      document.querySelector('.ya-sort-options [aria-pressed="true"]')?.focus({preventScroll:true});
    },
    pplSortClose: closeSort,
    pplSortPick: el => {
      if (S.screen === 'peopleFollowList') {
        S.pplFollowSort ??= {};
        S.pplFollowSort[S.pplFollowDirection] = el.dataset.v;
      } else S.pplLikedSort = el.dataset.v;
      closeSort();
    },
    pplToScan: () => { S.pplTab = 'scan'; render(); },
    pplFind: () => { S.hist = ['discover']; go('discover', {replace:true}); },
    pplChat: el => { const h = HOSTS[el.dataset.h]; if (h) openConvFor(h.name, h.av); },
    pplScan: () => { if (S.pplReading) return; const k = next(); if (!k) { toast('Everyone in this demo is already scanned.'); return; }
      S.pplReading = true; render(); setTimeout(() => { S.pplReading = false; if (S.screen === 'people') scanned(k); }, 900); },
    pplUpload: () => { const k = next(); if (!k) { toast('Everyone in this demo is already scanned.'); return; } scanned(k); },
    pplMyQr: () => { S.sheet = 'pplQr'; S.sheetAnim = true; render(); },
    pplFlash: () => {
      S.pplFlash = !S.pplFlash;
      document.querySelector('[data-act="pplFlash"]')?.setAttribute('aria-pressed', String(S.pplFlash));
    },
    pplQrShare: async () => {
      const url = invitations()?.personalLink();
      if (!url) { S.sheet = null; render(); toast('Opens the share sheet with your profile link.'); return; }
      try {
        if (navigator.share) return await navigator.share({url,title:'Join me on YouApp'});
        await navigator.clipboard.writeText(url);
        toast('Profile link copied');
      } catch (error) {
        if (error.name !== 'AbortError') window.prompt('Copy profile link', url);
      }
    },
  });

  const css = document.createElement('style');
  css.textContent = `
  #phone .pp-head{display:grid; grid-template-columns:40px minmax(0,1fr) 40px}
  #phone .pp-head h1{margin:0; text-align:center}
  #phone .pp-tabs{display:grid; grid-template-columns:1fr 1fr 1.2fr; flex:none; border-bottom:1px solid var(--a-line)}
  #phone .pp-tabs button{min-width:0; min-height:44px; padding:0 4px; border:0; border-bottom:2px solid transparent; background:none; color:var(--a-ink-2); font:600 14px/1.2 Inter,sans-serif}
  #phone .pp-tabs button[aria-selected="true"]{border-bottom-color:var(--a-indigo); color:var(--a-indigo)}
  #phone .pp-vf{position:relative; display:grid; place-items:center; width:100%; aspect-ratio:1.05; max-height:340px; border:0; border-radius:16px; background:radial-gradient(120% 90% at 50% 40%, #2b2244, #0f0b1c); cursor:pointer; overflow:hidden}
  #phone .pp-frame{position:relative; width:62%; aspect-ratio:1/1}
  #phone .pp-frame i{position:absolute; width:28px; height:28px; border:4px solid #fff}
  #phone .pp-frame i:nth-child(1){left:0; top:0; border-right:0; border-bottom:0; border-top-left-radius:10px}
  #phone .pp-frame i:nth-child(2){right:0; top:0; border-left:0; border-bottom:0; border-top-right-radius:10px}
  #phone .pp-frame i:nth-child(3){left:0; bottom:0; border-right:0; border-top:0; border-bottom-left-radius:10px}
  #phone .pp-frame i:nth-child(4){right:0; bottom:0; border-left:0; border-top:0; border-bottom-right-radius:10px}
  #phone .pp-vft{position:absolute; left:0; right:0; bottom:14px; display:flex; align-items:center; justify-content:center; gap:8px; color:rgba(255,255,255,.85); font:500 13px/18px Inter, sans-serif}
  #phone .pp-vft .spin{width:14px; height:14px}
  #phone .pp-body{padding-top:12px; padding-bottom:24px}
  #phone .pp-body:has(.pp-profile-scanner){display:flex}
  #phone .pp-body:has(.pp-scan-soft){background:var(--a-indigo-100)}
  #phone .pp-profile-scanner{display:flex; flex:1; min-width:0; flex-direction:column; gap:16px}
  #phone .pp-camera-panel{position:relative; display:flex; flex:1; min-height:250px; border-radius:26px; overflow:hidden; background:radial-gradient(120% 90% at 50% 40%, #2b2244, #0f0b1c)}
  #phone .pp-profile-scanner .pp-vf{flex:1; max-height:none; aspect-ratio:auto; border-radius:0; background:none; padding:0}
  #phone .pp-scan-integrated .pp-vf{padding-bottom:112px}
  #phone .pp-scan-integrated .pp-vft{bottom:84px}
  #phone .pp-camera-actions{display:grid; grid-template-columns:1fr minmax(0,2fr) 1fr; justify-items:center; align-items:center; gap:8px}
  #phone .pp-scan-integrated .pp-camera-actions{position:absolute; inset:auto 12px 12px}
  #phone .pp-scan-integrated .pp-camera-myqr{width:100%}
  #phone .pp-camera-actions button{display:flex; justify-content:center; align-items:center; gap:7px; width:46px; min-height:46px; border:0; border-radius:999px; color:#fff; background:rgba(255,255,255,.14); font:inherit}
  #phone .pp-camera-actions button[aria-pressed="true"]{box-shadow:inset 0 0 0 2px #b48fe0}
  #phone .pp-camera-actions .pp-camera-myqr{min-height:52px; background:linear-gradient(115deg,#9a6bbf,#38168e); color:#fff; font-weight:700}
  #phone .pp-camera-note,#phone .pp-camera-intro p{margin:0; color:var(--a-ink-2); font-size:13px; line-height:1.45; text-align:center}
  #phone .pp-camera-intro h2{margin:6px 0; text-align:center; font:700 16px/1.3 Inter,sans-serif}
  #phone .pp-scan-soft .pp-frame i{border-color:#b48fe0}
  #phone .pp-scan-soft .pp-camera-actions{grid-template-columns:repeat(3,1fr)}
  #phone .pp-scan-soft .pp-camera-actions button{flex-direction:column; width:100%; min-height:70px; background:none; color:var(--a-indigo); font-size:12px}
  #phone .pp-scan-soft .pp-camera-actions button>.ico{display:grid; place-items:center; width:46px; height:46px; border-radius:50%; background:#fff}
  #phone .pp-scan-soft .pp-camera-actions button[aria-pressed="true"]{box-shadow:none}
  #phone .pp-scan-soft .pp-camera-actions button[aria-pressed="true"]>.ico{box-shadow:inset 0 0 0 2px #b48fe0}
  #phone .pp-scan-soft .pp-camera-actions .pp-camera-myqr>.ico{width:54px;height:54px;background:linear-gradient(115deg,#9a6bbf,#38168e);color:#fff}
  #phone .pp-scan-section h2{margin:8px 0 12px; color:var(--a-ink); font:700 16px/1.25 Inter,sans-serif}
  #phone .pp-scan-section h2 span{margin-left:4px; color:var(--a-ink-2); font-weight:600}
  #phone .pp-scan-section + .pp-scan-section{margin:16px -16px 0; padding:12px 16px 0; border-top:8px solid var(--a-indigo-100)}
  #phone .pp-scan-empty{display:grid; justify-items:start; padding:10px 12px 0; border:1px solid var(--a-line); border-radius:12px; background:var(--a-indigo-100)}
  #phone .pp-scan-empty p{margin:0; color:var(--a-ink-2); font:500 13px/1.35 Inter,sans-serif}
  #phone .pp-scans-empty{padding-top:48px}
  #phone .pp-empty-actions{display:grid; justify-items:stretch; width:100%; max-width:320px; gap:4px}
  #phone .pp-empty-actions .btn{width:100%; min-height:44px}
  #phone .pp-empty-link{display:inline-flex; justify-content:center; align-items:center; gap:4px; min-height:44px; padding:0; border:0; border-radius:8px; background:none; color:var(--a-indigo); font:700 14px/1.25 Inter,sans-serif; cursor:pointer}
  #phone .pp-empty-link .ico{width:14px; height:14px}
  #phone .pp-see-all{width:100%; min-height:44px; margin-top:14px; border:1px solid var(--a-line); border-radius:12px; background:#fff; color:var(--a-indigo); font:700 14px Inter,sans-serif; cursor:pointer}
  #phone .pp-see-all:active{background:var(--a-indigo-100)}
  #phone .pp-liked-sort{min-height:44px; color:var(--a-ink); font:700 16px/1.25 Inter,sans-serif}
  #phone .pp-detail-sort{position:relative}
  #phone .pp-detail-sort summary{list-style:none}
  #phone .pp-detail-sort summary::-webkit-details-marker{display:none}
  #phone .pp-detail-sort summary span{font:400 14px/1.25 Inter,sans-serif}
  #phone .pp-direction-options{position:absolute; z-index:2; top:100%; right:0; width:min(240px,100%); padding:6px; border:1px solid var(--a-line); border-radius:16px; background:#fff; box-shadow:0 8px 24px rgba(30,16,80,.14)}
  #phone .pp-direction-options button{display:flex; align-items:center; justify-content:space-between; width:100%; min-height:44px; padding:0 12px; border:0; border-radius:10px; background:transparent; color:var(--a-ink); font:600 14px/1.25 Inter,sans-serif; cursor:pointer}
  #phone .pp-direction-options button[aria-pressed="true"]{background:var(--a-indigo-100); color:var(--a-indigo)}
  #phone :is(.pp-direction-options,.pp-liked-sort) .ico{width:20px; height:20px; color:var(--a-indigo)}
  #phone .pp-search{display:flex; align-items:center; gap:8px; min-height:44px; padding:0 12px; border:1px solid transparent; border-radius:12px; color:var(--a-indigo); background:var(--a-indigo-100)}
  #phone .pp-search:focus-within{border-color:var(--a-indigo)}
  #phone .pp-query{flex:1; min-width:0; padding:8px 0; border:0; outline:0; background:none; color:var(--a-ink); font:400 14px Inter,sans-serif}
  #phone .pp-query::-webkit-search-cancel-button{display:none}
  #phone .pp-clear{width:32px; height:40px; padding:0; border:0; background:none; color:var(--a-indigo)}
  #phone .pp-clear .ico{width:16px; height:16px}
  #phone .pp-liked-sort{display:flex; align-items:center; justify-content:space-between; width:100%; padding:0 12px 0 0; margin:6px 0 10px; border:0; border-radius:8px; background:none; text-align:left; cursor:pointer}
  #phone .pp-liked-sort:focus-visible{outline:2px solid var(--a-indigo); outline-offset:2px}
  #phone .pp-grid{display:grid; gap:12px; margin:0; padding:0; list-style:none}
  #phone .pp-card{display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:8px}
  #phone .pp-pic{display:flex; align-items:center; gap:10px; min-width:0; min-height:56px; padding:0; border:0; background:none; cursor:pointer}
  #phone .pp-pic .pp-img{width:56px; height:56px; flex:none; border-radius:50%; object-fit:cover; object-position:50% 35%}
  #phone .pp-meta{display:grid; gap:2px; min-width:0; text-align:left; color:var(--a-ink)}
  #phone .pp-meta b{display:flex; align-items:center; gap:4px; min-width:0; font:700 14px/18px Inter, sans-serif}
  #phone .pp-meta .pp-n{overflow:hidden; text-overflow:ellipsis; white-space:nowrap; min-width:0}
  #phone .pp-meta .vb, #phone .pp-meta .hb{flex:none}
  #phone .pp-meta small{font:500 13px/16px Inter, sans-serif; color:var(--a-ink-2); overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
  #phone .pp-meta .pp-date{font-size:12px}
  #phone .pp-chat{min-width:68px; min-height:44px; padding:0 10px; border:0; border-radius:12px; background:var(--a-indigo-100); color:var(--a-indigo); font:600 13px/1 Inter, sans-serif; cursor:pointer}
  #phone .pp-chat:active{transform:scale(.98)}
  #phone .pp-empty{display:grid; justify-items:center; gap:6px; padding:40px 16px; text-align:center}
  #phone .pp-empty-art{position:relative; display:grid; place-items:center; margin-bottom:6px}
  #phone .pp-empty-illustrated .pp-eic{position:absolute; right:4px; top:8px; width:32px; height:32px; border:2px solid #fff}
  #phone .pp-empty-illustrated .pp-eic .ico{width:17px; height:17px}
  #phone .pp-eic{display:grid; place-items:center; width:72px; height:72px; border-radius:50%; background:var(--a-indigo-100); color:var(--a-indigo)}
  #phone .pp-eic .ico{width:30px; height:30px}
  #phone .pp-empty b{font:700 16px/22px Inter, sans-serif; color:var(--a-ink)}
  #phone .pp-empty p{margin:0 0 10px; font:400 14px/20px Inter, sans-serif; color:var(--a-muted, #66616b); max-width:260px}
  #phone .pp-scan .scanbar{display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:14px}
  #phone .pp-scan .scanbar .btn{flex:1}
  #phone .pp-scan .scanbar .btn .ico{width:18px; height:18px}
  #phone .pp-ghost{visibility:hidden}
  #phone .pp-note{text-align:center; margin:12px 16px 0}
  #phone .pp-qr{display:grid; justify-items:center; gap:12px; padding:18px; border-radius:20px; background:var(--a-indigo-100)}
  #phone .sheet .pp-qr > svg{width:min(188px,100%); height:auto; aspect-ratio:1; padding:10px; border-radius:16px; background:#fff}
  #phone .pp-qrme{display:flex; align-items:center; gap:8px; text-align:left}
  #phone .pp-qrme b{display:block; font-size:14px} #phone .pp-qrme small{color:var(--a-muted, #66616b); font-size:12px}
  `;
  document.head.appendChild(css);

  const _ov = overlayHTML;
  overlayHTML = () => {
    if (S.sheet === 'pplSort') {
      const options = S.screen === 'peopleFollowList' ? followSortOptions : likedSortOptions;
      const current = S.screen === 'peopleFollowList' ? followOrder() : S.pplLikedSort || 'date';
      const anim = S.sheetAnim ? 'anim' : '';
      return `<div class="scrim ${anim}" data-act="pplSortClose"></div><div class="sheet ya-sort-sheet ${anim}" role="dialog" aria-modal="true" aria-labelledby="pp-sort-title">
        <div class="grab" aria-hidden="true"></div><header><h2 id="pp-sort-title">Sort People</h2><button class="iconbtn" data-act="pplSortClose" aria-label="Close sort options">${ic('close')}</button></header>
        <div class="ya-sort-options" role="group" aria-label="People order">${Object.entries(options).map(([key, label]) => `<button type="button" data-act="pplSortPick" data-v="${key}" aria-pressed="${key === current}">${label}${key === current ? ic('check') : ''}</button>`).join('')}</div>
      </div>`;
    }
    if (S.sheet !== 'pplQr') return _ov();
    const me = HOSTS.elsa;
    return `<div class="scrim ${S.sheetAnim ? 'anim' : ''}" data-act="closeSheet2"></div><div class="sheet ${S.sheetAnim ? 'anim' : ''}" role="dialog" aria-label="My QR"><div class="grab" aria-hidden="true"></div>
      <b class="t-headline" style="display:block; text-align:center">My QR</b><p class="t-body muted" style="margin:4px 0 14px; text-align:center">People scan this to see your profile and chat with you.</p>
      <div class="pp-qr">${invitations() ? `<img src="${invitations().personalQr()}" width="202" height="202" alt="Your profile referral QR">` : profileQr(ME_QR)}<span class="pp-qrme">${img('avatar', '', 'av32')}<span><b>${esc(me.name)}</b><small>${esc(me.handle)}</small></span></span></div>
      <div style="margin-top:14px">${btn(`${ic('share')}Share my profile`, 'pplQrShare')}</div></div>`; };

  const followLabel = discoverFeedEnabled ? 'Follows' : 'Liked Hosts';
  META.people = {name:`People (Scan QR, Scanned, ${followLabel})`, group:'Chat', figma:`Live app › Scan QR / Scanned / ${followLabel} (27 Nov, restyled)`,
    rules:[localsActionsEnabled ? `Opens from Locals actions: Follows opens ${followLabel}, and Scan to Chat opens Scan QR.` : `Opens from the heart in the Locals header, on ${followLabel}.`, 'Scan QR: tap the camera or upload a photo; the person is added to Who I scanned and their profile opens. My QR shows your profile QR.',
      'Scanned: Who I scanned and Who scanned you. Following: hosts followed by the signed-in user; host accounts also see their followers under Followers.',
      'Following and Followers show up to five profiles with See all for longer lists. See all opens a searchable, sortable list; Followers is available to hosts only.',
      'Card opens the profile; Chat opens the chat with that person (no identity check).', 'Each list has its own empty state with a next step. Followed profiles are simulated prototype data.']};
})();
