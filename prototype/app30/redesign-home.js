function redesignDiscover() {
  const labels = {locals: 'Hosts', activities: 'Activities', merchants: 'Merchants'};
  const store = '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v10h16V10M9 20v-6h6v6M3 9l2-5h14l2 5v1a2.5 2.5 0 0 1-4.5 1.5 2.5 2.5 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 10z"/></svg></span>';
  const icons = {locals: ic('person'), activities: ic('compass'), merchants: store};
  const key = S.seg;
  return `<div class="screen discover-redesign">${statusBar()}
    <header class="appbar">
      <button class="avatar" data-act="youpage" aria-label="Open YouPage"><img src="${IMG.avatar}" alt=""></button>
      <h1>Discover</h1>
      ${isGuest() ? '' : `<button class="iconbtn" data-act="menu" aria-label="Inbox">${ic('chat')}</button>`}
    </header>
    <div class="htabs" role="tablist" aria-label="Discover categories">
      ${Object.entries(labels).map(([id, label]) => `<button id="discover-tab-${id}" role="tab" aria-selected="${id === key}" aria-controls="discover-panel" tabindex="${id === key ? 0 : -1}" data-act="discoverCategory" data-k="${id}">${icons[id]}${label}</button>`).join('')}
    </div>
    <section class="discover-panel" id="discover-panel" role="tabpanel" aria-labelledby="discover-tab-${key}">
      <button class="search" data-act="openSearch" data-k="${key}">${ic('search')}Search ${labels[key].toLowerCase()}</button>
      <div class="scroll${key === 'activities' && !isGuest() ? ' act-fabpad' : ''}" id="mainScroll" data-discover-scroll="${key}">
        ${redesignPlans(key)}${discoverBody()}
      </div>
    </section>
    ${key === 'activities' && !isGuest() ? `<button class="act-fab" data-act="actManage">${ic('cal')}<span>Manage Activity</span></button>` : ''}
    ${bottomNav('discover')}
  </div>`;
}

function redesignPlans(key) {
  const kind = {locals: 'service', activities: 'experience'}[key];
  if (isGuest() || !kind || !activeBk(kind).length) return '';
  return `<div class="discover-bookings"><button class="discover-action" data-act="openPlans" data-k="${kind}">${ic('group')}${kind === 'service' ? 'Plans' : 'Experiences'}</button></div>`;
}

function redesignActivityControls() {
  const country = COUNTRY[S.actCountry || userCountry()];
  return `<button class="sec-title discover-section-link" data-act="pickActCountry" aria-label="Change activity country, ${country}" aria-haspopup="dialog">Activities in ${country}${ic('chevdown')}</button>`;
}

function redesignActivityList(list, state, country) {
  if (state === 'empty' || !list.length) {
    return stateBlock('emptycal', 'No activities yet', `There are no activities in ${COUNTRY[country]} yet. Try another country.`);
  }
  const row = (title, items) => `<h2 class="sec-title">${esc(title)}</h2><div class="hscroll">${items.map(expCard).join('')}</div>`;
  const groups = [...new Set(list.map(activity => activity.cat))];
  return `<div class="hscroll">${[['passion1', 'Pickleball'], ['passion2', 'Personal Training']].map(([photo, title]) =>
    `<button class="ptile" data-act="searchActivityCategory" data-query="${title}">${img(photo, title)}</button>`).join('')}</div>`
    + groups.map(group => row(group, list.filter(activity => activity.cat === group))).join('');
}

function searchActivityCategory(button) {
  A.openSearch({dataset: {k: 'activities'}});
  S.sq = button.dataset.query;
  render();
}

function selectDiscoverCategory(button) {
  if (S.seg !== button.dataset.k) {
    S.seg = button.dataset.k;
    render();
  }
  document.getElementById(button.id)?.focus({preventScroll: true});
}

document.addEventListener('keydown', event => {
  const tab = event.target.closest('.discover-redesign [role="tab"]');
  if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const tabs = [...tab.parentElement.children];
  const index = tabs.indexOf(tab);
  const next = {ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1};
  event.preventDefault();
  selectDiscoverCategory(tabs[next[event.key]]);
});
