const discoverTabs = {locals: 'Hosts', activities: 'Activities', merchants: 'Merchants'};
const discoverFold = 77;
const discoverSwipeDistance = 54;
const discoverWheel = {at:0, distance:0, handled:false};

function redesignDiscover() {
  const store = '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v10h16V10M9 20v-6h6v6M3 9l2-5h14l2 5v1a2.5 2.5 0 0 1-4.5 1.5 2.5 2.5 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 10z"/></svg></span>';
  const icons = {locals: ic('person'), activities: ic('compass'), merchants: store};
  const searchLabels = {locals: 'Search for host', activities: 'Search for host', merchants: 'Search merchants'};
  const key = S.seg;
  return `<div class="screen discover-redesign">${statusBar()}
    <div class="scroll" id="mainScroll" data-discover-scroll="${key}">
    <div class="discover-header">
    <header class="appbar">
      <button class="avatar" data-act="youpage" aria-label="Open YouPage"><img src="${IMG.avatar}" alt=""></button>
      <h1>Discover</h1>
      <details class="discover-tab-picker" hidden>
        <summary aria-label="Change Discover tab, current tab: ${discoverTabs[key]}">${discoverTabs[key]}</summary>
        <div class="discover-tab-options" role="group" aria-label="Discover tabs">${Object.entries(discoverTabs).map(([id, label]) =>
          `<button type="button" data-act="discoverCategory" data-k="${id}" aria-pressed="${id === key}">${label}${id === key ? ic('check') : ''}</button>`).join('')}</div>
      </details>
      ${isGuest() ? '' : `<button class="iconbtn" data-act="menu" aria-label="Inbox">${ic('chat')}</button>`}
    </header>
    <div class="htabs" role="tablist" aria-label="Discover categories">
      ${Object.entries(discoverTabs).map(([id, label]) => `<button id="discover-tab-${id}" role="tab" aria-selected="${id === key}" aria-controls="discover-panel" tabindex="${id === key ? 0 : -1}" data-act="discoverCategory" data-k="${id}">${icons[id]}<span class="discover-tab-label">${label}</span></button>`).join('')}
    </div>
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

function selectDiscoverCategory(key, {compact = false, focus = false} = {}) {
  if (!Object.hasOwn(discoverTabs, key) || S.seg === key) return;
  if (compact) S.discoverScroll[key] = Math.max(discoverFold, S.discoverScroll[key] || 0);
  S.seg = key;
  render();
  if (focus) {
    const target = document.querySelector('.discover-compact .discover-tab-picker summary') || document.getElementById(`discover-tab-${key}`);
    target?.focus({preventScroll:true});
  }
}

function bindDiscoverScroll(scroller) {
  const screen = scroller.closest('.discover-redesign');
  const picker = screen.querySelector('.discover-tab-picker');
  const tabs = screen.querySelector('.htabs');
  const heading = screen.querySelector('.appbar h1');
  const headerTop = scroller.offsetTop;
  let previous = scroller.scrollTop;
  let touch;
  let drag;
  let timer;
  let animation = 0;

  const paint = () => {
    const offset = Math.max(0, scroller.scrollTop);
    const folded = Math.min(offset, discoverFold);
    const compact = offset >= discoverFold;
    if (compact !== screen.classList.contains('discover-compact')) {
      screen.classList.toggle('discover-compact', compact);
      heading.hidden = compact;
      picker.hidden = !compact;
      picker.open = false;
      tabs.inert = compact;
    }
    screen.style.setProperty('--discover-tab-opacity', String(1 - folded / discoverFold));
    screen.style.setProperty('--discover-header-background-y', `${folded - headerTop}px`);
    return offset;
  };
  const settle = () => {
    clearTimeout(timer);
    if (touch || animation) return;
    const limit = Math.min(discoverFold, scroller.scrollHeight - scroller.clientHeight);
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
  const gestureArea = target => target.closest('.discover-panel, .htabs') && !target.closest('input, textarea, select');
  const horizontalRow = target => {
    const row = target.closest('.hscroll, .mx-flt');
    return row && row.scrollWidth > row.clientWidth + 1 ? row : null;
  };
  const swipe = distance => {
    const keys = Object.keys(discoverTabs);
    const key = keys[keys.indexOf(S.seg) + Math.sign(distance)];
    if (!key) return false;
    selectDiscoverCategory(key, {compact:screen.classList.contains('discover-compact')});
    return true;
  };
  paint();
  scroller.addEventListener('scroll', () => {
    const offset = paint();
    if (offset !== previous) {
      picker.open = false;
      screen.classList.toggle('discover-fab-small', offset > 0 && offset > previous);
    }
    previous = offset;
    settle();
  }, {passive:true});
  scroller.addEventListener('touchstart', event => {
    stop();
    const finger = event.touches[0];
    touch = {
      x:finger.clientX,
      y:finger.clientY,
      startScroll:scroller.scrollTop,
      canSwitch:event.touches.length === 1 && gestureArea(event.target) && !horizontalRow(event.target),
    };
  }, {passive:true});
  const release = event => {
    if (event.touches.length) {
      if (touch) touch.canSwitch = false;
      return;
    }
    const start = touch;
    touch = null;
    if (start?.canSwitch && event.type === 'touchend') {
      const finger = event.changedTouches[0];
      const dx = finger.clientX - start.x;
      const dy = finger.clientY - start.y;
      if (Math.abs(dx) >= discoverSwipeDistance && Math.abs(dx) > 1.5 * Math.abs(dy) &&
          Math.abs(scroller.scrollTop - start.startScroll) < 12 && swipe(dx)) return;
    }
    settle();
  };
  scroller.addEventListener('touchend', release, {passive:true});
  scroller.addEventListener('touchcancel', release, {passive:true});
  scroller.addEventListener('dragstart', event => {
    if (gestureArea(event.target)) event.preventDefault();
  });
  scroller.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || event.button !== 0 || !gestureArea(event.target)) return;
    const row = horizontalRow(event.target);
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, row, left:row?.scrollLeft, active:false};
  });
  scroller.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dy) >= 12 && Math.abs(dy) >= Math.abs(dx)) { drag = null; return; }
      if (Math.abs(dx) < 12 || Math.abs(dx) <= 1.5 * Math.abs(dy)) return;
      drag.active = true;
      scroller.classList.add('discover-dragging');
      scroller.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    if (drag.row) drag.row.scrollLeft = drag.left - dx;
  });
  const finishDrag = event => {
    if (drag?.id !== event.pointerId) return;
    const start = drag;
    drag = null;
    scroller.classList.remove('discover-dragging');
    if (!start.active || start.row || event.type !== 'pointerup') return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) >= discoverSwipeDistance && Math.abs(dx) > 1.5 * Math.abs(event.clientY - start.y)) swipe(dx);
  };
  scroller.addEventListener('pointerup', finishDrag);
  scroller.addEventListener('pointercancel', finishDrag);
  scroller.addEventListener('lostpointercapture', finishDrag);
  scroller.addEventListener('wheel', event => {
    stop();
    if (event.ctrlKey || !gestureArea(event.target) || horizontalRow(event.target)) return;
    const dx = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
    if (!dx || (!event.shiftKey && Math.abs(dx) <= 1.5 * Math.abs(event.deltaY))) return;
    event.preventDefault();
    if (event.timeStamp - discoverWheel.at > 180) {
      discoverWheel.distance = 0;
      discoverWheel.handled = false;
    }
    discoverWheel.at = event.timeStamp;
    if (discoverWheel.handled) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scroller.clientWidth : 1;
    discoverWheel.distance -= dx * unit;
    if (Math.abs(discoverWheel.distance) >= discoverSwipeDistance) {
      discoverWheel.handled = true;
      swipe(discoverWheel.distance);
    }
  }, {passive:false});
}

document.addEventListener('click', event => {
  const picker = document.querySelector('.discover-tab-picker[open]');
  if (picker && !picker.contains(event.target)) picker.open = false;
}, true);

document.addEventListener('keydown', event => {
  const picker = event.target.closest('.discover-tab-picker[open]');
  if (picker && event.key === 'Escape') {
    event.preventDefault();
    picker.open = false;
    picker.querySelector('summary').focus();
    return;
  }
  const tab = event.target.closest('.discover-redesign [role="tab"]');
  if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const tabs = [...tab.parentElement.children];
  const index = tabs.indexOf(tab);
  const next = {ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1};
  event.preventDefault();
  tabs[next[event.key]].focus({preventScroll:true});
});
