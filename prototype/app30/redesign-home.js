function redesignDiscover() {
  const labels = {locals: 'Hosts', activities: 'Activities', merchants: 'Merchants'};
  const store = '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v10h16V10M9 20v-6h6v6M3 9l2-5h14l2 5v1a2.5 2.5 0 0 1-4.5 1.5 2.5 2.5 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 10z"/></svg></span>';
  const icons = {locals: ic('person'), activities: ic('compass'), merchants: store};
  const searchLabels = {locals: 'Search for host', activities: 'Search for host', merchants: 'Search merchants'};
  const key = S.seg;
  return `<div class="screen discover-redesign">${statusBar()}
    <div class="scroll" id="mainScroll" data-discover-scroll="${key}">
    <header class="appbar">
      <button class="avatar" data-act="youpage" aria-label="Open YouPage"><img src="${IMG.avatar}" alt=""></button>
      <h1>Discover</h1>
      ${isGuest() ? '' : `<button class="iconbtn" data-act="menu" aria-label="Inbox">${ic('chat')}</button>`}
    </header>
    <div class="htabs" role="tablist" aria-label="Discover categories">
      ${Object.entries(labels).map(([id, label]) => `<button id="discover-tab-${id}" role="tab" aria-selected="${id === key}" aria-controls="discover-panel" tabindex="${id === key ? 0 : -1}" data-act="discoverCategory" data-k="${id}">${icons[id]}<span class="discover-tab-label">${label}</span></button>`).join('')}
    </div>
    <section class="discover-panel" id="discover-panel" role="tabpanel" aria-labelledby="discover-tab-${key}">
      <button class="search" data-act="openSearch" data-k="${key}">${ic('search')}${searchLabels[key]}</button>
      <div class="discover-content${key === 'activities' && !isGuest() ? ' act-fabpad' : ''}">
        ${discoverBody()}
      </div>
    </section>
    </div>
    ${key === 'activities' && !isGuest() ? `<button class="act-fab" data-act="actManage" aria-label="Manage Activity">${ic('cal')}<span>Manage Activity</span></button>` : ''}
    ${bottomNav('discover')}
  </div>`;
}

function redesignActivityControls() {
  const country = COUNTRY[S.actCountry || userCountry()];
  return `<button class="sec-title discover-section-link" data-act="pickActCountry" aria-label="Change activity country, ${country}" aria-haspopup="dialog">Activities in ${country}${ic('chevdown')}</button>`;
}

function redesignActivityList(list, state, country) {
  const intro = redesignActivityControls() + discoverCategoryChips(['Pickleball', 'Personal Training'], 'toastCat') + discoverBanner();
  if (state === 'empty' || !list.length) {
    return intro + stateBlock('emptycal', 'No activities yet', `There are no activities in ${COUNTRY[country]} yet. Try another country.`);
  }
  const row = (title, items) => `<h2 class="sec-title">${esc(title)}</h2><div class="hscroll">${items.map(expCard).join('')}</div>`;
  const groups = [...new Set(list.map(activity => activity.cat))];
  return intro + groups.map(group => row(group, list.filter(activity => activity.cat === group))).join('');
}

const redesignFeatured = ['nugi', 'aisyah', 'ismail', 'elsa'];
const redesignCategories = ['Pickleball', 'Personal Training', 'Photography', 'Coffee & Dessert Tours'];
function discoverCategoryChips(categories, action) {
  return `<div class="hscroll discover-chips" role="group" aria-label="Categories">${categories.map(category =>
    `<button data-act="${action}" data-cat="${esc(category)}">${esc(category)}</button>`).join('')}</div>`;
}

function redesignHostCards(ids) {
  return `<div class="hscroll">${ids.map(id => {
    const host = HOSTS[id];
    return `<button class="fhost" data-act="openHost" data-h="${id}">${img(host.av, host.name)}<b>${esc(host.title)}</b><span>${esc(host.name)}</span></button>`;
  }).join('')}</div>`;
}

function redesignHosts(state) {
  const intro = '<h2 class="sec-title">Explore by passion</h2>' + discoverCategoryChips(redesignCategories, 'discoverHostSection') + discoverBanner();
  if (state === 'empty') return intro + stateBlock('empty', 'No available hosts', 'Try again later.');
  const heading = title => `<button class="sec-title discover-section-link" data-act="discoverHostSection" data-cat="${esc(title)}">${esc(title)}${ic('chev')}</button>`;
  return intro + heading('Featured Hosts') + redesignHostCards(redesignFeatured) + redesignCategories.map(category =>
    heading(category) + `<div class="hscroll">${SERVICES.filter(service => service.cat === category).map(svcCard).join('')}</div>`).join('');
}

function redesignHostSection() {
  const title = S.cat;
  const featured = title === 'Featured Hosts';
  const services = SERVICES.filter(service => featured ? redesignFeatured.includes(service.host) : service.cat === title);
  const hosts = featured ? redesignFeatured : [...new Set(services.map(service => service.host))];
  return `<div class="screen">${statusBar()}${topBar(title)}<div class="scroll">
    <button class="search" data-act="openSearch" data-k="locals">${ic('search')}Search for host</button>
    <h2 class="sec-title">Hosts</h2>${redesignHostCards(hosts)}
    <h2 class="sec-title">Services</h2><div class="hscroll">${services.map(svcCard).join('')}</div></div></div>`;
}

function selectDiscoverCategory(button) {
  if (S.seg === button.dataset.k) return;
  S.seg = button.dataset.k;
  render();
  document.getElementById(button.id)?.focus({preventScroll: true});
}

function bindDiscoverScroll(scroller) {
  const screen = scroller.closest('.discover-redesign');
  const header = screen.querySelector('.appbar');
  const headerHeight = header.offsetHeight;
  const tabsTop = scroller.offsetTop + headerHeight;
  const fold = 77;
  let previous = scroller.scrollTop;
  let touch = false;
  let timer;
  let animation = 0;

  const paint = () => {
    const offset = Math.max(0, scroller.scrollTop);
    const folded = Math.min(offset, fold);
    screen.style.setProperty('--discover-tab-opacity', String(1 - folded / fold));
    screen.style.setProperty('--discover-tabs-background-y', `${folded - tabsTop}px`);
    header.inert = offset >= headerHeight;
    return offset;
  };
  const settle = () => {
    clearTimeout(timer);
    if (touch || animation) return;
    const limit = Math.min(fold, scroller.scrollHeight - scroller.clientHeight);
    const from = scroller.scrollTop;
    if (from <= 0 || from >= limit) return;
    timer = setTimeout(() => {
      if (!scroller.isConnected) return;
      const start = scroller.scrollTop;
      const destination = start < limit / 2 ? 0 : limit;
      const time = performance.now();
      const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160;
      const step = now => {
        if (!scroller.isConnected) { animation = 0; return; }
        const progress = duration ? Math.min(1, (now - time) / duration) : 1;
        scroller.scrollTop = start + (destination - start) * (1 - (1 - progress) ** 3);
        paint();
        animation = progress < 1 ? requestAnimationFrame(step) : 0;
      };
      animation = requestAnimationFrame(step);
    }, 160);
  };
  const stop = () => {
    clearTimeout(timer);
    cancelAnimationFrame(animation);
    animation = 0;
  };
  paint();
  scroller.addEventListener('scroll', () => {
    const offset = paint();
    if (offset !== previous) screen.classList.toggle('discover-fab-small', offset > 0 && offset > previous);
    previous = offset;
    settle();
  }, {passive:true});
  scroller.addEventListener('touchstart', () => { touch = true; stop(); }, {passive:true});
  const release = event => { touch = event.touches.length > 0; settle(); };
  scroller.addEventListener('touchend', release, {passive:true});
  scroller.addEventListener('touchcancel', release, {passive:true});
  scroller.addEventListener('wheel', stop, {passive:true});
}

document.addEventListener('keydown', event => {
  const tab = event.target.closest('.discover-redesign [role="tab"]');
  if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const tabs = [...tab.parentElement.children];
  const index = tabs.indexOf(tab);
  const next = {ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1};
  event.preventDefault();
  tabs[next[event.key]].focus({preventScroll:true});
});
